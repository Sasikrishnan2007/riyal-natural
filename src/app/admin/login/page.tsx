import type { Metadata } from "next";
import { isSupabaseServerConfigured } from "@/lib/supabase/server";
import { AdminLoginClient } from "@/components/admin/AdminLoginClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const resolved = await searchParams;
  const isConfigured = isSupabaseServerConfigured();

  return <AdminLoginClient isConfigured={isConfigured} initialError={resolved.error} />;
}
