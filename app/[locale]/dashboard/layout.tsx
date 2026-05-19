import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getTranslations } from "next-intl/server";
import Sidebar from "@/components/dashboard/Sidebar";
import MobileBottomNav from "@/components/dashboard/MobileBottomNav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const t = await getTranslations("dashboardLayout");

  return (
    <div className="flex min-h-screen md:h-screen bg-[#F8F9FA]">
      {/* Sidebar desktop */}
      <div className="hidden md:flex md:h-screen md:sticky md:top-0">
        <Sidebar />
      </div>

      {/* Main content */}
      <main
        className="flex min-w-0 flex-1 flex-col overflow-x-hidden pb-16 md:pb-0 md:overflow-y-auto"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        {children}
        <footer className="mt-auto border-t border-gray-100 bg-white px-4 py-4 sm:px-6">
          <p className="text-center text-xs text-gray-400">
            © {new Date().getFullYear()} Shorzy ·{" "}
            <a
              href="/mentions-legales"
              className="transition-colors hover:text-gray-600"
            >
              {t("legal")}
            </a>
          </p>
        </footer>
      </main>

      {/* Mobile bottom navigation */}
      <MobileBottomNav />
    </div>
  );
}
