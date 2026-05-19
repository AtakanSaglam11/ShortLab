"use client";

import { useTranslations } from "next-intl";

export default function WhyShorzy() {
  const t = useTranslations("whyShorzy");

  const cards = [
    {
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      ),
      title: t("card1Title"),
      desc: t("card1Desc"),
    },
    {
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      title: t("card2Title"),
      desc: t("card2Desc"),
    },
    {
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
        </svg>
      ),
      title: t("card3Title"),
      desc: t("card3Desc"),
    },
  ];

  return (
    <section className="relative bg-white px-4 py-16 sm:px-6 sm:py-20">
      <div className="absolute inset-x-0 top-0 h-px bg-gray-100" />

      <div className="mx-auto max-w-5xl">
        <div className="mb-12 text-center" data-animate>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-[#0053FF]">
            {t("badge")}
          </p>
          <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            {t("title")}{" "}
            <span className="text-[#0053FF]">{t("titleHighlight")}</span>
          </h2>
        </div>

        <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
          {cards.map((card, i) => (
            <div
              key={i}
              className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:border-blue-200 hover:shadow-md"
              data-animate
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-[#0053FF]">
                  {card.icon}
                </div>
              </div>
              <h3 className="mb-2 text-base font-bold text-gray-900">{card.title}</h3>
              <p className="text-sm leading-relaxed text-gray-500">{card.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
