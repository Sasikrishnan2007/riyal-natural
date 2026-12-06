"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatPrice, getSafeImageUrl } from "@/lib/utils";

export function CartDrawer({ currencySymbol = "₹" }: { currencySymbol?: string }) {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    totalQuantity,
    subtotal,
    updateQuantity,
    removeItem,
  } = useCart();

  if (!isDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1F241F]/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <div className="fixed inset-0" onClick={closeDrawer} aria-hidden="true" />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF9F6] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2DACD] bg-[#FDFBF7] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#2D5A27]" />
            <h2 className="font-serif text-xl font-semibold text-[#1F241F]">
              Your Cart ({totalQuantity})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart drawer"
            className="rounded-full p-1.5 text-[#5A625A] transition-colors hover:bg-[#EFEAE1] hover:text-[#1F241F]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EFEAE1] text-[#2D5A27]">
                <ShoppingBag className="h-7 w-7" />
              </span>
              <h3 className="mt-4 font-serif text-xl font-semibold text-[#1F241F]">
                Your cart is empty
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-[#5A625A]">
                Explore our handmade natural soaps and caffeine-free herbal teas.
              </p>
              <Link
                href="/shop"
                onClick={closeDrawer}
                className="mt-6 rounded-full bg-[#2D5A27] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#21441C]"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.variantId}
                  className="flex gap-3.5 rounded-2xl border border-[#E2DACD] bg-[#FDFBF7] p-3.5"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#EFEAE1]">
                    <Image
                      src={getSafeImageUrl(item.imageUrl, item.slug)}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeDrawer}
                          className="font-serif text-sm font-semibold text-[#1F241F] hover:text-[#2D5A27]"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-[#5A625A]">{item.packSize}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.variantId)}
                        aria-label={`Remove ${item.name} (${item.packSize})`}
                        className="rounded-full p-1 text-[#5A625A] hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#D6CCC0] bg-[#FAF9F6] px-1.5 py-0.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-[#EFEAE1]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-[#EFEAE1]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-[#2D5A27]">
                        {formatPrice(item.price * item.quantity, currencySymbol)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[#E2DACD] bg-[#FDFBF7] p-5">
            <div className="flex items-center justify-between text-sm text-[#5A625A]">
              <span>Subtotal ({totalQuantity} items)</span>
              <span className="font-serif text-xl font-semibold text-[#1F241F]">
                {formatPrice(subtotal, currencySymbol)}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#5A625A]">
              Prices &amp; stock are verified live at checkout.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="rounded-full border border-[#D6CCC0] bg-[#FAF9F6] px-4 py-2.5 text-center text-sm font-medium text-[#1F241F] transition-colors hover:border-[#2D5A27]"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="rounded-full bg-[#2D5A27] px-4 py-2.5 text-center text-sm font-medium text-white transition-colors hover:bg-[#21441C]"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
