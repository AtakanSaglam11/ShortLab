"use client";

import { useState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const DEMO_VIDEO_ID = "_67MWD7XW9Q";
const ANALYSIS_SCORE_TARGET = 82;
const VIRAL_SCORE_TARGET = 94;
const HOOK_SCORE = 91;
const RETENTION_SCORE = 78;
const CTA_SCORE = 74;

function MobileArrow() {
  return (
    <div className="flex justify-center md:hidden">
      <div className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-400 shadow-sm">
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
}

function ProgressBar({ score, animated, delay }: { score: number; animated: boolean; delay: number }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
      <div
        className="h-full rounded-full bg-[#0053FF]"
        style={{
          width: animated ? `${score}%` : "0%",
          transition: animated ? `width 800ms ease-out ${delay}ms` : "none",
        }}
      />
    </div>
  );
}

export default function ScriptPreview() {
  const t = useTranslations("scriptPreview");
  const sectionRef = useRef<HTMLDivElement>(null);
  const [animated, setAnimated] = useState(false);
  const [analysisScore, setAnalysisScore] = useState(0);
  const [viralScore, setViralScore] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setAnimated(true);
          obs.disconnect();

          const animateCounter = (setter: (v: number) => void, target: number) => {
            const startTime = performance.now();
            const duration = 1000;
            const tick = (now: number) => {
              const progress = Math.min(1, (now - startTime) / duration);
              const eased = 1 - Math.pow(1 - progress, 3);
              setter(Math.round(target * eased));
              if (progress < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          };

          animateCounter(setAnalysisScore, ANALYSIS_SCORE_TARGET);
          animateCounter(setViralScore, VIRAL_SCORE_TARGET);
        }
      },
      { threshold: 0.1 },
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const metrics = [
    { label: t("metricHook"), score: HOOK_SCORE, delay: 0 },
    { label: t("metricRetention"), score: RETENTION_SCORE, delay: 150 },
    { label: t("metricCta"), score: CTA_SCORE, delay: 300 },
  ];

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-gray-50 px-4 py-16 sm:px-6 sm:py-20 md:py-24"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gray-100" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-gray-100" />

      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-12 text-center" data-animate>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-[#0053FF]">
            {t("badge")}
          </p>
          <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            {t("title")}{" "}
            <span className="text-[#0053FF]">{t("titleHighlight")}</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-gray-500 sm:text-base">
            {t("subtitle")}
          </p>
        </div>

        {/* 3 zones */}
        <div className="grid gap-4 md:grid-cols-3 md:gap-5">

          {/* ── Zone 1: source video ── */}
          <div className="flex flex-col gap-3" data-animate style={{ transitionDelay: "0ms" }}>
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-200 text-xs font-bold text-gray-600">1</div>
              <span className="text-sm font-medium text-gray-600">{t("sourceLabel")}</span>
            </div>

            <div className="flex-1 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center gap-2 rounded-lg border border-gray-100 bg-gray-50 px-3 py-2 text-xs text-gray-500">
                <svg className="h-3.5 w-3.5 flex-shrink-0 text-red-500" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
                <span className="truncate">{t("urlPlaceholder")}</span>
              </div>

              <div className="mb-3 aspect-video w-full overflow-hidden rounded-xl bg-gray-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://img.youtube.com/vi/${DEMO_VIDEO_ID}/maxresdefault.jpg`}
                  alt="Miniature YouTube"
                  className="h-full w-full object-cover"
                />
              </div>

              <p className="text-xs font-medium text-gray-800">Laziest Way To Make Money With AI ($373/day+)</p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1 rounded-full border border-green-100 bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                  {t("transcriptExtracted")}
                </span>
                <span className="text-xs text-gray-400">{t("scriptCountLabel")}</span>
              </div>
            </div>
          </div>

          <MobileArrow />

          {/* ── Zone 2: video analysis ── */}
          <div className="flex flex-col gap-3" data-animate style={{ transitionDelay: "120ms" }}>
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-[#0053FF]">2</div>
              <span className="text-sm font-medium text-gray-600">{t("analyzeLabel")}</span>
            </div>

            <div className="flex-1 overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
              <div className="border-b border-blue-100 bg-blue-50 px-4 py-2">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#0053FF]">{t("analyzeLabel")}</p>
              </div>

              <div className="p-4">
                {/* Niche + score circle */}
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                      {t("nicheLabel")}
                    </p>
                    <p className="text-sm font-bold leading-snug text-gray-900">{t("analysisNiche")}</p>
                    <p className="mt-0.5 text-xs text-gray-500">{t("analysisNicheDesc")}</p>
                  </div>
                  <div className="flex flex-shrink-0 flex-col items-center gap-1">
                    <p className="text-[9px] font-semibold uppercase tracking-wider text-gray-400">
                      {t("analysisPotentialLabel")}
                    </p>
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-full border-[3px] text-sm font-bold tabular-nums"
                      style={{ borderColor: "#0053FF", color: "#0053FF" }}
                    >
                      {analysisScore}
                    </div>
                  </div>
                </div>

                {/* Strengths */}
                <div className="mb-2 rounded-xl border border-green-100 bg-green-50 px-3 py-2.5">
                  <ul className="flex flex-col gap-1.5">
                    {[t("strength1"), t("strength2")].map((s, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-xs text-gray-700">
                        <svg className="mt-0.5 h-3 w-3 flex-shrink-0 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Weaknesses */}
                <div className="rounded-xl border border-orange-100 bg-orange-50 px-3 py-2.5">
                  <ul className="flex flex-col gap-1">
                    {[t("weakness1")].map((w, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-xs text-gray-700">
                        <svg className="mt-0.5 h-3 w-3 flex-shrink-0 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {w}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <MobileArrow />

          {/* ── Zone 3: scored script ── */}
          <div className="flex flex-col gap-3" data-animate style={{ transitionDelay: "240ms" }}>
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-[#0053FF]">3</div>
              <span className="text-sm font-medium text-gray-600">{t("generatedScriptLabel")}</span>
            </div>

            <div className="flex-1 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              {/* Rank + viral score header */}
              <div className="flex items-center justify-between border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-base leading-none">🏆</span>
                  <div>
                    <p className="text-xs font-bold text-[#0053FF]">{t("rankBadge")}</p>
                    <p className="text-[10px] text-gray-400">{t("rankDesc")}</p>
                  </div>
                </div>
                <div className="flex flex-col items-center gap-0.5">
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-gray-400">{t("viralLabel")}</p>
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-full border-[3px] text-xs font-bold tabular-nums"
                    style={{ borderColor: "#0053FF", color: "#0053FF" }}
                  >
                    {viralScore}%
                  </div>
                </div>
              </div>

              <div className="divide-y divide-gray-100">
                <div className="bg-amber-50 px-4 py-3">
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-amber-600">{t("hookLabel")}</p>
                  <p className="text-xs font-semibold leading-snug text-amber-900">{t("demoHook")}</p>
                </div>

                <div className="px-4 py-3">
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-gray-400">{t("bodyLabel")}</p>
                  <p className="line-clamp-3 text-xs leading-relaxed text-gray-600">{t("demoBody")}</p>
                </div>

                <div className="bg-blue-50 px-4 py-3">
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-blue-600">{t("ctaLabel")}</p>
                  <p className="text-xs font-medium text-blue-800">{t("demoCta")}</p>
                </div>
              </div>

              {/* Metric bars */}
              <div className="space-y-2 border-t border-gray-100 px-4 py-3">
                {metrics.map(({ label, score, delay }) => (
                  <div key={label} className="flex items-center gap-2">
                    <span className="w-14 flex-shrink-0 text-[10px] text-gray-500">{label}</span>
                    <div className="flex-1">
                      <ProgressBar score={score} animated={animated} delay={delay} />
                    </div>
                    <span className="w-6 flex-shrink-0 text-right text-[10px] font-semibold text-gray-600">{score}</span>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50 px-4 py-2.5">
                <span className="text-xs text-gray-400">{t("creditsUsed")}</span>
                <button className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-600 transition-all hover:border-blue-200 hover:text-[#0053FF]">
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  {t("copyScript")}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-10 text-center" data-animate>
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0053FF] px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:bg-blue-700 hover:shadow-blue-500/40 active:scale-[0.98]"
          >
            {t("ctaButton")}
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
          <p className="mt-2 text-xs text-gray-400">{t("ctaNote")}</p>
        </div>
      </div>
    </section>
  );
}
