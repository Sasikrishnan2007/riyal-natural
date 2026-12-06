import type { Metadata } from "next";
import { getStoreSettings } from "@/lib/supabase/queries";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { CheckoutClient } from "@/components/cart/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Verify your cart and place your Riya Naturals order directly via WhatsApp or phone call.",
};

export default async function CheckoutPage() {
  const { settings, isConfigured } = await getStoreSettings();

  return (
    <StorefrontShell
      settings={settings}
      cartDrawer={<CartDrawer currencySymbol={settings.currency_symbol} />}
    >
      <CheckoutClient initialSettings={settings} isSupabaseConfigured={isConfigured} />
    </StorefrontShell>
  );
}
