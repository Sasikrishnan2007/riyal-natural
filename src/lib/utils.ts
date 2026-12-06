import { Product, ProductVariant } from "./types";

export function formatPrice(amount: number, currencySymbol = "₹"): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: safeAmount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(safeAmount);
  return `${currencySymbol}${formatted}`;
}

export function sanitizePhoneDigits(value: string): string {
  return value.replace(/\D/g, "");
}

export function isProductAvailable(product: Product, variant?: ProductVariant): boolean {
  if (!product.is_active || !product.in_stock) return false;
  if (variant) return variant.in_stock;
  return product.variants.some((v) => v.in_stock);
}

export function getDefaultVariant(product: Product): ProductVariant | undefined {
  if (!product.variants || product.variants.length === 0) return undefined;
  const sorted = [...product.variants].sort((a, b) => a.sort_order - b.sort_order || a.price - b.price);
  return sorted.find((v) => v.in_stock) ?? sorted[0];
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function getSafeImageUrl(url: string | null | undefined, slug?: string): string {
  if (url && (url.startsWith("/") || url.startsWith("https://") || url.startsWith("http://"))) {
    return url;
  }
  if (slug?.includes("goat")) return "/images/goat-milk-soap.jpg";
  if (slug?.includes("rose")) return "/images/rose-soap.jpg";
  if (slug?.includes("butterfly") || slug?.includes("tea")) return "/images/butterfly-pea-tea.jpg";
  return "/images/hero-botanical.jpg";
}

export function buildWhatsAppOrderMessage(params: {
  items: Array<{ name: string; packSize: string; quantity: number; price: number }>;
  total: number;
  currencySymbol: string;
  customer: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    pincode: string;
    notes?: string;
  };
}): string {
  const { items, total, currencySymbol, customer } = params;
  const lines: string[] = [
    "Hello Riya Naturals! I would like to place an order.",
    "",
    ...items.map(
      (item) =>
        `Product: ${item.name} (${item.packSize}) / Quantity: ${item.quantity} / Price: ${formatPrice(
          item.price * item.quantity,
          currencySymbol
        )}`
    ),
    "",
    `Total Amount: ${formatPrice(total, currencySymbol)}`,
    "",
    `Customer Details: ${customer.fullName} / ${customer.phone} / ${customer.address}, ${customer.city} - ${customer.pincode}${
      customer.notes?.trim() ? ` / Notes: ${customer.notes.trim()}` : ""
    }`,
  ];
  return lines.join("\n");
}
