"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatPrice, getSafeImageUrl } from "@/lib/utils";

export function CartPageClient({ currencySymbol = "₹" }: { currencySymbol?: string }) {
  const { items, isHydrated, totalQuantity, subtotal, updateQuantity, removeItem, clearCart } =
    useCart();

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-48 animate-pulse rounded-3xl border border-[#E2DACD] bg-[#FDFBF7]" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#E2DACD] bg-[#FDFBF7] p-10 shadow-xs">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EFEAE1] text-[#2D5A27]">
            <ShoppingBag className="h-7 w-7" />
          </span>
          <h1 className="mt-5 font-serif text-3xl font-semibold text-[#1F241F]">
            Your Cart is Empty
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5A625A]">
            Add our handmade Goat Milk Soap, Rose Soap, or Butterfly Pea Flower Herbal Tea to
            get started.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#2D5A27] px-7 py-3 text-sm font-medium text-white transition-colors hover:bg-[#21441C]"
          >
            <span>Explore Products</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A625A] hover:text-[#2D5A27]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Continue Shopping</span>
          </Link>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1F241F] sm:text-4xl">
            Shopping Cart ({totalQuantity})
          </h1>
        </div>

        <button
          type="button"
          onClick={clearCart}
          className="rounded-full border border-[#D6CCC0] bg-[#FDFBF7] px-4 py-2 text-xs font-medium text-[#5A625A] transition-colors hover:border-red-300 hover:text-red-700"
        >
          Clear Cart
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Cart Lines */}
        <div className="space-y-4 lg:col-span-8">
          {items.map((item) => (
            <div
              key={item.variantId}
              className="flex flex-col gap-4 rounded-3xl border border-[#E2DACD] bg-[#FDFBF7] p-4 shadow-2xs sm:flex-row sm:items-center sm:p-5"
            >
              <Link
                href={`/products/${item.slug}`}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#EFEAE1]"
              >
                <Image
                  src={getSafeImageUrl(item.imageUrl, item.slug)}
                  alt={item.name}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </Link>

              <div className="flex-1">
                <span className="text-xs font-medium text-[#2D5A27]">{item.category}</span>
                <Link
                  href={`/products/${item.slug}`}
                  className="block font-serif text-lg font-semibold text-[#1F241F] hover:text-[#2D5A27]"
                >
                  {item.name}
                </Link>
                <p className="mt-0.5 text-sm text-[#5A625A]">
                  Pack Size: <span className="font-medium text-[#1F241F]">{item.packSize}</span>{" "}
                  &bull; {formatPrice(item.price, currencySymbol)} each
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex items-center rounded-full border border-[#D6CCC0] bg-[#FAF9F6] px-2 py-1">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                    aria-label={`Decrease quantity of ${item.name}`}
                    className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#EFEAE1]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                    aria-label={`Increase quantity of ${item.name}`}
                    className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#EFEAE1]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="w-24 text-right font-serif text-lg font-semibold text-[#2D5A27]">
                  {formatPrice(item.price * item.quantity, currencySymbol)}
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.variantId)}
                  aria-label={`Remove ${item.name} (${item.packSize})`}
                  className="rounded-full p-2 text-[#5A625A] transition-colors hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-3xl border border-[#E2DACD] bg-[#FDFBF7] p-6 shadow-xs">
            <h2 className="font-serif text-2xl font-semibold text-[#1F241F]">Order Summary</h2>
            <dl className="mt-5 space-y-3 border-b border-[#EFEAE1] pb-5 text-sm">
              <div className="flex justify-between text-[#5A625A]">
                <dt>Total Items</dt>
                <dd className="font-medium text-[#1F241F]">{totalQuantity}</dd>
              </div>
              <div className="flex justify-between text-[#5A625A]">
                <dt>Subtotal</dt>
                <dd className="font-medium text-[#1F241F]">
                  {formatPrice(subtotal, currencySymbol)}
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-base font-medium text-[#1F241F]">Grand Total</span>
              <span className="font-serif text-2xl font-semibold text-[#2D5A27]">
                {formatPrice(subtotal, currencySymbol)}
              </span>
            </div>
            <p className="mt-2 text-xs text-[#5A625A]">
              Live prices and stock are verified against our store database at checkout.
            </p>
            <Link
              href="/checkout"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2D5A27] px-6 py-3.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#21441C]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
