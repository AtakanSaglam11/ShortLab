"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function Navbar() {
  const t = useTranslations("nav");

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="Shorzy" className="h-7 w-auto" />
          <span className="text-[15px] font-bold text-gray-900">Shorzy</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 md:flex">
          <a href="#how-it-works" className="text-sm text-gray-500 transition-colors hover:text-gray-900">
            {t("howItWorks")}
          </a>
          <a href="#pricing" className="text-sm text-gray-500 transition-colors hover:text-gray-900">
            {t("pricing")}
          </a>
          <a href="#faq" className="text-sm text-gray-500 transition-colors hover:text-gray-900">
            {t("faq")}
          </a>
        </nav>

        {/* CTA */}
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <Link
            href="/auth/login"
            className="hidden text-sm font-medium text-gray-500 transition-colors hover:text-gray-900 md:block"
          >
            {t("login")}
          </Link>
          <Link
            href="/auth/login"
            className="rounded-lg bg-[#0053FF] px-4 py-1.5 text-sm font-semibold text-white transition-all hover:bg-blue-700 active:scale-95"
          >
            {t("cta")}
          </Link>
        </div>
      </div>
    </header>
  );
}
