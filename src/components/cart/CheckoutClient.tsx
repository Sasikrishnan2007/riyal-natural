"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Phone,
  RefreshCw,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useCart } from "@/lib/cart-context";
import {
  buildWhatsAppOrderMessage,
  formatPrice,
  getSafeImageUrl,
  sanitizePhoneDigits,
} from "@/lib/utils";
import { checkoutFormSchema, type CheckoutFormValues } from "@/lib/validators";
import type { CheckoutValidationResponse, StoreSettings } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";

type FieldErrors = Partial<Record<keyof CheckoutFormValues, string>>;

export function CheckoutClient({
  initialSettings,
  isSupabaseConfigured,
}: {
  initialSettings: StoreSettings;
  isSupabaseConfigured: boolean;
}) {
  const { items, isHydrated, replaceItems, removeItem, totalQuantity, subtotal } = useCart();
  const { showToast } = useToast();

  const [form, setForm] = useState<CheckoutFormValues>({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
    notes: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});

  const [validating, setValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<CheckoutValidationResponse | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submittingWhatsApp, setSubmittingWhatsApp] = useState(false);

  const currencySymbol = validationResult?.currencySymbol ?? initialSettings.currency_symbol ?? "₹";
  const whatsappNumber = validationResult?.whatsappNumber ?? initialSettings.whatsapp_number ?? "";
  const callNumber = validationResult?.callNumber ?? initialSettings.call_number ?? "";
  const whatsappDigits = sanitizePhoneDigits(whatsappNumber);

  const runLiveValidation = useCallback(
    async (currentItems: typeof items): Promise<CheckoutValidationResponse | null> => {
      if (currentItems.length === 0) {
        setValidationResult(null);
        return null;
      }
      if (!isSupabaseConfigured) {
        return null;
      }

      setValidating(true);
      setValidationError(null);
      try {
        const res = await fetch("/api/checkout/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: currentItems.map((item) => ({
              variantId: item.variantId,
              quantity: item.quantity,
              expectedPrice: item.price,
            })),
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          setValidationError(data.error ?? "Unable to validate cart against database.");
          return null;
        }

        const typed = data as CheckoutValidationResponse;
        setValidationResult(typed);

        // Sync fresh prices and stock back into local cart so stale data is never retained.
        const updatedCart = currentItems.map((cartItem) => {
          const match = typed.items.find((v) => v.variantId === cartItem.variantId);
          if (!match) return cartItem;
          return {
            ...cartItem,
            name: match.name || cartItem.name,
            packSize: match.packSize || cartItem.packSize,
            price: match.valid ? match.currentPrice : cartItem.price,
            inStock: match.inStock,
            imageUrl: match.imageUrl ?? cartItem.imageUrl,
          };
        });

        const changed = updatedCart.some(
          (u, idx) =>
            u.price !== currentItems[idx].price ||
            u.inStock !== currentItems[idx].inStock ||
            u.name !== currentItems[idx].name
        );

        if (changed) {
          replaceItems(updatedCart);
        }

        if (typed.hasPriceChanges) {
          showToast("Prices were updated to reflect the latest store catalog.", "info");
        }
        return typed;
      } catch {
        setValidationError("Network error while verifying cart items. Please try again.");
        return null;
      } finally {
        setValidating(false);
      }
    },
    [isSupabaseConfigured, replaceItems, showToast]
  );

  useEffect(() => {
    if (!isHydrated || items.length === 0) return;
    void runLiveValidation(items);
    // Run on initial hydration or when item count changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHydrated, items.length]);

  const handleFieldChange = (field: keyof CheckoutFormValues, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleRemoveUnavailable = () => {
    if (!validationResult) return;
    const unavailableIds = new Set(
      validationResult.items.filter((i) => !i.valid).map((i) => i.variantId)
    );
    for (const id of unavailableIds) {
      removeItem(id);
    }
    showToast("Removed unavailable items from your cart.", "info");
  };

  const handleWhatsAppCheckout = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = checkoutFormSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof CheckoutFormValues;
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      showToast("Please fix the highlighted delivery details.", "error");
      return;
    }

    if (!isSupabaseConfigured) {
      showToast("Connect Supabase first so prices and stock can be verified.", "error");
      return;
    }

    setSubmittingWhatsApp(true);
    try {
      const fresh = await runLiveValidation(items);
      if (!fresh || !fresh.valid || fresh.hasUnavailableItems) {
        showToast(
          "Some items in your cart are out of stock or unavailable. Please review your order summary.",
          "error"
        );
        return;
      }

      const digits = sanitizePhoneDigits(fresh.whatsappNumber);
      if (!digits) {
        showToast(
          "WhatsApp ordering number is not configured yet. Please set it in Admin → Store Settings.",
          "error"
        );
        return;
      }

      const orderItems = fresh.items
        .filter((i) => i.valid)
        .map((i) => ({
          name: i.name,
          packSize: i.packSize,
          quantity: i.requestedQty,
          price: i.currentPrice,
        }));

      const message = buildWhatsAppOrderMessage({
        items: orderItems,
        total: fresh.subtotal,
        currencySymbol: fresh.currencySymbol,
        customer: parsed.data,
      });

      const url = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
      window.open(url, "_blank", "noopener,noreferrer");
      showToast("Opening WhatsApp with your verified order details!", "success");
    } finally {
      setSubmittingWhatsApp(false);
    }
  };

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-3xl border border-[#E2DACD] bg-[#FDFBF7]" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#E2DACD] bg-[#FDFBF7] p-10">
          <ShoppingBag className="mx-auto h-10 w-10 text-[#2D5A27]" />
          <h1 className="mt-4 font-serif text-3xl font-semibold text-[#1F241F]">
            No Items to Check Out
          </h1>
          <p className="mt-2 text-sm text-[#5A625A]">
            Your cart is currently empty. Add products from our shop before placing an order.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex rounded-full bg-[#2D5A27] px-6 py-3 text-sm font-medium text-white hover:bg-[#21441C]"
          >
            Browse Shop
          </Link>
        </div>
      </div>
    );
  }

  const hasUnavailable = Boolean(validationResult?.hasUnavailableItems);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/cart"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A625A] hover:text-[#2D5A27]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Cart</span>
      </Link>

      <h1 className="mt-3 font-serif text-3xl font-semibold text-[#1F241F] sm:text-4xl">
        Checkout &amp; Order Confirmation
      </h1>
      <p className="mt-2 text-sm text-[#5A625A]">
        Complete your delivery details below to send your verified order via WhatsApp or place it
        by phone call.
      </p>

      {/* Configuration / Validation Banners */}
      {!isSupabaseConfigured && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            Supabase is not configured yet, so live database verification is unavailable. Add your
            Supabase keys to <code className="font-mono">.env.local</code>.
          </p>
        </div>
      )}

      {validationError && (
        <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <span>{validationError}</span>
          <button
            type="button"
            onClick={() => void runLiveValidation(items)}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-red-800 shadow-2xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {hasUnavailable && (
        <div className="mt-6 flex flex-col justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div>
              <p className="font-semibold">Some items in your cart are no longer available</p>
              <p className="text-xs text-red-800">
                Please remove out-of-stock or inactive items before completing your order.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRemoveUnavailable}
            className="inline-flex items-center gap-1.5 self-start rounded-full bg-red-700 px-4 py-2 text-xs font-medium text-white hover:bg-red-800 sm:self-center"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Remove Unavailable Items</span>
          </button>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Customer Details Form */}
        <form
          onSubmit={handleWhatsAppCheckout}
          noValidate
          className="space-y-5 rounded-3xl border border-[#E2DACD] bg-[#FDFBF7] p-6 shadow-xs sm:p-8 lg:col-span-7"
        >
          <h2 className="font-serif text-2xl font-semibold text-[#1F241F]">Delivery Details</h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="fullName" className="block text-sm font-medium text-[#1F241F]">
                Full Name <span className="text-red-600">*</span>
              </label>
              <input
                id="fullName"
                type="text"
                autoComplete="name"
                value={form.fullName}
                onChange={(e) => handleFieldChange("fullName", e.target.value)}
                placeholder="e.g. Priya Sharma"
                className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1F241F] focus:border-[#2D5A27] focus:outline-none focus:ring-2 focus:ring-[#2D5A27]/15"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="phone" className="block text-sm font-medium text-[#1F241F]">
                10-Digit Mobile Number <span className="text-red-600">*</span>
              </label>
              <input
                id="phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                autoComplete="tel-national"
                value={form.phone}
                onChange={(e) => handleFieldChange("phone", e.target.value.replace(/\D/g, ""))}
                placeholder="e.g. 9876543210"
                className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1F241F] focus:border-[#2D5A27] focus:outline-none focus:ring-2 focus:ring-[#2D5A27]/15"
              />
              {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="address" className="block text-sm font-medium text-[#1F241F]">
                Complete Delivery Address <span className="text-red-600">*</span>
              </label>
              <textarea
                id="address"
                rows={3}
                autoComplete="street-address"
                value={form.address}
                onChange={(e) => handleFieldChange("address", e.target.value)}
                placeholder="House/Flat No., Street, Area, Landmark"
                className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1F241F] focus:border-[#2D5A27] focus:outline-none focus:ring-2 focus:ring-[#2D5A27]/15"
              />
              {errors.address && <p className="mt-1 text-xs text-red-600">{errors.address}</p>}
            </div>

            <div>
              <label htmlFor="city" className="block text-sm font-medium text-[#1F241F]">
                City <span className="text-red-600">*</span>
              </label>
              <input
                id="city"
                type="text"
                autoComplete="address-level2"
                value={form.city}
                onChange={(e) => handleFieldChange("city", e.target.value)}
                placeholder="e.g. Chennai"
                className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1F241F] focus:border-[#2D5A27] focus:outline-none focus:ring-2 focus:ring-[#2D5A27]/15"
              />
              {errors.city && <p className="mt-1 text-xs text-red-600">{errors.city}</p>}
            </div>

            <div>
              <label htmlFor="pincode" className="block text-sm font-medium text-[#1F241F]">
                Pincode (6 digits) <span className="text-red-600">*</span>
              </label>
              <input
                id="pincode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                autoComplete="postal-code"
                value={form.pincode}
                onChange={(e) => handleFieldChange("pincode", e.target.value.replace(/\D/g, ""))}
                placeholder="e.g. 600001"
                className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1F241F] focus:border-[#2D5A27] focus:outline-none focus:ring-2 focus:ring-[#2D5A27]/15"
              />
              {errors.pincode && <p className="mt-1 text-xs text-red-600">{errors.pincode}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="notes" className="block text-sm font-medium text-[#1F241F]">
                Order Notes (Optional)
              </label>
              <textarea
                id="notes"
                rows={2}
                value={form.notes}
                onChange={(e) => handleFieldChange("notes", e.target.value)}
                placeholder="Gift note, preferred delivery time, etc."
                className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1F241F] focus:border-[#2D5A27] focus:outline-none focus:ring-2 focus:ring-[#2D5A27]/15"
              />
              {errors.notes && <p className="mt-1 text-xs text-red-600">{errors.notes}</p>}
            </div>
          </div>

          {/* Unconfigured Store Phone Warnings */}
          {(!whatsappDigits || !callNumber) && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900">
              {!whatsappDigits && (
                <p>
                  &bull; <strong>WhatsApp number not configured yet:</strong> Set it in{" "}
                  <span className="font-medium">Admin → Store Settings</span> before accepting live
                  WhatsApp orders.
                </p>
              )}
              {!callNumber && (
                <p className="mt-1">
                  &bull; <strong>Call number not configured yet:</strong> Set it in{" "}
                  <span className="font-medium">Admin → Store Settings</span> to enable Call to
                  Order.
                </p>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              type="submit"
              disabled={submittingWhatsApp || validating || hasUnavailable || !whatsappDigits}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#2D5A27] px-6 py-3.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#21441C] disabled:cursor-not-allowed disabled:bg-[#D6CCC0] disabled:text-[#5A625A]"
            >
              {submittingWhatsApp ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <MessageCircle className="h-4 w-4" />
              )}
              <span>Order via WhatsApp</span>
            </button>

            {callNumber ? (
              <a
                href={`tel:${callNumber}`}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#2D5A27] bg-[#FAF9F6] px-6 py-3.5 text-sm font-medium text-[#2D5A27] transition-colors hover:bg-[#E8F0E6]"
              >
                <Phone className="h-4 w-4" />
                <span>Call to Order</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                title="Call number not configured yet"
                className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-full border border-[#D6CCC0] bg-[#EFEAE1] px-6 py-3.5 text-sm font-medium text-[#5A625A]"
              >
                <Phone className="h-4 w-4" />
                <span>Call Number Not Set</span>
              </button>
            )}
          </div>
        </form>

        {/* Full Order Summary (always visible) */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-[#E2DACD] bg-[#FDFBF7] p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-[#1F241F]">Order Summary</h2>
              {validating ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-[#5A625A]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2D5A27]" />
                  Verifying...
                </span>
              ) : validationResult ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2D5A27]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Live DB verified
                </span>
              ) : null}
            </div>

            <ul className="mt-5 divide-y divide-[#EFEAE1]">
              {items.map((item) => {
                const verified = validationResult?.items.find(
                  (v) => v.variantId === item.variantId
                );
                const unavailable = verified ? !verified.valid : !item.inStock;
                const price = verified && verified.valid ? verified.currentPrice : item.price;

                return (
                  <li key={item.variantId} className="flex gap-3.5 py-3.5">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#EFEAE1]">
                      <Image
                        src={getSafeImageUrl(item.imageUrl, item.slug)}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-serif text-sm font-semibold text-[#1F241F]">{item.name}</p>
                      <p className="text-xs text-[#5A625A]">
                        {item.packSize} &times; {item.quantity}
                      </p>
                      {unavailable && (
                        <p className="mt-1 text-xs font-medium text-red-600">
                          {verified?.reason ?? "Out of stock"}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-[#1F241F]">
                        {formatPrice(price * item.quantity, currencySymbol)}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem(item.variantId)}
                        className="mt-1 text-xs text-[#5A625A] hover:text-red-600"
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-[#E2DACD] pt-4 text-sm">
              <div className="flex justify-between text-[#5A625A]">
                <dt>Items ({totalQuantity})</dt>
                <dd>{formatPrice(validationResult?.subtotal ?? subtotal, currencySymbol)}</dd>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#1F241F]">
                <dt>Total Amount</dt>
                <dd className="font-serif text-2xl text-[#2D5A27]">
                  {formatPrice(validationResult?.subtotal ?? subtotal, currencySymbol)}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
