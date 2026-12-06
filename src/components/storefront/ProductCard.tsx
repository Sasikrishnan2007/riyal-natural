"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, ArrowRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatPrice, getDefaultVariant, getSafeImageUrl, isProductAvailable } from "@/lib/utils";
import { useCart } from "@/lib/cart-context";
import { useToast } from "@/components/ui/Toast";
import { Badge } from "@/components/ui/Badge";

export function ProductCard({
  product,
  currencySymbol = "₹",
}: {
  product: Product;
  currencySymbol?: string;
}) {
  const { addItem, openDrawer } = useCart();
  const { showToast } = useToast();

  const defaultVariant = getDefaultVariant(product);
  const available = isProductAvailable(product, defaultVariant);
  const imageSrc = getSafeImageUrl(product.image_url, product.slug);
  const isTea = product.category.toLowerCase().includes("tea");
  const hasMultipleVariants = product.variants.length > 1;

  const handleAddToCart = () => {
    if (!available || !defaultVariant) return;
    addItem(
      {
        productId: product.id,
        variantId: defaultVariant.id,
        slug: product.slug,
        name: product.name,
        category: product.category,
        packSize: defaultVariant.pack_size,
        price: defaultVariant.price,
        imageUrl: imageSrc,
        inStock: true,
      },
      1
    );
    showToast(`${product.name} (${defaultVariant.pack_size}) added to cart.`, "success");
    openDrawer();
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-[#E2DACD] bg-[#FDFBF7] shadow-[0_14px_36px_-14px_rgba(31,36,31,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-[#2D5A27]/30 hover:shadow-[0_20px_44px_-16px_rgba(45,90,39,0.14)]">
      {/* Image */}
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-square w-full overflow-hidden bg-[#EFEAE1]"
      >
        <Image
          src={imageSrc}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
          <Badge tone={isTea ? "pea" : "rose"}>{product.category}</Badge>
        </div>
        <div className="absolute right-3.5 top-3.5">
          <Badge tone={available ? "botanical" : "danger"}>
            {available ? "In Stock" : "Out of Stock"}
          </Badge>
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <Link href={`/products/${product.slug}`} className="group/title">
            <h3 className="font-serif text-xl font-semibold leading-snug text-[#1F241F] transition-colors group-hover/title:text-[#2D5A27]">
              {product.name}
            </h3>
          </Link>
        </div>

        {product.tagline && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#5A625A]">
            {product.tagline}
          </p>
        )}

        {/* Pack size & Price */}
        <div className="mt-4 flex items-baseline justify-between border-t border-[#EFEAE1] pt-4">
          <div>
            <span className="text-xs font-medium uppercase tracking-wider text-[#5A625A]">
              {hasMultipleVariants ? "Pack Sizes" : "Pack Size"}
            </span>
            <p className="mt-0.5 text-sm font-medium text-[#1F241F]">
              {defaultVariant
                ? hasMultipleVariants
                  ? product.variants.map((v) => v.pack_size).join(" / ")
                  : defaultVariant.pack_size
                : "Standard"}
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-[#5A625A]">
              {hasMultipleVariants ? "Starting at" : "Price"}
            </span>
            <p className="font-serif text-xl font-semibold text-[#2D5A27]">
              {defaultVariant ? formatPrice(defaultVariant.price, currencySymbol) : "—"}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={!available || !defaultVariant}
            onClick={handleAddToCart}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#2D5A27] px-4 py-2.5 text-xs font-medium text-white transition-all hover:bg-[#21441C] disabled:cursor-not-allowed disabled:bg-[#D6CCC0] disabled:text-[#5A625A] sm:text-sm"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>{available ? "Add to Cart" : "Sold Out"}</span>
          </button>

          <Link
            href={`/products/${product.slug}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D6CCC0] bg-[#FAF9F6] px-4 py-2.5 text-xs font-medium text-[#1F241F] transition-colors hover:border-[#2D5A27] hover:text-[#2D5A27] sm:text-sm"
          >
            <span>View Details</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
