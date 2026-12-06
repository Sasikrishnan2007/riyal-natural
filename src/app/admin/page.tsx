import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminProducts, getStoreSettings, requireAdminUser } from "@/lib/supabase/queries";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const { user, isAdmin } = await requireAdminUser();
  if (!user || !isAdmin) {
    redirect("/admin/login");
  }

  const [{ products }, { settings }] = await Promise.all([
    getAdminProducts(),
    getStoreSettings(),
  ]);

  return (
    <AdminDashboardClient
      products={products}
      settings={settings}
      adminEmail={user.email ?? "Admin"}
    />
  );
}
