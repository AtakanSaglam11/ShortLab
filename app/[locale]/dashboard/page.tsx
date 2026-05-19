import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { extractVideoId } from "@/lib/transcript";
import { fetchYouTubeTitle } from "@/lib/youtube";
import YouTubeForm from "@/components/dashboard/YouTubeForm";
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

  const firstName =
    user?.user_metadata?.full_name?.split(" ")[0] ??
    user?.email?.split("@")[0] ??
    "toi";

  return (
    <div className="flex flex-col min-h-full">
      <DashboardTracking />
      <YouTubeForm
        credits={credits ?? 0}
        plan={plan}
        showHint={isTrial && hasNeverGenerated}
        firstName={firstName}
        generations={generations}
      />
    </div>
  );
}
