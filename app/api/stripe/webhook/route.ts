import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { stripe, PLANS, type PlanKey } from "@/lib/stripe";

// Client admin (service role) pour bypasser RLS depuis le webhook
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Signature manquante" }, { status: 400 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur inconnue";
    return NextResponse.json(
      { error: `Webhook invalide : ${message}` },
      { status: 400 }
    );
  }

  if (event.type === "invoice.payment_succeeded") {
    const invoice = event.data.object;

    // billing_reason === "subscription_cycle" = renouvellement mensuel
    // "subscription_create" = premier paiement, déjà géré par checkout.session.completed
    if (invoice.billing_reason !== "subscription_cycle") {
      return NextResponse.json({ received: true });
    }

    // Stripe v22 : le subscription ID est dans parent.subscription_details.subscription
    const subRef = invoice.parent?.subscription_details?.subscription ?? null;
    const subscriptionId = typeof subRef === "string" ? subRef : subRef?.id ?? null;

    if (!subscriptionId) {
      return NextResponse.json({ received: true });
    }

    // Retrouver l'utilisateur via son subscription ID
    const { data: userData } = await supabaseAdmin
      .from("users")
      .select("id, plan")
      .eq("stripe_subscription_id", subscriptionId)
      .single();

    if (!userData) {
      return NextResponse.json({ received: true });
    }

    const planKey = userData.plan as PlanKey;
    if (!(planKey in PLANS) || PLANS[planKey].mode !== "subscription") {
      return NextResponse.json({ received: true });
    }

    const renewedCredits = PLANS[planKey].credits;

    await supabaseAdmin
      .from("users")
      .update({ credits: renewedCredits })
      .eq("id", userData.id);

    await supabaseAdmin.from("credit_transactions").insert({
      user_id: userData.id,
      amount: renewedCredits,
      type: "subscription",
      description: `Renouvellement ${PLANS[planKey].name}`,
      reference: invoice.id,
    });

    return NextResponse.json({ received: true });
  }

  if (event.type === "customer.subscription.deleted") {
    const subscription = event.data.object;
    await supabaseAdmin
      .from("users")
      .update({ plan: "free", credits: 0, stripe_subscription_id: null })
      .eq("stripe_subscription_id", subscription.id);

    return NextResponse.json({ received: true });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const userId = session.metadata?.user_id;
    const planKey = session.metadata?.plan_key as PlanKey | undefined;
    const credits = parseInt(session.metadata?.credits ?? "0", 10);

    if (!userId || !planKey || !credits || !(planKey in PLANS)) {
      return NextResponse.json({ error: "Metadata manquante" }, { status: 400 });
    }

    const plan = PLANS[planKey];

    if (plan.mode === "subscription") {
      // Abonnement : met à jour le plan et remet les crédits au montant du plan
      await supabaseAdmin.from("users").upsert(
        {
          id: userId,
          plan: planKey,
          credits,
          stripe_customer_id: session.customer as string | null,
          stripe_subscription_id: session.subscription as string | null,
        },
        { onConflict: "id" }
      );
    } else {
      // Pack one-time : ajoute les crédits au solde existant
      const { data: userData } = await supabaseAdmin
        .from("users")
        .select("credits")
        .eq("id", userId)
        .single();

      const newCredits = (userData?.credits ?? 0) + credits;
      await supabaseAdmin
        .from("users")
        .upsert({ id: userId, credits: newCredits }, { onConflict: "id" });
    }

    await supabaseAdmin.from("credit_transactions").insert({
      user_id: userId,
      amount: credits,
      type: plan.mode === "subscription" ? "subscription" : "purchase",
      description: `Achat ${plan.name}`,
      reference: session.id,
    });
  }

  return NextResponse.json({ received: true });
}
