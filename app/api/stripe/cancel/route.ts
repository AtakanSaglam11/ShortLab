import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe";

export async function POST() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session?.user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { data: userData } = await supabase
    .from("users")
    .select("stripe_subscription_id, plan")
    .eq("id", session.user.id)
    .single();

  if (!userData?.stripe_subscription_id) {
    return NextResponse.json({ error: "Aucun abonnement actif trouvé" }, { status: 400 });
  }

  if (!["starter", "pro"].includes(userData.plan)) {
    return NextResponse.json({ error: "Plan non éligible à l'annulation" }, { status: 400 });
  }

  try {
    const subscription = await stripe.subscriptions.update(userData.stripe_subscription_id, {
      cancel_at_period_end: true,
    });

    return NextResponse.json({ cancelAt: subscription.cancel_at });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur Stripe inconnue";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
