import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "../globals.css";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import GoogleAnalytics from "@/components/GoogleAnalytics";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  subsets: ["latin"],
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });

  const base = "https://shorzy.app";
  const canonical = locale === "fr" ? base : `${base}/${locale}`;

  return {
    metadataBase: new URL(base),
    title: {
      default: t("title"),
      template: "%s – Shorzy",
    },
    description: t("description"),
    keywords: ["viral scripts", "TikTok", "Instagram Reels", "YouTube", "short video", "AI", "script generator"],
    authors: [{ name: "Shorzy" }],
    icons: {
      icon: [
        { url: "/favicon.ico",       sizes: "48x48",  type: "image/x-icon" },
        { url: "/favicon-16x16.png", sizes: "16x16",  type: "image/png" },
        { url: "/favicon-32x32.png", sizes: "32x32",  type: "image/png" },
        { url: "/favicon-48x48.png", sizes: "48x48",  type: "image/png" },
        { url: "/favicon-96x96.png", sizes: "96x96",  type: "image/png" },
      ],
      apple: { url: "/apple-touch-icon.png" },
      other: [
        { rel: "icon", sizes: "192x192", url: "/android-chrome-192x192.png" },
        { rel: "icon", sizes: "512x512", url: "/android-chrome-512x512.png" },
      ],
    },
    manifest: "/site.webmanifest",
    alternates: {
      canonical,
      languages: {
        fr: base,
        en: `${base}/en`,
        "x-default": base,
      },
    },
    openGraph: {
      type: "website",
      locale: locale === "fr" ? "fr_FR" : "en_US",
      siteName: "Shorzy",
      title: t("ogTitle"),
      description: t("ogDescription"),
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: locale === "fr"
            ? "Shorzy — Transforme tes vidéos YouTube en scripts viraux"
            : "Shorzy — YouTube to Viral Scripts in 30 Seconds",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t("ogTitle"),
      description: t("ogDescription"),
      images: ["/og-image.png"],
    },
    verification: {
      google: "GOOGLE_VERIFICATION_CODE",
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "fr" | "en")) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <head>
        {/* Define gtag stub synchronously so window.gtag is always available
            before any useEffect fires — avoids race with afterInteractive scripts */}
        <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};` }} />
      </head>
      <body className="min-h-full flex flex-col bg-white text-gray-900">
        <NextIntlClientProvider messages={messages}>
          <GoogleAnalytics />
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
