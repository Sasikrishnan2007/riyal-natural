"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Database, Loader2, Lock } from "lucide-react";
import { adminSignInAction } from "@/app/admin/actions";
import { useToast } from "@/components/ui/Toast";

export function AdminLoginClient({
  isConfigured,
  initialError,
}: {
  isConfigured: boolean;
  initialError?: string;
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    initialError === "not_admin"
      ? "That account is not authorized as a Riya Naturals admin."
      : null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await adminSignInAction({ email, password });
      if (!res.ok) {
        setErrorMsg(res.error ?? "Unable to sign in.");
        showToast(res.error ?? "Login failed.", "error");
        return;
      }
      showToast("Welcome back to Riya Naturals Admin.", "success");
      router.push("/admin");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-medium text-[#5A625A] hover:text-[#2D5A27]">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Storefront</span>
          </Link>
          <div className="mt-5 flex justify-center">
            <Image
              src="/images/riya-logo.png"
              alt="Riya Naturals — Pure Nature • Healthy Life"
              width={316}
              height={266}
              priority
              className="h-20 w-auto object-contain"
            />
          </div>
          <h1 className="mt-3 font-serif text-2xl font-semibold text-[#1F241F]">
            Admin Portal
          </h1>
          <p className="mt-1.5 text-sm text-[#5A625A]">
            Sign in to manage products, prices, stock, and store settings.
          </p>
        </div>

        {!isConfigured ? (
          <div className="rounded-3xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-950">
            <div className="flex items-start gap-3">
              <Database className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" />
              <div className="space-y-2">
                <p className="font-semibold">Supabase Not Configured Yet</p>
                <p className="text-xs leading-relaxed">
                  Add <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                  <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
                  <code className="font-mono">.env.local</code>, run{" "}
                  <code className="font-mono">supabase/schema.sql</code>, create your user in
                  Supabase Auth, and insert their UUID into <code className="font-mono">public.admins</code>.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-3xl border border-[#E2DACD] bg-[#FDFBF7] p-7 shadow-sm"
          >
            {errorMsg && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
                {errorMsg}
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-[#1F241F]">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@riyanaturals.com"
                className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1F241F] focus:border-[#2D5A27] focus:outline-none focus:ring-2 focus:ring-[#2D5A27]/15"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-[#1F241F]">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1F241F] focus:border-[#2D5A27] focus:outline-none focus:ring-2 focus:ring-[#2D5A27]/15"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2D5A27] px-6 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#21441C] disabled:cursor-not-allowed disabled:bg-[#D6CCC0]"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              <span>{loading ? "Signing in..." : "Sign In"}</span>
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
