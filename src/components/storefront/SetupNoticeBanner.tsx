import { Database } from "lucide-react";

export function SetupNoticeBanner() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 rounded-2xl border border-[#2D5A27]/20 bg-[#E8F0E6]/70 p-4 text-sm text-[#1F241F] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Database className="mt-0.5 h-5 w-5 shrink-0 text-[#2D5A27]" />
          <div>
            <p className="font-medium text-[#2D5A27]">
              Supabase database not connected yet
            </p>
            <p className="text-xs text-[#4A524A]">
              Add your Supabase credentials in <code className="font-mono">.env.local</code> and run{" "}
              <code className="font-mono">supabase/schema.sql</code> to load live products and
              editable prices.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
