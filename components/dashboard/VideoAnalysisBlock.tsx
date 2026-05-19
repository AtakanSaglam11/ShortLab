"use client";

import { useTranslations } from "next-intl";

export interface VideoAnalysis {
  niche: string;
  niche_description: string;
  shorts_potential_score: number;
  strengths: string[];
  weaknesses: string[];
  summary: string;
}

export default function VideoAnalysisBlock({ analysis }: { analysis: VideoAnalysis }) {
  const t = useTranslations("youtubeForm");
  const score = analysis.shorts_potential_score;
  const color = score >= 70 ? "#0053FF" : score >= 50 ? "#F59E0B" : "#EF4444";

  return (
    <div className="flex flex-col gap-3">
      {/* Niche + score */}
      <div className="flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1">
            {t("nicheDetected")}
          </p>
          <p className="text-sm font-bold text-gray-900 leading-snug">{analysis.niche}</p>
          <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{analysis.niche_description}</p>
        </div>
        <div className="flex-shrink-0 flex flex-col items-center gap-1">
          <p className="text-[9px] font-semibold uppercase tracking-wider text-gray-400">
            {t("potential")}
          </p>
          <div
            className="flex h-12 w-12 items-center justify-center rounded-full border-4 text-sm font-bold"
            style={{ borderColor: color, color }}
          >
            {score}
          </div>
        </div>
      </div>

      {/* Strengths */}
      <div className="rounded-xl border border-green-100 bg-green-50 px-4 py-3">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-green-600 mb-2">
          {t("strengths")}
        </p>
        <ul className="flex flex-col gap-1.5">
          {analysis.strengths.map((s, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
              <svg className="mt-0.5 h-3 w-3 flex-shrink-0 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              {s}
            </li>
          ))}
        </ul>
      </div>

      {/* Weaknesses */}
      <div className="rounded-xl border border-orange-100 bg-orange-50 px-4 py-3">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-orange-600 mb-2">
          {t("weaknesses")}
        </p>
        <ul className="flex flex-col gap-1.5">
          {analysis.weaknesses.map((w, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
              <svg className="mt-0.5 h-3 w-3 flex-shrink-0 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {w}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
