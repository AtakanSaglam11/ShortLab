import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { stripe, PLANS, type PlanKey } from "@/lib/stripe";
import { redirect } from "next/navigation";
import Link from "next/link";
import CancelSubscription from "@/components/dashboard/CancelSubscription";
import BillingTracking from "@/components/dashboard/BillingTracking";
import StripeCheckoutLink from "@/components/dashboard/StripeCheckoutLink";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "billing" });
  return {
    title: t("metaTitle"),
    description: t("metaDesc"),
  };
}

async function processSuccessfulPayment(sessionId: string): Promise<string | null> {
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (session.payment_status !== "paid") return null;

  const userId = session.metadata?.user_id;
  const planKey = session.metadata?.plan_key as PlanKey | undefined;
  const credits = parseInt(session.metadata?.credits ?? "0", 10);

  if (!userId || !planKey || !credits || !(planKey in PLANS)) {
    console.error("processSuccessfulPayment: metadata manquante", session.metadata);
    return "Metadata Stripe manquante";
  }

  const supabaseAdmin = createSupabaseAdmin(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!
  );

  const { data: existing } = await supabaseAdmin
    .from("credit_transactions")
    .select("id")
    .eq("reference", sessionId)
    .maybeSingle();

  if (existing) return null;

  const plan = PLANS[planKey];

  if (plan.mode === "subscription") {
    const { error } = await supabaseAdmin.from("users").upsert(
      {
        id: userId,
        plan: planKey,
        credits,
        stripe_customer_id: session.customer as string | null,
        stripe_subscription_id: session.subscription as string | null,
      },
      { onConflict: "id" }
    );
    if (error) {
      console.error("processSuccessfulPayment: upsert subscription failed", error);
      return error.message;
    }
  } else {
    const { data: userData } = await supabaseAdmin
      .from("users")
      .select("credits")
      .eq("id", userId)
      .single();

    const newCredits = (userData?.credits ?? 0) + credits;
    const { error } = await supabaseAdmin
      .from("users")
      .upsert({ id: userId, credits: newCredits }, { onConflict: "id" });
    if (error) {
      console.error("processSuccessfulPayment: upsert credits failed", error);
      return error.message;
    }
  }

  const { error: txError } = await supabaseAdmin.from("credit_transactions").insert({
    user_id: userId,
    amount: credits,
    type: plan.mode === "subscription" ? "subscription" : "purchase",
    description: `Achat ${plan.name}`,
    reference: sessionId,
  });
  if (txError) {
    console.error("processSuccessfulPayment: insert transaction failed", txError);
    return txError.message;
  }

  return null;
}

