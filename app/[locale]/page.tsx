import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import SocialProof from "@/components/landing/SocialProof";
import HowItWorks from "@/components/landing/HowItWorks";
import ScriptPreview from "@/components/landing/ScriptPreview";
import WhyShorzy from "@/components/landing/WhyShorzy";
import Pricing from "@/components/landing/Pricing";
import FAQ from "@/components/landing/FAQ";
import Footer from "@/components/landing/Footer";
import AnimateOnScroll from "@/components/landing/AnimateOnScroll";
import TrackLandingView from "@/components/analytics/TrackLandingView";

const LANDING_META = {
  fr: {
    title: "Shorzy — Transforme tes vidéos YouTube en scripts viraux en 30 secondes",
    description:
      "Colle un lien YouTube et reçois 10 scripts optimisés pour TikTok et Instagram Reels en 30 secondes grâce à l'IA. Essai gratuit, sans carte bancaire.",
    ogTitle: "Shorzy — YouTube → Scripts viraux en 30 secondes",
    ogDescription:
      "L'IA transforme n'importe quelle vidéo YouTube en 10 scripts viraux prêts à tourner pour TikTok et Reels.",
  },
  en: {
    title: "Shorzy — YouTube to Viral Scripts in 30 Seconds",
    description:
      "Paste a YouTube link and get 10 AI-powered scripts optimized for TikTok and Instagram Reels in 30 seconds. Free trial, no credit card required.",
    ogTitle: "Shorzy — YouTube to Viral Scripts in 30 Seconds",
    ogDescription:
      "AI turns any YouTube video into 10 viral short-form scripts ready to film for TikTok and Reels.",
  },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const lang = locale === "en" ? "en" : "fr";
  const meta = LANDING_META[lang];
  const url = lang === "fr" ? "https://shorzy.app" : "https://shorzy.app/en";

  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: url },
    openGraph: {
      title: meta.ogTitle,
      description: meta.ogDescription,
      url,
      images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: meta.ogTitle,
      description: meta.ogDescription,
      images: ["/og-image.png"],
    },
  };
}

export default function LandingPage() {
  return (
    <main className="flex min-h-screen flex-col">
      <TrackLandingView />
      <AnimateOnScroll />
      <Navbar />
      <Hero />
      <SocialProof />
      <HowItWorks />
      <ScriptPreview />
      <WhyShorzy />
      <Pricing />
      <FAQ />
      <Footer />
    </main>
  );
}
