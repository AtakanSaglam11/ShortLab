import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { extractVideoId } from "@/lib/transcript";
import { fetchYouTubeTitle } from "@/lib/youtube";
import YouTubeForm from "@/components/dashboard/YouTubeForm";
import GenerationHistory from "@/components/dashboard/GenerationHistory";
import DashboardTracking from "@/components/dashboard/DashboardTracking";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "dashboard" });
  return {
    title: t("metaTitle"),
    description: t("metaDesc"),
  };
}

async function getUserData() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user ?? null;

  if (!user) return { user: null, credits: 0, plan: "free", isTrial: false, hasNeverGenerated: true, generations: [] };

  const { data: userData } = await supabase
    .from("users")
    .select("credits, plan")
    .eq("id", user.id)
    .single();

  const [generationsResult, genTxResult] = await Promise.all([
    supabase
      .from("generations")
      .select("id, youtube_url, youtube_title, created_at, scripts")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("credit_transactions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("type", "generation_use"),
  ]);

  const rawGenerations = generationsResult.data ?? [];
  const enriched = await Promise.all(
    rawGenerations.map(async (gen) => {
      if (gen.youtube_title) return gen;
      const videoId = extractVideoId(gen.youtube_url);
      const title = videoId ? await fetchYouTubeTitle(videoId) : null;
      return { ...gen, youtube_title: title };
    })
  );

  const plan = userData?.plan ?? "free";
  const hasUsedCredit = (genTxResult.count ?? 0) > 0;

  let credits = userData?.credits ?? null;
  if (credits === 0 && plan === "free" && !hasUsedCredit && userData) {
    await supabase.from("users").update({ credits: 1 }).eq("id", user.id);
    credits = 1;
  }

  const isTrial = plan === "free" && credits === 1;
  const hasNeverGenerated = enriched.length === 0 && !hasUsedCredit;

  return { user, credits, plan, isTrial, hasNeverGenerated, generations: enriched };
}

export default async function DashboardPage() {
  const { user, credits, plan, isTrial, hasNeverGenerated, generations } = await getUserData();
  const t = await getTranslations("dashboard");

  const firstName =
    user?.user_metadata?.full_name?.split(" ")[0] ??
    user?.email?.split("@")[0] ??
    "toi";

  const scriptCount = plan === "pro" ? "10" : plan === "starter" ? "5" : "1";
  const planLabel =
    plan === "pro" ? t("planPro") : plan === "starter" ? t("planStarter") : t("planFree");

  return (
    <div className="flex flex-col">
      <DashboardTracking />
      {/* Header */}
      <header className="flex items-center justify-between border-b border-gray-100 bg-white px-4 py-4 sm:px-6">
        <div>
          {/* Mobile logo */}
          <div className="mb-1 flex items-center gap-1.5 md:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="Shorzy" className="h-7 w-auto" />
            <span className="text-sm font-bold text-gray-900">Shorzy</span>
          </div>
          <h1 className="text-base font-bold text-gray-900 sm:text-lg">
            {t("greeting", { name: firstName })}
          </h1>
          <p className="hidden text-sm text-gray-500 sm:block">{t("subtitle")}</p>
        </div>

        {/* Credits badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2">
            <svg className="h-4 w-4 text-[#0053FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span className="text-sm font-bold text-[#0053FF]">
              {credits === null ? "..." : credits}
            </span>
            <span className="text-sm text-gray-500">
              {isTrial
                ? t("trialCredit")
                : credits !== 1
                ? t("creditsPlural")
                : t("credits")}
            </span>
          </div>

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0053FF] text-sm font-bold text-white">
            {(user?.email?.[0] ?? "?").toUpperCase()}
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 px-4 py-6 sm:px-6 md:px-10">
        {/* Generate section */}
        <section className="mx-auto max-w-2xl">
          {/* Hero text */}
          <div className="mb-6 text-center">
            <div className="mb-3 inline-flex max-w-full items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
              <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-blue-500 animate-pulse" />
              <span className="truncate">{planLabel}</span>
            </div>
            <h2 className="mb-2 text-2xl font-bold text-gray-900 sm:text-3xl">
              {t("generateTitle")}
            </h2>
            <p className="break-words text-sm text-gray-500 sm:text-base">
              {t("generateSubtitle", { count: scriptCount })}
            </p>
          </div>

          {/* Credits warning */}
          {credits === 0 && plan === "free" && !hasNeverGenerated && (
            <div className="mb-6 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-700">
              <div className="flex items-start gap-3">
                <svg className="mt-0.5 h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                </svg>
                <span className="font-semibold">{t("trialEndedTitle")}</span>
              </div>
              <p>{t("trialEndedDesc")}</p>
              <a
                href="/dashboard/billing"
                className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#0053FF] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700"
              >
                {t("choosePlan")}
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </a>
            </div>
          )}
          {credits === 0 && plan !== "free" && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
              <svg className="mt-0.5 h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
              <span>
                {t("noCreditsDesc")}{" "}
                <a href="/dashboard/billing" className="font-semibold underline underline-offset-2 hover:text-amber-900">
                  {t("recharge")}
                </a>{" "}
                {t("toContinue")}
              </span>
            </div>
          )}

          {/* YouTube form */}
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
            <YouTubeForm credits={credits ?? 0} plan={plan} showHint={isTrial && hasNeverGenerated} />
          </div>

          {/* Tip */}
          <p className="mt-3 break-words text-center text-xs text-gray-400">
            {t("tipCredit", { count: scriptCount })}
          </p>
        </section>

        {/* History section */}
        <section className="mx-auto mt-12 max-w-2xl">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">{t("recentGenerations")}</h3>
            {generations.length > 0 && (
              <a
                href="/dashboard/history"
                className="text-sm text-[#0053FF] transition-colors hover:text-blue-700"
              >
                {t("seeAll")}
              </a>
            )}
          </div>

          <GenerationHistory generations={generations} />
        </section>
      </div>
    </div>
  );
}
