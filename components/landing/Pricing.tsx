"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

function CheckIcon() {
  return (
    <svg className="h-4 w-4 flex-shrink-0 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg className="h-4 w-4 flex-shrink-0 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

export default function Pricing() {
  const t = useTranslations("pricing");

  const plans = [
    {
      name: t("starterName"),
      price: t("starterPrice"),
      period: t("starterPeriod"),
      description: t("starterDesc"),
      credits: t("starterCredits"),
      creditsNote: t("starterCreditsNote"),
      badge: null,
      features: [
        t("starterFeature0"),
        t("starterFeature1"),
        t("starterFeature2"),
        t("starterFeature3"),
        t("starterFeature4"),
      ],
      excluded: [t("starterExcluded0")],
      cta: t("starterCta"),
      href: "/api/stripe/checkout?plan=starter",
      highlight: false,
    },
    {
      name: t("proName"),
      price: t("proPrice"),
      period: t("proPeriod"),
      description: t("proDesc"),
      credits: t("proCredits"),
      creditsNote: t("proCreditsNote"),
      badge: t("proBadge"),
      features: [
        t("proFeature0"),
        t("proFeature1"),
        t("proFeature2"),
        t("proFeature3"),
        t("proFeature4"),
        t("proFeature5"),
        t("proFeature6"),
      ],
      excluded: [],
      cta: t("proCta"),
      href: "/api/stripe/checkout?plan=pro",
      highlight: true,
    },
  ];

  return (
    <section id="pricing" className="relative overflow-hidden bg-white px-4 py-16 sm:px-6 sm:py-20 md:py-24">
      <div className="absolute inset-x-0 top-0 h-px bg-gray-100" />

      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-12 text-center" data-animate>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-[#0053FF]">{t("badge")}</p>
          <h2 className="mb-3 text-3xl font-bold text-gray-900 sm:text-4xl">
            {t("title")}{" "}
            <span className="text-[#0053FF]">{t("titleHighlight")}</span>
          </h2>
          <p className="text-sm text-gray-500 sm:text-base">
            {t("subtitle")}
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-1.5 text-sm font-medium text-green-700">
            <svg className="h-4 w-4 flex-shrink-0 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
            {t("freeTrial")}
          </div>
        </div>

        {/* Plans */}
        <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 max-w-2xl mx-auto w-full">
          {plans.map((plan, i) => (
            <div
              key={plan.name}
              className={`relative flex flex-col rounded-2xl border p-6 transition-all ${
                plan.highlight
                  ? "border-[#0053FF] bg-[#0053FF] text-white shadow-xl shadow-blue-500/20"
                  : "border-gray-200 bg-white shadow-sm hover:border-blue-200 hover:shadow-md"
              }`}
              data-animate
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              {plan.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="rounded-full bg-gray-900 px-4 py-1 text-xs font-bold text-white">
                    {plan.badge}
                  </span>
                </div>
              )}

              {/* Plan info */}
              <div className="mb-5">
                <h3 className={`mb-0.5 text-base font-bold ${plan.highlight ? "text-white" : "text-gray-900"}`}>{plan.name}</h3>
                <p className={`text-xs ${plan.highlight ? "text-blue-200" : "text-gray-500"}`}>{plan.description}</p>
                <div className="mt-3 flex items-end gap-1">
                  <span className={`text-3xl font-bold ${plan.highlight ? "text-white" : "text-gray-900"}`}>{plan.price}</span>
                  {plan.period && <span className={`mb-0.5 text-sm ${plan.highlight ? "text-blue-200" : "text-gray-500"}`}>{plan.period}</span>}
                </div>
                <div className={`mt-3 rounded-xl px-3 py-2 ${plan.highlight ? "bg-blue-600/40" : "border border-blue-100 bg-blue-50"}`}>
                  <p className={`text-xs font-semibold ${plan.highlight ? "text-white" : "text-blue-700"}`}>{plan.credits}</p>
                  <p className={`text-xs ${plan.highlight ? "text-blue-200" : "text-blue-500"}`}>{plan.creditsNote}</p>
                </div>
              </div>

              {/* Features */}
              <ul className="mb-6 flex flex-1 flex-col gap-2.5">
                {plan.features.map((f) => (
                  <li key={f} className={`flex items-center gap-2.5 text-sm ${plan.highlight ? "text-blue-100" : "text-gray-700"}`}>
                    {plan.highlight ? (
                      <svg className="h-4 w-4 flex-shrink-0 text-blue-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <CheckIcon />
                    )}
                    {f}
                  </li>
                ))}
                {plan.excluded.map((f) => (
                  <li key={f} className={`flex items-center gap-2.5 text-sm ${plan.highlight ? "text-blue-300/50" : "text-gray-400"}`}>
                    <XIcon />
                    {f}
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Link
                href={plan.href}
                className={`block w-full rounded-xl py-3 text-center text-sm font-semibold transition-all active:scale-[0.98] ${
                  plan.highlight
                    ? "bg-white text-[#0053FF] hover:bg-blue-50"
                    : "bg-[#0053FF] text-white hover:bg-blue-700"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>


      </div>
    </section>
  );
}
