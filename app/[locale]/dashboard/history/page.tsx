import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { extractVideoId } from "@/lib/transcript";
import { fetchYouTubeTitle } from "@/lib/youtube";
import HistoryList from "@/components/dashboard/HistoryList";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "historyList" });
  return {
    title: t("metaTitle"),
    description: t("metaDesc"),
  };
}

async function getAllGenerations() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user ?? null;

  if (!user) return [];

  const { data: generations } = await supabase
    .from("generations")
    .select("id, youtube_url, youtube_title, created_at, scripts, niche, niche_description, shorts_potential_score, strengths, weaknesses, summary")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (!generations) return [];

  const enriched = await Promise.all(
    generations.map(async (gen) => {
      if (gen.youtube_title) return gen;
      const videoId = extractVideoId(gen.youtube_url);
      const title = videoId ? await fetchYouTubeTitle(videoId) : null;
      return { ...gen, youtube_title: title };
    })
  );

  return enriched;
}

export default async function HistoryPage() {
  const generations = await getAllGenerations();
  const t = await getTranslations("historyList");

  const subtitle =
    generations.length > 0
      ? (generations.length > 1
          ? t("generationCountPlural", { count: generations.length })
          : t("generationCount", { count: generations.length }))
      : t("allGenerations");

  return (
    <div className="flex flex-col">
      <header className="border-b border-gray-100 bg-white px-4 py-4 sm:px-6">
        <h1 className="text-lg font-bold text-gray-900">{t("metaTitle")}</h1>
        <p className="text-sm text-gray-500">{subtitle}</p>
      </header>

      <div className="flex-1 px-4 py-6 sm:px-6 md:px-10">
        <div className="mx-auto max-w-3xl">
          <HistoryList generations={generations} />
        </div>
      </div>
    </div>
  );
}
