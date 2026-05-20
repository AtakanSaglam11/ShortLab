"use client";

import { useTranslations } from "next-intl";

export default function HowItWorks() {
  const t = useTranslations("howItWorks");

  const steps = [
    {
      number: "01",
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
      ),
      title: t("step1Title"),
      description: t("step1Desc"),
      detail: t("step1Detail"),
    },
    {
      number: "02",
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      title: t("step2Title"),
      description: t("step2Desc"),
      detail: t("step2Detail"),
    },
    {
      number: "03",
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      title: t("step3Title"),
      description: t("step3Desc"),
      detail: t("step3Detail"),
    },
  ];

  return (
    <section id="how-it-works" className="relative bg-white px-4 py-16 sm:px-6 sm:py-20 md:py-24">
      <div className="absolute inset-x-0 top-0 h-px bg-gray-100" />

      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-12 text-center" data-animate>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-[#0053FF]">
            {t("badge")}
          </p>
          <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            {t("title")}{" "}
            <span className="text-[#0053FF]">{t("titleHighlight")}</span>
          </h2>
        </div>

        {/* Steps */}
        <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
          {steps.map((step, i) => (
            <div
              key={i}
              className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:border-blue-200 hover:shadow-md"
              data-animate
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              {/* Number + icon */}
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-[#0053FF]">
                  {step.icon}
                </div>
                <span className="text-3xl font-bold text-gray-100">{step.number}</span>
              </div>

              <h3 className="mb-2 text-base font-bold text-gray-900">{step.title}</h3>
              <p className="mb-4 text-sm leading-relaxed text-gray-500">{step.description}</p>

              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                <span className="text-xs text-gray-400">{step.detail}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
