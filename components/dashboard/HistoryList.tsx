"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { GeneratedScript } from "@/lib/ai-generate";
import ScriptCard from "./ScriptCard";
import VideoAnalysisBlock from "./VideoAnalysisBlock";
import type { VideoAnalysis } from "./VideoAnalysisBlock";

type Generation = {
  id: string;
  youtube_url: string;
  youtube_title: string | null;
  created_at: string;
  scripts: GeneratedScript[];
  niche: string | null;
  niche_description: string | null;
  shorts_potential_score: number | null;
  strengths: string[] | null;
  weaknesses: string[] | null;
  summary: string | null;
};

function extractVideoId(url: string): string | null {
  const match = url.match(/(?:v=|youtu\.be\/)([^&?/]+)/);
  return match ? match[1] : null;
}

function EmptyState() {
  const t = useTranslations("historyList");
  return (
    <div className="flex flex-col items-center gap-4 py-20 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-gray-200 bg-white text-gray-300 shadow-sm">
        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <div>
        <p className="font-medium text-gray-600">{t("noHistory")}</p>
        <p className="mt-1 text-sm text-gray-400">
          {t("noHistoryDesc")}{" "}
          <Link href="/dashboard" className="text-[#0053FF] underline underline-offset-2 hover:text-blue-700">
            {t("noHistoryLink")}
          </Link>.
        </p>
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

export default function HistoryList({ generations }: { generations: Generation[] }) {
  const t = useTranslations("historyList");
  const locale = useLocale();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activeScript, setActiveScript] = useState<Record<string, number>>({});

  function formatDate(dateStr: string): string {
    return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(dateStr));
  }

  if (generations.length === 0) return <EmptyState />;

  return (
    <div className="flex flex-col gap-4">
      {generations.map((gen) => {
        const videoId = extractVideoId(gen.youtube_url);
        const title = gen.youtube_title ?? gen.youtube_url;
        const isExpanded = expandedId === gen.id;
        const scripts = Array.isArray(gen.scripts) ? gen.scripts : [];
        const currentScriptIndex = activeScript[gen.id] ?? 0;
        const avgScore = avgViralityScore(scripts);

        return (
          <div
            key={gen.id}
            className="rounded-2xl border border-gray-200 bg-white shadow-sm transition-all hover:border-blue-200"
          >
            {/* Card header */}
            <div className="flex items-start gap-4 p-4">
              {/* Thumbnail */}
              {videoId ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`}
                  alt={title}
                  className="h-16 w-28 flex-shrink-0 rounded-lg object-cover sm:h-20 sm:w-36"
                />
              ) : (
                <div className="flex h-16 w-28 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-300 sm:h-20 sm:w-36">
                  <svg className="h-7 w-7" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z" />
                  </svg>
                </div>
              )}

              {/* Info */}
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-medium text-gray-800">{title}</p>
                <p className="mt-1 text-xs text-gray-400">{formatDate(gen.created_at)}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-blue-100 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                    {scripts.length} script{scripts.length > 1 ? "s" : ""}
                  </span>
                  {avgScore != null && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-purple-100 bg-purple-50 px-2.5 py-0.5 text-xs font-medium text-purple-700">
                      ⚡ {t("avgVirality")} {avgScore}
                    </span>
                  )}
                  {scripts[0]?.hook && (
                    <span className="truncate text-xs italic text-gray-400 max-w-xs">
                      &ldquo;{scripts[0].hook}&rdquo;
                    </span>
                  )}
                </div>
              </div>

              {/* Toggle button */}
              {scripts.length > 0 && (
                <button
                  onClick={() => setExpandedId(isExpanded ? null : gen.id)}
                  className="flex flex-shrink-0 items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 transition-all hover:bg-blue-100"
                >
                  <svg
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                  <span className="hidden sm:inline">{isExpanded ? t("hide") : t("viewScripts")}</span>
                  <span className="sm:hidden">{isExpanded ? t("hide") : t("scripts")}</span>
                </button>
              )}
            </div>

            {/* Expanded scripts */}
            {isExpanded && scripts.length > 0 && (
              <div className="border-t border-gray-100 px-4 pb-4 pt-4">
                {/* Analysis block — only if saved */}
                {gen.niche && gen.strengths && gen.weaknesses && gen.shorts_potential_score != null && (
                  <div className="mb-4">
                    <VideoAnalysisBlock analysis={{
                      niche: gen.niche,
                      niche_description: gen.niche_description ?? "",
                      shorts_potential_score: gen.shorts_potential_score,
                      strengths: gen.strengths,
                      weaknesses: gen.weaknesses,
                      summary: gen.summary ?? "",
                    } satisfies VideoAnalysis} />
                  </div>
                )}
                {/* Script tabs */}
                {scripts.length > 1 && (
                  <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
                    {scripts.map((script, i) => (
                      <button
                        key={script.numero ?? i}
                        onClick={() => setActiveScript((prev) => ({ ...prev, [gen.id]: i }))}
                        className={`flex-shrink-0 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all ${
                          currentScriptIndex === i
                            ? "border-[#0053FF] bg-blue-50 text-[#0053FF]"
                            : "border-gray-200 bg-white text-gray-500 hover:border-blue-200 shadow-sm"
                        }`}
                      >
                        <span className="block text-xs opacity-60">{t("scriptTab")}</span>
                        <span>{script.numero ?? i + 1}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Script card */}
                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <ScriptCard script={scripts[currentScriptIndex]} />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
