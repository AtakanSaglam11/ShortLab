"use client";

import { useLocale } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";
import { useTransition } from "react";

export default function LanguageSwitcher({ dark = false }: { dark?: boolean }) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  function switchLocale(next: string) {
    if (next === locale) return;
    startTransition(() => {
      router.replace(pathname, { locale: next });
    });
  }

  const base = dark
    ? "border-gray-700 bg-gray-800"
    : "border-gray-200 bg-white";

  return (
    <div className={`flex items-center gap-0.5 rounded-lg border p-0.5 ${base}`} aria-label="Language selector">
      {/* Globe icon */}
      <svg
        className={`mx-1 h-3.5 w-3.5 flex-shrink-0 ${dark ? "text-gray-400" : "text-gray-400"}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.75}
          d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253M3 12a8.959 8.959 0 00.284 2.253"
        />
      </svg>
      {(["fr", "en"] as const).map((lang) => (
        <button
          key={lang}
          onClick={() => switchLocale(lang)}
          disabled={isPending}
          aria-pressed={locale === lang}
          className={`rounded px-2 py-1 text-[11px] font-bold uppercase tracking-wide transition-all disabled:opacity-60 ${
            locale === lang
              ? "bg-[#0053FF] text-white"
              : dark
              ? "text-gray-400 hover:text-white"
              : "text-gray-400 hover:text-gray-700"
          }`}
        >
          {lang}
        </button>
      ))}
    </div>
  );
}
