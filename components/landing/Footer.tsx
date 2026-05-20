"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function Footer() {
  const t = useTranslations("footer");

  const productLinks = [
    { label: t("link0"), href: "#how-it-works" },
    { label: t("link1"), href: "#pricing" },
    { label: t("link2"), href: "#faq" },
    { label: t("link3"), href: "/auth/login" },
  ];

  const legalLinks = [
    { label: t("legal0"), href: "/mentions-legales" },
    { label: t("legal1"), href: "/privacy" },
    { label: t("legal2"), href: "/mentions-legales#cgv" },
    { label: t("legal3"), href: "/mentions-legales#cookies" },
  ];

  return (
    <footer className="border-t border-gray-100 bg-white px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2 md:col-span-2">
            <Link href="/" className="mb-4 flex items-center gap-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.svg" alt="Shorzy" className="h-7 w-auto" />
              <span className="text-[15px] font-bold text-gray-900">Shorzy</span>
            </Link>
            <p className="mb-5 max-w-xs text-sm leading-relaxed text-gray-500">
              {t("tagline")}
            </p>
            <Link
              href="/auth/login"
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-all hover:border-blue-200 hover:text-[#0053FF]"
            >
              {t("startFree")}
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </div>

          {/* Product links */}
          <div>
            <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-400">{t("productSection")}</p>
            <ul className="flex flex-col gap-2.5">
              {productLinks.map((link) => (
                <li key={link.label}>
                  {link.href.startsWith("#") ? (
                    <a href={link.href} className="text-sm text-gray-500 transition-colors hover:text-gray-900">
                      {link.label}
                    </a>
                  ) : (
                    <Link href={link.href} className="text-sm text-gray-500 transition-colors hover:text-gray-900">
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Legal links */}
          <div>
            <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-400">{t("legalSection")}</p>
            <ul className="flex flex-col gap-2.5">
              {legalLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-gray-500 transition-colors hover:text-gray-900">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-gray-100 pt-8 sm:flex-row">
          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} {t("rights")}
          </p>
          <div className="flex items-center gap-1 text-xs text-gray-300">
            <span>{t("poweredBy")}</span>
            <span className="font-medium text-gray-400">Supabase</span>
            <span>·</span>
            <span className="font-medium text-gray-400">Stripe</span>
            <span>·</span>
            <span className="font-medium text-gray-400">Anthropic</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
