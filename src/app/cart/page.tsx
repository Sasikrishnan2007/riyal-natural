import type { Metadata } from "next";
import { getStoreSettings } from "@/lib/supabase/queries";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { CartPageClient } from "@/components/cart/CartPageClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description: "Review your Riya Naturals natural soaps and herbal teas before checkout.",
};

export default async function CartPage() {
  const { settings } = await getStoreSettings();

  return (
    <StorefrontShell
      settings={settings}
      cartDrawer={<CartDrawer currencySymbol={settings.currency_symbol} />}
    >
      <CartPageClient currencySymbol={settings.currency_symbol} />
    </StorefrontShell>
  );
}
