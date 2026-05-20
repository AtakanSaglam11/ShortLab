"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

export default function FAQ() {
  const t = useTranslations("faq");
  const [open, setOpen] = useState<number | null>(null);

  const faqs = [
    { q: t("q0"), a: t("a0") },
    { q: t("q1"), a: t("a1") },
    { q: t("q2"), a: t("a2") },
    { q: t("q3"), a: t("a3") },
  ];

  return (
    <section id="faq" className="relative bg-gray-50 px-4 py-16 sm:px-6 sm:py-20 md:py-24">
      <div className="absolute inset-x-0 top-0 h-px bg-gray-100" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-gray-100" />

      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-10 text-center" data-animate>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-[#0053FF]">{t("badge")}</p>
          <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">{t("title")}</h2>
        </div>

        {/* Accordion */}
        <div className="divide-y divide-gray-200" data-animate>
          {faqs.map((faq, i) => (
            <div key={i} className="py-1">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="flex w-full items-start justify-between gap-4 py-4 text-left"
              >
                <span className={`text-sm font-medium transition-colors sm:text-base ${open === i ? "text-gray-900" : "text-gray-700"}`}>
                  {faq.q}
                </span>
                <svg
                  className={`mt-0.5 h-4 w-4 flex-shrink-0 text-gray-400 transition-transform duration-200 ${open === i ? "rotate-180 text-[#0053FF]" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {open === i && (
                <p className="pb-4 text-sm leading-relaxed text-gray-500">{faq.a}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
