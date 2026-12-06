import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getActiveProducts, getProductBySlug, getStoreSettings } from "@/lib/supabase/queries";
import { getSafeImageUrl } from "@/lib/utils";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { ProductDetailClient } from "@/components/storefront/ProductDetailClient";
import { ProductCard } from "@/components/storefront/ProductCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found",
    };
  }

  return {
    title: product.name,
    description: product.tagline || product.description.slice(0, 155),
    openGraph: {
      title: `${product.name} | Riya Naturals`,
      description: product.tagline || product.description.slice(0, 155),
      images: [getSafeImageUrl(product.image_url, product.slug)],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ product }, { settings }, { products: allProducts }] = await Promise.all([
    getProductBySlug(slug),
    getStoreSettings(),
    getActiveProducts(),
  ]);

  if (!product) {
    notFound();
  }

  const related = allProducts.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <StorefrontShell
      settings={settings}
      cartDrawer={<CartDrawer currencySymbol={settings.currency_symbol} />}
    >
      <ProductDetailClient product={product} settings={settings} />

      {related.length > 0 && (
        <section className="border-t border-[#E2DACD] bg-[#FDFBF7] py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-2xl font-semibold text-[#1F241F] sm:text-3xl">
              You May Also Like
            </h2>
            <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  currencySymbol={settings.currency_symbol}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </StorefrontShell>
  );
}
