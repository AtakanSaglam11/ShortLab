"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { trackEvent } from "@/lib/analytics";

const VIDEO_IDS = [
  "0e3GPea1Tyg", "1-izXBhkiHw", "Gw2XiN7doQo", "ClF55GE7zPI",
  "dQw4w9WgXcQ", "6KB9h-FcD8Q", "pPpb4t2eV2M", "_67MWD7XW9Q",
];

const FR_SCRIPTS = [
  // scripts 0-3 : vidéos originales
  "Cette erreur te fait perdre 80% de ton audience dans les 3 premières secondes. Voici pourquoi ton hook ne retient personne...",
  "97% des créateurs abandonnent avant 1000 abonnés. Mais ceux qui restent découvrent quelque chose d'inattendu...",
  "J'ai analysé 500 vidéos virales en 2024. Le point commun ? Aucun ne fait ce que tu crois au niveau du montage...",
  "La vraie raison pour laquelle tes vidéos ne décollent pas n'est pas celle que tu penses. C'est bien plus simple à corriger...",
  // scripts 4-7 : nouvelles vidéos
  "L'algorithme TikTok favorise ce type de contenu en 2024 — et 99% des créateurs passent complètement à côté...",
  "30 vidéos en 30 jours. Ce que j'ai appris va t'éviter des mois d'erreurs inutiles dès maintenant...",
  "Ce format de vidéo courte fait x10 les vues organiques en ce moment — et tu peux le reproduire en 10 minutes...",
  "Tu postes depuis des mois sans résultat ? Cette seule technique change tout dès la première vidéo...",
  // scripts 8-11 : variété pour les colonnes desktop
  "En 30 jours, j'ai multiplié mes vues par 10 en changeant uniquement les 5 premières secondes de chaque vidéo...",
  "Le secret que les grands créateurs ne partagent pas : ils recyclent leur contenu YouTube pour TikTok avec cette méthode...",
  "Si tu fais encore cette erreur dans tes hooks, tu perds des centaines d'abonnés potentiels chaque semaine sans le savoir...",
  "J'ai coaché 200 créateurs en 2024. Le seul facteur commun à tous ceux qui ont explosé ? Pas le talent, ni le matériel...",
];

// Desktop col1 : vidéos 0-4, scripts 0-4
const col1Cards = [0, 1, 2, 3, 4].map((idx, i) => ({ videoId: VIDEO_IDS[idx], script: FR_SCRIPTS[i] }));
// Desktop col2 : vidéos 5-7 + 0 + 2, scripts 7-11
const col2Cards = [5, 6, 7, 0, 2].map((idx, i) => ({ videoId: VIDEO_IDS[idx], script: FR_SCRIPTS[i + 7] }));

// Mobile : 8 cartes avec miniatures toutes différentes
const mobileCards = VIDEO_IDS.map((videoId, i) => ({ videoId, script: FR_SCRIPTS[i] }));

function VideoCard({ videoId, script }: { videoId: string; script: string }) {
  return (
    <div className="flex-shrink-0 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
        alt="Miniature YouTube"
        className="w-full aspect-video object-cover"
        loading="lazy"
        onError={(e) => {
          const img = e.currentTarget;
          if (!img.src.includes("hqdefault")) {
            img.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
          }
        }}
      />
      <div className="relative p-3 pb-5">
        <p className="text-xs leading-relaxed text-gray-700">{script}</p>
        <div
          className="absolute bottom-0 left-0 right-0 h-10"
          style={{ backdropFilter: "blur(2px)", background: "linear-gradient(to top, rgba(255,255,255,0.95) 0%, transparent 100%)" }}
        />
      </div>
    </div>
  );
}

export default function Hero() {
  const t = useTranslations("hero");

  const col1 = [...col1Cards, ...col1Cards];
  const col2 = [...col2Cards, ...col2Cards];
  const mobileRow = [...mobileCards, ...mobileCards];

  const stats = [
    { value: t("stat0Value"), label: t("stat0Label") },
    { value: t("stat1Value"), label: t("stat1Label") },
    { value: t("stat2Value"), label: t("stat2Label") },
  ];

  return (
    <section className="relative overflow-hidden bg-white px-4 pb-16 pt-24 sm:px-6 sm:pb-20 sm:pt-28 lg:pb-28 lg:pt-32">
      {/* Subtle background tint */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 left-1/3 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-blue-50 opacity-60 blur-[100px]" />
      </div>

      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-center gap-10 lg:flex-row lg:items-center lg:gap-16">

          {/* ─── Left column ─── */}
          <div className="flex-1 text-center lg:text-left">
            {/* Badge */}
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-sm font-medium text-blue-700">
              <span className="h-1.5 w-1.5 flex-shrink-0 animate-pulse rounded-full bg-blue-500" />
              {t("badge")}
            </div>

            {/* Headline */}
            <h1 className="mb-5 text-[2.4rem] font-bold leading-[1.1] tracking-tight text-gray-900 sm:text-5xl lg:text-[3.5rem]">
              {t("title")}{" "}
              <span className="text-[#0053FF]">{t("titleHighlight")}</span>
              {" "}{t("titleSuffix")}
            </h1>

            {/* Subtitle */}
            <p className="mx-auto mb-8 max-w-xl text-base leading-relaxed text-gray-500 lg:mx-0 sm:text-lg">
              {t("subtitle")}
            </p>

            {/* CTAs */}
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <Link
                href="/auth/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0053FF] px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:bg-blue-700 hover:shadow-blue-500/40 active:scale-[0.98]"
                onClick={() => trackEvent("cta_signup_clicked")}
              >
                {t("ctaPrimary")}
              </Link>
            </div>

            {/* Stats */}
            <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 lg:justify-start">
              {stats.map((stat) => (
                <div key={stat.label} className="flex items-center gap-2">
                  <svg className="h-4 w-4 flex-shrink-0 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-sm font-semibold text-gray-900">{stat.value}</span>
                  <span className="text-sm text-gray-500">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ─── Right column: animated card columns (desktop only) ─── */}
          <div className="relative hidden h-[580px] w-[460px] flex-shrink-0 overflow-hidden lg:flex gap-3">
            {/* Fade top */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-white to-transparent" />
            {/* Fade bottom */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-t from-white to-transparent" />

            {/* Column 1 — scrolls down */}
            <div className="flex w-[220px] flex-shrink-0 flex-col gap-3 hero-scroll-down">
              {col1.map((card, i) => (
                <VideoCard key={i} videoId={card.videoId} script={card.script} />
              ))}
            </div>

            {/* Column 2 — scrolls up */}
            <div className="flex w-[220px] flex-shrink-0 flex-col gap-3 hero-scroll-up">
              {col2.map((card, i) => (
                <VideoCard key={i} videoId={card.videoId} script={card.script} />
              ))}
            </div>
          </div>

          {/* ─── Mobile: horizontal auto-scrolling carousel ─── */}
          <div className="relative w-full overflow-hidden lg:hidden">
            {/* Fade left */}
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-white to-transparent" />
            {/* Fade right */}
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-white to-transparent" />

            <div className="flex gap-3 hero-scroll-left" style={{ width: "max-content" }}>
              {mobileRow.map((card, i) => (
                <div key={i} className="w-48 flex-shrink-0">
                  <VideoCard videoId={card.videoId} script={card.script} />
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