async function getUserData() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user ?? null;
  if (!user) return { plan: "free", credits: 0, cancelAt: null };

  const { data } = await supabase
    .from("users")
    .select("credits, plan, stripe_subscription_id")
    .eq("id", user.id)
    .single();

  let cancelAt: number | null = null;
  if (data?.stripe_subscription_id && ["starter", "pro"].includes(data?.plan ?? "")) {
    try {
      const subscription = await stripe.subscriptions.retrieve(data.stripe_subscription_id);
      if (subscription.cancel_at_period_end && subscription.cancel_at) {
        cancelAt = subscription.cancel_at;
      }
    } catch {
      // Subscription may not exist yet in Stripe — ignore
    }
  }

  return { plan: data?.plan ?? "free", credits: data?.credits ?? 0, cancelAt };
}

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; canceled?: string; error?: string; plan?: string; session_id?: string }>;
}) {
  const params = await searchParams;
  const t = await getTranslations("billing");

  if (params.success && params.session_id) {
    let processingError: string | null = null;
    try {
      processingError = await processSuccessfulPayment(params.session_id);
    } catch (err) {
      console.error("processSuccessfulPayment exception:", err);
      processingError = err instanceof Error ? err.message : "Erreur inconnue";
    }
    if (processingError) {
      redirect(`/dashboard/billing?success=1&error=${encodeURIComponent(processingError)}`);
    } else {
      redirect("/dashboard/billing?success=1");
    }
  }

  const { plan: currentPlan, credits, cancelAt } = await getUserData();

  const plans = [
    {
      key: "starter",
      name: "Starter",
      price: "10€",
      period: "/mois",
      credits: 15,
      description: t("starterDesc"),
      features: [t("starterFeature0"), t("starterFeature1"), t("starterFeature2"), t("starterFeature3")],
      highlight: false,
    },
    {
      key: "pro",
      name: "Pro",
      price: "35€",
      period: "/mois",
      credits: 50,
      description: t("proDesc"),
      features: [t("proFeature0"), t("proFeature1"), t("proFeature2"), t("proFeature3"), t("proFeature4")],
      badge: t("proBadge"),
      highlight: true,
    },
  ];

  return (
    <div className="flex flex-col">
      <BillingTracking isSuccess={!!params.success} />
      <header className="border-b border-gray-100 bg-white px-6 py-4">
        <h1 className="text-lg font-bold text-gray-900">{t("title")}</h1>
        <p className="text-sm text-gray-500">{t("subtitle")}</p>
      </header>

      <div className="flex-1 px-6 py-8 md:px-10">
        <div className="mx-auto max-w-3xl flex flex-col gap-10">

          {/* Feedback banners */}
          {params.success && (
            <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              <svg className="h-5 w-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {t("paymentSuccess")}
            </div>
          )}
          {params.canceled && (
            <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
              <svg className="h-5 w-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {t("paymentCanceled")}
            </div>
          )}
          {params.error && (
            <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <svg className="h-5 w-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {t("error", { error: decodeURIComponent(params.error) })}
            </div>
          )}

          {/* Current status */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-semibold text-gray-900">{t("currentStatus")}</h2>
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                <span className="text-sm text-gray-500">{t("planLabel")}</span>
                <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-0.5 text-sm font-semibold capitalize text-blue-700">
                  {currentPlan}
                </span>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                <svg className="h-4 w-4 text-[#0053FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span className="text-sm font-bold text-gray-900">{credits}</span>
                <span className="text-sm text-gray-500">
                  {credits !== 1 ? t("creditLabelPlural") : t("creditLabel")}
                </span>
              </div>
            </div>
            {["starter", "pro"].includes(currentPlan) && (
              <CancelSubscription cancelAt={cancelAt} />
            )}
          </div>

          {/* Subscriptions */}
          <div>
            <h2 className="mb-4 font-semibold text-gray-900">{t("subscriptions")}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {plans.map((plan) => {
                const isCurrent = currentPlan === plan.key;
                return (
                  <div
                    key={plan.key}
                    className={`relative flex flex-col rounded-2xl border p-6 ${
                      plan.highlight
                        ? "border-[#0053FF] bg-[#0053FF] text-white shadow-xl shadow-blue-500/20"
                        : "border-gray-200 bg-white shadow-sm"
                    }`}
                  >
                    {"badge" in plan && plan.badge && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <span className="rounded-full bg-gray-900 px-3 py-0.5 text-xs font-bold text-white">
                          {plan.badge}
                        </span>
                      </div>
                    )}
                    <div className="mb-4">
                      <h3 className={`font-bold ${plan.highlight ? "text-white" : "text-gray-900"}`}>{plan.name}</h3>
                      <p className={`text-sm ${plan.highlight ? "text-blue-200" : "text-gray-500"}`}>{plan.description}</p>
                      <div className="mt-2 flex items-end gap-1">
                        <span className={`text-3xl font-bold ${plan.highlight ? "text-white" : "text-gray-900"}`}>{plan.price}</span>
                        <span className={`mb-0.5 text-sm ${plan.highlight ? "text-blue-200" : "text-gray-500"}`}>{plan.period}</span>
                      </div>
                    </div>
                    <ul className="mb-6 flex flex-col gap-2 flex-1">
                      {plan.features.map((f) => (
                        <li key={f} className={`flex items-center gap-2 text-sm ${plan.highlight ? "text-blue-100" : "text-gray-600"}`}>
                          <svg className={`h-3.5 w-3.5 flex-shrink-0 ${plan.highlight ? "text-blue-200" : "text-green-500"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                          {f}
                        </li>
                      ))}
                    </ul>
                    {isCurrent ? (
                      <div className={`block w-full rounded-xl border py-3 text-center text-sm font-semibold ${plan.highlight ? "border-white/30 bg-white/10 text-white" : "border-green-200 bg-green-50 text-green-700"}`}>
                        {t("currentPlan")}
                      </div>
                    ) : (
                      <StripeCheckoutLink
                        href={`/api/stripe/checkout?plan=${plan.key}`}
                        planKey={plan.key}
                        className={`block w-full rounded-xl py-3 text-center text-sm font-semibold transition-all ${
                          plan.highlight
                            ? "bg-white text-[#0053FF] hover:bg-blue-50"
                            : "bg-[#0053FF] text-white hover:bg-blue-700"
                        }`}
                      >
                        {currentPlan === "free" ? t("upgradeFrom") : t("switchTo")}{plan.name}
                      </StripeCheckoutLink>
                    )}
                  </div>
                );
              })}
            </div>
          </div>


</div>
      </div>
    </div>
  );
}
