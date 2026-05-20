"use client";

import { useState, useEffect, useRef } from "react";
import { useTranslations, useLocale } from "next-intl";
import type { GeneratedScript } from "@/lib/ai-generate";
import ScriptCard from "./ScriptCard";
import styles from "./GenerationCard.module.css";

function extractVideoId(url: string): string | null {
  const match = url.match(/(?:v=|youtu\.be\/)([^&?/]+)/);
  return match ? match[1] : null;
}

export default function ScriptResults({
  scripts,
  videoUrl,
  videoTitle,
  isTrial = false,
  onReset,
}: {
  scripts: GeneratedScript[];
  videoUrl?: string;
  videoTitle?: string;
  isTrial?: boolean;
  onReset: () => void;
}) {
  const t = useTranslations("scriptResults");
  const locale = useLocale();
  const [cardsRevealed, setCardsRevealed] = useState(false);
  // Capture generation time once at mount (results just arrived)
  const generatedAtRef = useRef(new Date());
  const videoId = videoUrl ? extractVideoId(videoUrl) : null;

  // Trigger cascade reveal shortly after mount
  useEffect(() => {
    const tid = setTimeout(() => setCardsRevealed(true), 80);
    return () => clearTimeout(tid);
  }, []);

  // Sort by virality_score descending — ignore the `ranking` field from the API (unreliable)
  const sorted = [...scripts].sort(
    (a, b) => (b.virality_score ?? 0) - (a.virality_score ?? 0)
  );

  const countLabel =
    scripts.length > 1
      ? t("generatedPlural", { count: scripts.length })
      : t("generated", { count: scripts.length });

  const firstHook = scripts[0]?.hook;

  const formattedDate = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(generatedAtRef.current);

  return (
    <div className="mt-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-gray-900">{countLabel}</h3>
          <p className="text-sm text-gray-500">{t("selectScript")}</p>
        </div>
        <button
          onClick={onReset}
          className="flex flex-shrink-0 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 shadow-sm transition-all hover:border-blue-200 hover:text-[#0053FF]"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span className="hidden sm:inline">{t("newGeneration")}</span>
          <span className="sm:hidden">{t("newGenerationShort")}</span>
        </button>
      </div>

      {/* Script cards — sorted by virality, cascade animation */}
      <div className="flex flex-col gap-5">
        {sorted.map((script, i) => (
          <div
            key={script.numero}
            className={`rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm ${styles.scriptCard} ${cardsRevealed ? styles.scriptCardRevealed : ""}`}
            style={{ "--delay": `${i * 80}ms` } as React.CSSProperties}
          >
            <ScriptCard
              script={script}
              displayRank={i + 1}
              isTrial={isTrial}
              videoMeta={videoId ? {
                videoId,
                title: videoTitle ?? videoUrl ?? "",
                ...(i === 0 ? {
                  date: formattedDate,
                  count: scripts.length,
                  firstHook: firstHook ?? undefined,
                } : {}),
              } : undefined}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
