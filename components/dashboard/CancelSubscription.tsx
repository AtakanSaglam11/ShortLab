"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";

interface Props {
  cancelAt: number | null;
}

export default function CancelSubscription({ cancelAt: initialCancelAt }: Props) {
  const t = useTranslations("cancelSubscription");
  const locale = useLocale();
  const [cancelAt, setCancelAt] = useState<number | null>(initialCancelAt);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/stripe/cancel", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? t("genericError"));
      } else {
        setCancelAt(data.cancelAt);
        setShowModal(false);
      }
    } catch {
      setError(t("networkError"));
    } finally {
      setLoading(false);
    }
  }

  if (cancelAt) {
    const endDate = new Date(cancelAt * 1000).toLocaleDateString(
      locale === "fr" ? "fr-FR" : "en-US",
      { day: "numeric", month: "long", year: "numeric" }
    );
    return (
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
        <svg className="h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        {t("endDateMsg", { date: endDate })}
      </div>
    );
  }

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="mt-4 text-sm text-gray-400 underline underline-offset-4 transition-colors hover:text-red-500"
      >
        {t("cancelBtn")}
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-xl">
            <h2 className="mb-2 text-base font-bold text-gray-900">{t("modalTitle")}</h2>
            <p className="mb-6 text-sm text-gray-500">{t("modalDesc")}</p>

            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => { setShowModal(false); setError(null); }}
                disabled={loading}
                className="flex-1 rounded-xl border border-gray-200 bg-white py-2.5 text-sm font-semibold text-gray-700 transition-all hover:bg-gray-50 disabled:opacity-50"
              >
                {t("keepBtn")}
              </button>
              <button
                onClick={handleConfirm}
                disabled={loading}
                className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white transition-all hover:bg-red-700 disabled:opacity-50"
              >
                {loading ? t("cancelingBtn") : t("confirmBtn")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
