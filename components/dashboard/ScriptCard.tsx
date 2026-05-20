"use client";

import { useState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import type { GeneratedScript } from "@/lib/ai-generate";
import { trackEvent } from "@/lib/analytics";

// ── Copy button ──────────────────────────────────────────────────────────────
function CopyButton({ text, label, rank }: { text: string; label: string; rank?: number }) {
  const t = useTranslations("scriptCard");
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(text);
    trackEvent("script_copied", { script_rank: rank ?? 1 });
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 shadow-sm transition-all hover:border-blue-200 hover:text-[#0053FF]"
    >
      {copied ? (
        <>
          <svg className="h-3.5 w-3.5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
          {t("copied")}
        </>
      ) : (
        <>
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          {label}
        </>
      )}
    </button>
  );
}

// ── Virality ring ────────────────────────────────────────────────────────────
function ViralityRing({ score, animate }: { score: number; animate: boolean }) {
  const r = 26;
  const cx = 32;
  const cy = 32;
  const circumference = 2 * Math.PI * r;
  // Segmented (dashed) background gives the "lignes verticales" feel
  const segCount = 24;
  const segOn = (circumference / segCount) * 0.62;
  const segOff = (circumference / segCount) * 0.38;
  const dashArray = `${segOn} ${segOff}`;

  const [displayScore, setDisplayScore] = useState(0);
  const [dashOffset, setDashOffset] = useState(circumference);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!animate) {
      setDisplayScore(0);
      setDashOffset(circumference);
      return;
    }
    const startTime = performance.now();
    const duration = 1000;
    function tick(now: number) {
      const elapsed = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const current = Math.round(score * eased);
      setDisplayScore(current);
      setDashOffset(circumference * (1 - current / 100));
      if (elapsed < 1) rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [animate, score, circumference]);

  return (
    <svg width="64" height="64" viewBox="0 0 64 64" style={{ display: "block" }}>
      {/* Segmented background track */}
      <circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke="#E5E7EB"
        strokeWidth="5"
        strokeDasharray={dashArray}
        transform={`rotate(-90 ${cx} ${cy})`}
      />
      {/* Solid blue progress arc */}
      <circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke="#0053FF"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        transform={`rotate(-90 ${cx} ${cy})`}
        style={{ filter: displayScore > 0 ? "drop-shadow(0 0 3px rgba(0,83,255,0.4))" : "none" }}
      />
      {/* Score value */}
      <text
        x={cx} y={cy}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#0053FF"
        fontSize="14"
        fontWeight="700"
        fontFamily="inherit"
      >
        {displayScore}
      </text>
      {/* "pts" label */}
      <text
        x={cx} y={cy + 13}
        textAnchor="middle"
        fill="#9CA3AF"
        fontSize="8"
        fontFamily="inherit"
      >
        pts
      </text>
    </svg>
  );
}

// ── Metric bar ───────────────────────────────────────────────────────────────
function MetricBar({ label, value, animate }: { label: string; value: number; animate: boolean }) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (!animate) return;
    const tid = setTimeout(() => setWidth(value), 80);
    return () => clearTimeout(tid);
  }, [animate, value]);

  return (
    <div className="flex items-center gap-2">
      <span className="w-16 flex-shrink-0 text-[11px] text-gray-500">{label}</span>
      <div className="relative flex-1 h-1.5 rounded-full bg-gray-100 overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-[#0053FF]"
          style={{
            width: `${width}%`,
            transition: animate ? "width 800ms cubic-bezier(0.25, 0.8, 0.35, 1)" : "none",
          }}
        />
      </div>
      <span className="w-7 flex-shrink-0 text-right text-[11px] font-medium text-gray-700">
        {value}
      </span>
    </div>
  );
}

// ── Types ────────────────────────────────────────────────────────────────────
type VideoMeta = {
  videoId: string;
  title: string;
  date?: string;
  count?: number;
  firstHook?: string;
};

