"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

interface Props {
  videoId: string;
  videoTitle: string | null;
  onReset: () => void;
}

// Placeholder text to fill the blurred script area — purely visual
const PLACEHOLDER_HOOK =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.";
const PLACEHOLDER_BODY =
  "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.\n\nExcepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum sed perspiciatis unde omnis iste natus error.";
const PLACEHOLDER_CTA =
  "Commenta 'lorem' ut perspiciatis unde omnis iste natus error sit.";

export default function TrialResults({ videoId, videoTitle, onReset }: Props) {
  const t = useTranslations("trialResult");

  return (
    <div className="mt-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-gray-900">1 script généré</h3>
        </div>
        <button
          onClick={onReset}
          className="flex flex-shrink-0 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 shadow-sm transition-all hover:border-blue-200 hover:text-[#0053FF]"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          {t("newVideo")}
        </button>
      </div>

      {/* Video preview */}
      <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`}
          alt={videoTitle ?? "YouTube"}
          className="h-14 w-24 flex-shrink-0 rounded-lg object-cover"
        />
        <div className="min-w-0">
          <p className="text-xs text-gray-400 mb-0.5">{t("basedOn")}</p>
          <p className="text-sm font-medium text-gray-800 line-clamp-2">
            {videoTitle ?? `youtube.com/watch?v=${videoId}`}
          </p>
        </div>
      </div>

      {/* Blurred script + CTA overlay */}
      <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {/* Blurred placeholder content */}
        <div className="select-none p-4 sm:p-6" style={{ filter: "blur(6px)", userSelect: "none", pointerEvents: "none" }}>
          {/* Hook */}
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-amber-600">Hook</p>
            <p className="text-base font-semibold leading-snug text-amber-900">{PLACEHOLDER_HOOK}</p>
          </div>
          {/* Body */}
          <div className="mb-5 rounded-xl border border-gray-200 bg-gray-50 p-4">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-gray-400">Corps</p>
            <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700">{PLACEHOLDER_BODY}</p>
          </div>
          {/* CTA */}
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600">Call to action</p>
            <p className="text-sm font-medium text-blue-800">{PLACEHOLDER_CTA}</p>
          </div>
        </div>

        {/* Overlay CTA — centered over blurred content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/70 px-6 text-center backdrop-blur-[2px]">
          {/* Success icon */}
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
            <svg className="h-7 w-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <p className="mb-5 max-w-xs text-sm font-semibold leading-snug text-gray-800 sm:text-base sm:max-w-sm">
            {t("title")}
          </p>

          <Link
            href="/dashboard/billing"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0053FF] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-500/25 transition-all hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98]"
          >
            {t("cta")}
          </Link>
        </div>
      </div>
    </div>
  );
}
