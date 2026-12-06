"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Check,
  Leaf,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import type { Product, StoreSettings } from "@/lib/types";
import {
  formatPrice,
  getDefaultVariant,
  getSafeImageUrl,
  isProductAvailable,
  sanitizePhoneDigits,
} from "@/lib/utils";
import { useCart } from "@/lib/cart-context";
import { useToast } from "@/components/ui/Toast";
import { Badge } from "@/components/ui/Badge";

export function ProductDetailClient({
  product,
  settings,
}: {
  product: Product;
  settings: StoreSettings;
}) {
  const { addItem, openDrawer } = useCart();
  const { showToast } = useToast();

  const sortedVariants = [...product.variants].sort(
    (a, b) => a.sort_order - b.sort_order || a.price - b.price
  );
  const initialVariant = getDefaultVariant(product) ?? sortedVariants[0];

  const [selectedVariantId, setSelectedVariantId] = useState<string>(initialVariant?.id ?? "");
  const [quantity, setQuantity] = useState(1);

  const galleryImages = Array.from(
    new Set(
      [product.image_url, ...(product.gallery ?? [])]
        .filter((u): u is string => Boolean(u))
        .map((u) => getSafeImageUrl(u, product.slug))
    )
  );
  if (galleryImages.length === 0) {
    galleryImages.push(getSafeImageUrl(null, product.slug));
  }
  const [activeImage, setActiveImage] = useState(galleryImages[0]);

  const selectedVariant =
    sortedVariants.find((v) => v.id === selectedVariantId) ?? sortedVariants[0];
  const available = isProductAvailable(product, selectedVariant);
  const isTea = product.category.toLowerCase().includes("tea");
  const whatsappDigits = sanitizePhoneDigits(settings.whatsapp_number);

  const handleAddToCart = () => {
    if (!available || !selectedVariant) return;
    addItem(
      {
        productId: product.id,
        variantId: selectedVariant.id,
        slug: product.slug,
        name: product.name,
        category: product.category,
        packSize: selectedVariant.pack_size,
        price: selectedVariant.price,
        imageUrl: activeImage,
        inStock: true,
      },
      quantity
    );
    showToast(
      `Added ${quantity} × ${product.name} (${selectedVariant.pack_size}) to cart.`,
      "success"
    );
    openDrawer();
  };

  const handleWhatsAppDirect = () => {
    if (!whatsappDigits) {
      showToast(
        "WhatsApp ordering number has not been configured yet in Store Settings.",
        "info"
      );
      return;
    }
    if (!selectedVariant) return;
    const lineTotal = selectedVariant.price * quantity;
    const message = [
      "Hello Riya Naturals! I would like to place an order.",
      "",
      `Product: ${product.name} (${selectedVariant.pack_size}) / Quantity: ${quantity} / Price: ${formatPrice(
        lineTotal,
        settings.currency_symbol
      )}`,
      "",
      `Total Amount: ${formatPrice(lineTotal, settings.currency_symbol)}`,
    ].join("\n");
    window.open(
      `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <Link
        href="/shop"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#5A625A] transition-colors hover:text-[#2D5A27]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Shop</span>
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Image Gallery */}
        <div className="space-y-4 lg:col-span-6">
          <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-[#E2DACD] bg-[#EFEAE1] shadow-sm">
            <Image
              src={activeImage}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          {galleryImages.length > 1 && (
            <div className="flex flex-wrap gap-3">
              {galleryImages.map((imgUrl, index) => (
                <button
                  key={imgUrl}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  aria-label={`View image ${index + 1} of ${product.name}`}
                  className={`relative h-20 w-20 overflow-hidden rounded-2xl border-2 transition-all ${
                    activeImage === imgUrl
                      ? "border-[#2D5A27] ring-2 ring-[#2D5A27]/20"
                      : "border-[#E2DACD] opacity-75 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={imgUrl}
                    alt={`${product.name} thumbnail ${index + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={isTea ? "pea" : "rose"}>{product.category}</Badge>
            <Badge tone={available ? "botanical" : "danger"}>
              {available ? "In Stock" : "Out of Stock"}
            </Badge>
            {product.badges.map((badge) => (
              <Badge key={badge} tone="beige">
                {badge}
              </Badge>
            ))}
          </div>

          <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight text-[#1F241F] sm:text-4xl">
            {product.name}
          </h1>

          {product.tagline && (
            <p className="mt-2 font-serif text-lg italic text-[#2D5A27]">{product.tagline}</p>
          )}

          {/* Price */}
          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-serif text-3xl font-semibold text-[#1F241F]">
              {selectedVariant
                ? formatPrice(selectedVariant.price, settings.currency_symbol)
                : "Unavailable"}
            </span>
            {selectedVariant && (
              <span className="text-sm text-[#5A625A]">per {selectedVariant.pack_size}</span>
            )}
          </div>

          <p className="mt-5 text-base leading-relaxed text-[#4A524A]">{product.description}</p>

          {/* Pack Size Selector */}
          {sortedVariants.length > 0 && (
            <div className="mt-7">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#5A625A]">
                Select Pack Size
              </span>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {sortedVariants.map((variant) => {
                  const selected = selectedVariant?.id === variant.id;
                  const variantInStock = product.in_stock && variant.in_stock;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`rounded-2xl border px-4 py-2.5 text-left transition-all ${
                        selected
                          ? "border-[#2D5A27] bg-[#E8F0E6]/70 text-[#1F241F] ring-2 ring-[#2D5A27]/15"
                          : "border-[#D6CCC0] bg-[#FDFBF7] text-[#4A524A] hover:border-[#2D5A27]/50"
                      }`}
                    >
                      <div className="text-sm font-semibold">{variant.pack_size}</div>
                      <div className="text-xs text-[#2D5A27]">
                        {formatPrice(variant.price, settings.currency_symbol)}
                        {!variantInStock ? " • Out of stock" : ""}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="inline-flex items-center justify-between rounded-full border border-[#D6CCC0] bg-[#FDFBF7] px-2 py-1.5 sm:w-36">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#1F241F] hover:bg-[#EFEAE1]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="text-sm font-semibold text-[#1F241F]">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                aria-label="Increase quantity"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#1F241F] hover:bg-[#EFEAE1]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!available || !selectedVariant}
              onClick={handleAddToCart}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#2D5A27] px-6 py-3.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#21441C] disabled:cursor-not-allowed disabled:bg-[#D6CCC0] disabled:text-[#5A625A]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>{available ? "Add to Cart" : "Currently Out of Stock"}</span>
            </button>

            <button
              type="button"
              disabled={!available || !selectedVariant}
              onClick={handleWhatsAppDirect}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#2D5A27] bg-[#FDFBF7] px-5 py-3.5 text-sm font-medium text-[#2D5A27] transition-all hover:bg-[#E8F0E6] disabled:cursor-not-allowed disabled:border-[#D6CCC0] disabled:text-[#5A625A]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp Order</span>
            </button>
          </div>

          {!whatsappDigits && (
            <p className="mt-2 text-xs text-[#5A625A]">
              Note: WhatsApp number can be configured by the store owner in Admin → Store Settings.
            </p>
          )}

          {/* Details Cards */}
          <div className="mt-9 space-y-5 border-t border-[#E2DACD] pt-7">
            {/* Ingredients */}
            {product.ingredients.length > 0 && (
              <section className="rounded-2xl border border-[#E2DACD] bg-[#FDFBF7] p-5">
                <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-[#1F241F]">
                  <Leaf className="h-4 w-4 text-[#2D5A27]" />
                  <span>Pure Ingredients</span>
                </h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {product.ingredients.map((ingredient) => (
                    <li
                      key={ingredient}
                      className="rounded-full bg-[#EFEAE1] px-3 py-1 text-xs font-medium text-[#1F241F]"
                    >
                      {ingredient}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Benefits */}
            {product.benefits.length > 0 && (
              <section className="rounded-2xl border border-[#E2DACD] bg-[#FDFBF7] p-5">
                <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-[#1F241F]">
                  <Sparkles className="h-4 w-4 text-[#2D5A27]" />
                  <span>Key Benefits</span>
                </h2>
                <ul className="mt-3 space-y-2">
                  {product.benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2.5 text-sm text-[#4A524A]">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2D5A27]" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Usage Instructions */}
            {product.usage_instructions && (
              <section className="rounded-2xl border border-[#E2DACD] bg-[#FDFBF7] p-5">
                <h2 className="font-serif text-lg font-semibold text-[#1F241F]">
                  How to Use
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4A524A]">
                  {product.usage_instructions}
                </p>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