// ── Main component ───────────────────────────────────────────────────────────
export default function ScriptCard({
  script,
  displayRank,
  isTrial = false,
  videoMeta,
}: {
  script: GeneratedScript;
  displayRank?: number;
  isTrial?: boolean;
  videoMeta?: VideoMeta;
}) {
  const t = useTranslations("scriptCard");
  const containerRef = useRef<HTMLDivElement>(null);
  const [metricsAnimate, setMetricsAnimate] = useState(false);

  // Trigger metric animations when card enters viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMetricsAnimate(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Backward compat: old DB scripts use `corps`, new ones use `body`
  const bodyText = script.body ?? (script as GeneratedScript & { corps?: string }).corps ?? "";
  const fullScript = [script.hook, bodyText, script.cta].join("\n\n");
  const rank = displayRank ?? 1;
  const isTop = rank === 1;

  const hookLabel = t("hook");
  const retentionLabel = t("metricRetention");
  const ctaLabel = t("metricCta");
  const viraliteLabel = t("virality");

  return (
    <div ref={containerRef} className="flex flex-col gap-4">

      {/* ── TOP ROW: ranking + (video meta on #1) + virality ring ── */}
      <div className={`flex items-start gap-3 ${videoMeta ? "flex-wrap justify-between" : "justify-between"}`}>
        {/* Left: ranking badge + optional video meta */}
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex items-center gap-2 flex-wrap">
            {/* Ranking badge */}
            {isTop ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-gradient-to-r from-amber-50 to-yellow-100 px-2.5 py-0.5 text-xs font-bold text-amber-700 shadow-sm shadow-amber-200/50 flex-shrink-0">
                🏆 #1
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-500 flex-shrink-0">
                #{rank}
              </span>
            )}
            {/* Angle label */}
            {script.angle_label && (
              <span className="inline-flex items-center rounded-full border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-600 flex-shrink-0">
                {script.angle_label}
              </span>
            )}
          </div>

          {/* Video source info */}
          {videoMeta && (
            <div className="flex items-start gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://img.youtube.com/vi/${videoMeta.videoId}/mqdefault.jpg`}
                alt={videoMeta.title}
                className="h-12 w-20 flex-shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-800 line-clamp-2 leading-snug">{videoMeta.title}</p>
                {videoMeta.date && (
                  <p className="mt-0.5 text-xs text-gray-400">{videoMeta.date}</p>
                )}
                {(videoMeta.count !== undefined || videoMeta.firstHook) && (
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    {videoMeta.count !== undefined && (
                      <span className="inline-flex items-center rounded-full border border-blue-100 bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                        {videoMeta.count} script{videoMeta.count > 1 ? "s" : ""}
                      </span>
                    )}
                    {videoMeta.firstHook && (
                      <span className="truncate text-xs italic text-gray-400 max-w-[200px]">
                        &ldquo;{videoMeta.firstHook}&rdquo;
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: virality ring + copy button */}
        {!isTrial && (
          <div className="flex flex-col items-center gap-2 flex-shrink-0">
            <div className="text-center">
              <p className="mb-1 text-[9px] font-semibold uppercase tracking-wider text-gray-400">
                {viraliteLabel}
              </p>
              <ViralityRing score={script.virality_score ?? 70} animate={metricsAnimate} />
            </div>
            <CopyButton text={fullScript} label={t("copyScript")} rank={rank} />
          </div>
        )}
      </div>

      {/* ── HOOK ── */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-amber-600">{t("hook")}</p>
        <p className="text-base font-semibold leading-snug text-amber-900">{script.hook}</p>
      </div>

      {/* ── BODY ── */}
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
        <div className="mb-1.5 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">{t("body")}</p>
          {!isTrial && <CopyButton text={bodyText} label={t("copy")} rank={rank} />}
        </div>
        {isTrial ? (
          <div className="relative overflow-hidden" style={{ height: 74 }}>
            <p className="text-sm leading-relaxed text-gray-700">{bodyText}</p>
            <div
              className="pointer-events-none absolute bottom-0 left-0 right-0"
              style={{ height: 50, background: "linear-gradient(to bottom, transparent, #f9fafb)" }}
            />
          </div>
        ) : (
          <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700">{bodyText}</p>
        )}
      </div>

      {/* ── CTA ── */}
      {!isTrial && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600">{t("cta")}</p>
          <p className="text-sm font-medium text-blue-800">{script.cta}</p>
        </div>
      )}

      {/* ── Trial upgrade CTA ── */}
      {isTrial && (
        <a
          href="/dashboard/billing"
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0053FF] py-4 text-base font-semibold text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-700 hover:scale-[1.01] active:scale-[0.99]"
        >
          {t("unlockScript")}
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </a>
      )}

      {/* ── Metric bars ── */}
      {!isTrial && (
        <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 flex flex-col gap-2">
          <MetricBar label={hookLabel} value={script.hook_strength ?? 70} animate={metricsAnimate} />
          <MetricBar label={retentionLabel} value={script.retention_score ?? 70} animate={metricsAnimate} />
          <MetricBar label={ctaLabel} value={script.cta_effectiveness ?? 70} animate={metricsAnimate} />
          {script.why_it_works && (
            <p className="mt-1 text-xs italic text-gray-400">
              💡 {script.why_it_works}
            </p>
          )}
        </div>
      )}

    </div>
  );
}
