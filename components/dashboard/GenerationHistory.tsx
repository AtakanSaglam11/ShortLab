"use client";

import { useLocale, useTranslations } from "next-intl";
import type { GeneratedScript } from "@/lib/ai-generate";

type Generation = {
  id: string;
  youtube_url: string;
  youtube_title: string | null;
  created_at: string;
  scripts: GeneratedScript[];
};

function extractVideoId(url: string): string | null {
  const match = url.match(/(?:v=|youtu\.be\/)([^&?/]+)/);
  return match ? match[1] : null;
}

function EmptyState() {
  const t = useTranslations("generationHistory");
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-gray-200 bg-white text-gray-300 shadow-sm">
        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      </div>
      <div>
        <p className="font-medium text-gray-600">{t("noHistory")}</p>
        <p className="mt-1 text-sm text-gray-400">{t("noHistoryDesc")}</p>
      </div>
    </div>
  );
}

function avgViralityScore(scripts: GeneratedScript[]): number | null {
  const scores = scripts
    .map((s) => s.virality_score)
    .filter((v): v is number => typeof v === "number" && v > 0);
  return scores.length > 0
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : null;
}

export default function GenerationHistory({ generations }: { generations: Generation[] }) {
  const t = useTranslations("generationHistory");
  const locale = useLocale();

  function formatDate(dateStr: string): string {
    return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(dateStr));
  }

  if (generations.length === 0) return <EmptyState />;

  return (
    <div className="flex flex-col gap-3">
      {generations.map((gen) => {
        const videoId = extractVideoId(gen.youtube_url);
        const title = gen.youtube_title ?? gen.youtube_url;
        const scripts = Array.isArray(gen.scripts) ? gen.scripts : [];
        const countLabel =
          scripts.length > 1
            ? t("scriptCountPlural", { count: scripts.length })
            : t("scriptCount", { count: scripts.length });

        const avgScore = avgViralityScore(scripts);
        const firstHook = scripts[0]?.hook;

        return (
          <div
            key={gen.id}
            className="group flex items-start gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all hover:border-blue-200 hover:shadow-md"
          >
            {/* Thumbnail */}
            {videoId ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`}
                alt={title}
                className="h-14 w-24 flex-shrink-0 rounded-lg object-cover sm:h-16 sm:w-28"
              />
            ) : (
              <div className="flex h-14 w-24 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-300 sm:h-16 sm:w-28">
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z" />
                </svg>
              </div>
            )}

            {/* Info */}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-gray-800">{title}</p>
              <p className="mt-1 text-xs text-gray-400">{formatDate(gen.created_at)}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 border border-blue-100">
                  {countLabel}
                </span>
                {avgScore != null && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-purple-100 bg-purple-50 px-2.5 py-0.5 text-xs font-medium text-purple-700">
                    ⚡ {t("avgVirality")} {avgScore}
                  </span>
                )}
                {firstHook && (
                  <span className="truncate text-xs text-gray-400 italic">
                    &ldquo;{firstHook}&rdquo;
                  </span>
                )}
              </div>
            </div>

            {/* Arrow */}
            <div className="flex-shrink-0 text-gray-300 transition-all group-hover:text-[#0053FF] group-hover:translate-x-0.5">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        );
      })}
    </div>
  );
}
