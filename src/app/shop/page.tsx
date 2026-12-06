import type { Metadata } from "next";
import { getActiveProducts, getStoreSettings } from "@/lib/supabase/queries";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { ShopCatalogClient } from "@/components/storefront/ShopCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop Natural Soaps & Herbal Teas",
  description:
    "Browse handmade natural soaps and pure caffeine-free Butterfly Pea herbal tea from Riya Naturals. 100% natural, pure ingredients, chemical-free.",
  openGraph: {
    title: "Shop Natural Soaps & Herbal Teas | Riya Naturals",
    description:
      "Browse handmade natural soaps and pure caffeine-free Butterfly Pea herbal tea from Riya Naturals.",
  },
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const [{ products, isConfigured, error }, { settings }] = await Promise.all([
    getActiveProducts(),
    getStoreSettings(),
  ]);

  return (
    <StorefrontShell
      settings={settings}
      cartDrawer={<CartDrawer currencySymbol={settings.currency_symbol} />}
    >
      <section className="border-b border-[#E2DACD] bg-[#FDFBF7]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2D5A27]">
            Riya Naturals Collection
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1F241F] sm:text-5xl">
            Pure Botanical Care
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5A625A] sm:text-base">
            Filter by collection or search by ingredient to find handmade natural soaps and
            caffeine-free herbal infusions crafted for everyday wellness.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <ShopCatalogClient
          products={products}
          currencySymbol={settings.currency_symbol}
          initialCategory={resolvedSearchParams.category}
          isConfigured={isConfigured}
          loadError={error}
        />
      </section>
    </StorefrontShell>
  );
}
