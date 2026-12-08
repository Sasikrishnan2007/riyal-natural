"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Loader2,
  LogOut,
  Package,
  Plus,
  Settings,
  Trash2,
  XCircle,
} from "lucide-react";
import type { Product, StoreSettings } from "@/lib/types";
import { formatPrice, getSafeImageUrl } from "@/lib/utils";
import {
  adminSignOutAction,
  deleteProductAction,
  toggleProductStockAction,
} from "@/app/admin/actions";
import { ProductFormModal } from "./ProductFormModal";
import { SettingsForm } from "./SettingsForm";
import { useToast } from "@/components/ui/Toast";
import { Badge } from "@/components/ui/Badge";

export function AdminDashboardClient({
  products,
  settings,
  adminEmail,
}: {
  products: Product[];
  settings: StoreSettings;
  adminEmail: string;
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<"products" | "settings">("products");
  const [editingProduct, setEditingProduct] = useState<Product | null | undefined>(undefined);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const totalProducts = products.length;
  const availableCount = products.filter((p) => p.is_active && p.in_stock).length;
  const outOfStockCount = products.filter((p) => !p.in_stock).length;

  const handleToggleStock = async (product: Product) => {
    setTogglingId(product.id);
    try {
      const nextState = !product.in_stock;
      const res = await toggleProductStockAction(product.id, nextState);
      if (!res.ok) {
        showToast(res.error ?? "Failed to update stock status.", "error");
        return;
      }
      showToast(
        `${product.name} marked as ${nextState ? "In Stock" : "Out of Stock"}.`,
        "success"
      );
      router.refresh();
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeletingId(confirmDelete.id);
    try {
      const res = await deleteProductAction(confirmDelete.id);
      if (!res.ok) {
        showToast(res.error ?? "Failed to delete product.", "error");
        return;
      }
      showToast(`${confirmDelete.name} deleted.`, "success");
      setConfirmDelete(null);
      router.refresh();
    } finally {
      setDeletingId(null);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    await adminSignOutAction();
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E2DACD] bg-[#FDFBF7]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Image
              src="/images/riya-logo.png"
              alt="Riya Naturals"
              width={316}
              height={266}
              className="h-11 w-auto object-contain"
            />
            <div className="border-l border-[#E2DACD] pl-3">
              <h1 className="font-serif text-lg font-semibold text-[#1F241F]">
                Admin Dashboard
              </h1>
              <p className="text-xs text-[#5A625A]">Signed in as {adminEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D6CCC0] bg-[#FAF9F6] px-4 py-2 text-xs font-medium text-[#1F241F] hover:border-[#2D5A27]"
            >
              <span>View Storefront</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D6CCC0] bg-[#FDFBF7] px-4 py-2 text-xs font-medium text-[#1F241F] hover:border-red-300 hover:text-red-700"
            >
              {signingOut ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LogOut className="h-3.5 w-3.5" />
              )}
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Overview Cards */}
        <section aria-label="Inventory overview" className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl border border-[#E2DACD] bg-[#FDFBF7] p-5 shadow-2xs">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#5A625A]">
              <span>Total Products</span>
              <Package className="h-4 w-4 text-[#2D5A27]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#1F241F]">
              {totalProducts}
            </p>
          </div>

          <div className="rounded-3xl border border-[#2D5A27]/20 bg-[#E8F0E6]/60 p-5 shadow-2xs">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#2D5A27]">
              <span>Available</span>
              <CheckCircle2 className="h-4 w-4 text-[#2D5A27]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#2D5A27]">
              {availableCount}
            </p>
          </div>

          <div className="rounded-3xl border border-[#7C3454]/20 bg-[#FCE7F0]/55 p-5 shadow-2xs">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#7C3454]">
              <span>Out of Stock</span>
              <XCircle className="h-4 w-4 text-[#7C3454]" />
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#7C3454]">
              {outOfStockCount}
            </p>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DACD] pb-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("products")}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-colors ${
                activeTab === "products"
                  ? "bg-[#2D5A27] text-white"
                  : "border border-[#D6CCC0] bg-[#FDFBF7] text-[#1F241F]"
              }`}
            >
              <Package className="h-4 w-4" />
              <span>Products &amp; Inventory</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-colors ${
                activeTab === "settings"
                  ? "bg-[#2D5A27] text-white"
                  : "border border-[#D6CCC0] bg-[#FDFBF7] text-[#1F241F]"
              }`}
            >
              <Settings className="h-4 w-4" />
              <span>Store Settings</span>
            </button>
          </div>

          {activeTab === "products" && (
            <button
              type="button"
              onClick={() => setEditingProduct(null)}
              className="inline-flex items-center gap-2 rounded-full bg-[#2D5A27] px-5 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-[#21441C]"
            >
              <Plus className="h-4 w-4" />
              <span>Add Product</span>
            </button>
          )}
        </div>

        {/* Content */}
        {activeTab === "settings" ? (
          <SettingsForm initialSettings={settings} />
        ) : (
          <div className="space-y-4">
            {products.length === 0 ? (
              <div className="rounded-3xl border border-[#E2DACD] bg-[#FDFBF7] p-10 text-center">
                <p className="font-serif text-xl font-semibold text-[#1F241F]">
                  No products in your database yet
                </p>
                <p className="mt-1.5 text-sm text-[#5A625A]">
                  Run <code className="font-mono">supabase/schema.sql</code> to seed initial products
                  or click &ldquo;Add Product&rdquo;.
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="flex flex-col gap-4 rounded-3xl border border-[#E2DACD] bg-[#FDFBF7] p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="flex items-start gap-4">
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-[#E2DACD] bg-[#EFEAE1]">
                        <Image
                          src={getSafeImageUrl(product.image_url, product.slug)}
                          alt={product.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-serif text-lg font-semibold text-[#1F241F]">
                            {product.name}
                          </h3>
                          <Badge tone={product.category.includes("Tea") ? "pea" : "rose"}>
                            {product.category}
                          </Badge>
                          {!product.is_active && <Badge tone="neutral">Hidden</Badge>}
                        </div>
                        <p className="mt-0.5 text-xs text-[#5A625A]">/{product.slug}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {product.variants.map((v) => (
                            <span
                              key={v.id}
                              className="rounded-full bg-[#EFEAE1] px-2.5 py-0.5 text-xs font-medium text-[#1F241F]"
                            >
                              {v.pack_size}:{" "}
                              <strong className="text-[#2D5A27]">
                                {formatPrice(v.price, settings.currency_symbol)}
                              </strong>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
                      {/* Quick Stock Toggle */}
                      <button
                        type="button"
                        disabled={togglingId === product.id}
                        onClick={() => handleToggleStock(product)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${
                          product.in_stock
                            ? "border-[#2D5A27]/30 bg-[#E8F0E6] text-[#2D5A27] hover:bg-[#dce8d9]"
                            : "border-red-200 bg-red-50 text-red-800 hover:bg-red-100"
                        }`}
                      >
                        {togglingId === product.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : product.in_stock ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" />
                        )}
                        <span>{product.in_stock ? "In Stock" : "Out of Stock"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingProduct(product)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#D6CCC0] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-[#1F241F] hover:border-[#2D5A27]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmDelete(product)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Add / Edit Modal */}
      {editingProduct !== undefined && (
        <ProductFormModal
          product={editingProduct}
          currencySymbol={settings.currency_symbol}
          onClose={() => setEditingProduct(undefined)}
          onSaved={() => {
            setEditingProduct(undefined);
            router.refresh();
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F241F]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm product deletion"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#E2DACD] bg-[#FDFBF7] p-6 shadow-xl">
            <h2 className="font-serif text-xl font-semibold text-[#1F241F]">
              Delete &ldquo;{confirmDelete.name}&rdquo;?
            </h2>
            <p className="mt-2 text-sm text-[#5A625A]">
              This will permanently remove the product and all of its pack-size variants from the
              database.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-full border border-[#D6CCC0] bg-[#FAF9F6] px-4 py-2 text-xs font-medium text-[#1F241F]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingId === confirmDelete.id}
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 rounded-full bg-red-700 px-5 py-2 text-xs font-medium text-white hover:bg-red-800 disabled:opacity-60"
              >
                {deletingId === confirmDelete.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Delete Permanently</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
