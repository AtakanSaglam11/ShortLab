import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import SettingsForm from "@/components/dashboard/SettingsForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "settings" });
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

  if (!user) return null;

  const { data } = await supabase
    .from("users")
    .select("credits, plan")
    .eq("id", user.id)
    .single();

  return {
    email: user.email ?? "",
    plan: data?.plan ?? "free",
    credits: data?.credits ?? 0,
    createdAt: user.created_at,
  };
}

export default async function SettingsPage() {
  const userData = await getUserData();
  const t = await getTranslations("settings");

  if (!userData) {
    return (
      <div className="flex flex-col">
        <header className="border-b border-gray-100 bg-white px-4 py-4 sm:px-6">
          <h1 className="text-lg font-bold text-gray-900">{t("title")}</h1>
        </header>
        <div className="flex flex-1 items-center justify-center py-20 text-gray-400">
          {t("loadError")}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <header className="border-b border-gray-100 bg-white px-4 py-4 sm:px-6">
        <h1 className="text-lg font-bold text-gray-900">{t("title")}</h1>
        <p className="text-sm text-gray-500">{t("subtitle")}</p>
      </header>

      <div className="flex-1 px-4 py-6 sm:px-6 md:px-10">
        <SettingsForm initialData={userData} />
      </div>
    </div>
  );
}
