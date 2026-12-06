"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import type { StoreSettings } from "@/lib/types";
import { storeSettingsSchema } from "@/lib/validators";
import { saveStoreSettingsAction } from "@/app/admin/actions";
import { useToast } from "@/components/ui/Toast";

export function SettingsForm({ initialSettings }: { initialSettings: StoreSettings }) {
  const { showToast } = useToast();

  const [whatsappNumber, setWhatsappNumber] = useState(initialSettings.whatsapp_number ?? "");
  const [callNumber, setCallNumber] = useState(initialSettings.call_number ?? "");
  const [currencySymbol, setCurrencySymbol] = useState(initialSettings.currency_symbol || "₹");
  const [storeAddress, setStoreAddress] = useState(initialSettings.store_address ?? "");
  const [email, setEmail] = useState(initialSettings.email ?? "");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const values = {
      whatsapp_number: whatsappNumber,
      call_number: callNumber,
      currency_symbol: currencySymbol,
      store_address: storeAddress,
      email,
    };

    const parsed = storeSettingsSchema.safeParse(values);
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message ?? "Check settings fields.", "error");
      return;
    }

    setSaving(true);
    try {
      const res = await saveStoreSettingsAction(parsed.data);
      if (!res.ok) {
        showToast(res.error ?? "Failed to update settings.", "error");
        return;
      }
      showToast("Store settings updated across the storefront.", "success");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-5 rounded-3xl border border-[#E2DACD] bg-[#FDFBF7] p-6 shadow-xs sm:p-8"
    >
      <div>
        <h2 className="font-serif text-2xl font-semibold text-[#1F241F]">Store &amp; Order Settings</h2>
        <p className="mt-1 text-sm text-[#5A625A]">
          Configure your real WhatsApp number (with country code, e.g. <code className="font-mono">919876543210</code>), call number, and contact info.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="whatsapp_number" className="block text-sm font-medium text-[#1F241F]">
            WhatsApp Number (with country code)
          </label>
          <input
            id="whatsapp_number"
            type="text"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="919876543210"
            className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1F241F]"
          />
          <p className="mt-1 text-xs text-[#5A625A]">Digits only recommended (e.g. 91 followed by 10-digit mobile).</p>
        </div>

        <div>
          <label htmlFor="call_number" className="block text-sm font-medium text-[#1F241F]">
            Call to Order Phone Number
          </label>
          <input
            id="call_number"
            type="text"
            value={callNumber}
            onChange={(e) => setCallNumber(e.target.value)}
            placeholder="+91 98765 43210"
            className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1F241F]"
          />
        </div>

        <div>
          <label htmlFor="currency_symbol" className="block text-sm font-medium text-[#1F241F]">
            Currency Symbol
          </label>
          <input
            id="currency_symbol"
            type="text"
            maxLength={5}
            required
            value={currencySymbol}
            onChange={(e) => setCurrencySymbol(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1F241F]"
          />
        </div>

        <div>
          <label htmlFor="store_email" className="block text-sm font-medium text-[#1F241F]">
            Contact Email
          </label>
          <input
            id="store_email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="care@riyanaturals.com"
            className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1F241F]"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="store_address" className="block text-sm font-medium text-[#1F241F]">
            Store Address
          </label>
          <textarea
            id="store_address"
            rows={2}
            value={storeAddress}
            onChange={(e) => setStoreAddress(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1F241F]"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-full bg-[#2D5A27] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#21441C] disabled:bg-[#D6CCC0]"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        <span>{saving ? "Saving..." : "Save Store Settings"}</span>
      </button>
    </form>
  );
}
