"use client";

import Image from "next/image";
import { useState } from "react";
import { Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import type { Product } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { getSafeImageUrl, slugify } from "@/lib/utils";
import { productFormSchema, type ProductFormValues } from "@/lib/validators";
import { saveProductAction } from "@/app/admin/actions";
import { useToast } from "@/components/ui/Toast";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

interface VariantDraft {
  id?: string;
  pack_size: string;
  price: string;
  in_stock: boolean;
  sort_order: number;
}

export function ProductFormModal({
  product,
  currencySymbol,
  onClose,
  onSaved,
}: {
  product: Product | null;
  currencySymbol: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { showToast } = useToast();
  const isEditing = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [category, setCategory] = useState(product?.category ?? "Natural Soaps");
  const [tagline, setTagline] = useState(product?.tagline ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [ingredientsText, setIngredientsText] = useState(
    (product?.ingredients ?? []).join("\n")
  );
  const [benefitsText, setBenefitsText] = useState((product?.benefits ?? []).join("\n"));
  const [usageInstructions, setUsageInstructions] = useState(
    product?.usage_instructions ?? ""
  );
  const [badgesText, setBadgesText] = useState(
    (product?.badges ?? ["100% Natural", "Handmade", "Pure Ingredients", "Chemical-Free"]).join(
      ", "
    )
  );
  const [imageUrl, setImageUrl] = useState<string>(product?.image_url ?? "");
  const [gallery, setGallery] = useState<string[]>(product?.gallery ?? []);
  const [isActive, setIsActive] = useState<boolean>(product?.is_active ?? true);
  const [inStock, setInStock] = useState<boolean>(product?.in_stock ?? true);
  const [sortOrder, setSortOrder] = useState<number>(product?.sort_order ?? 1);
  const [variants, setVariants] = useState<VariantDraft[]>(
    product && product.variants.length > 0
      ? product.variants.map((v, idx) => ({
          id: v.id,
          pack_size: v.pack_size,
          price: String(v.price),
          in_stock: v.in_stock,
          sort_order: v.sort_order ?? idx + 1,
        }))
      : [{ pack_size: "100g bar", price: "0", in_stock: true, sort_order: 1 }]
  );

  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugTouched) {
      setSlug(slugify(value));
    }
  };

  const uploadToSupabaseStorage = async (file: File, addToGalleryOnly = false) => {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      showToast("Only JPG, PNG, and WebP images are allowed.", "error");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      showToast("Image must be 5 MB or smaller.", "error");
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      showToast("Supabase browser client is not configured.", "error");
      return;
    }

    setUploadingImage(true);
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const safeBase = slugify(slug || name || "product") || "product";
      const filePath = `${safeBase}-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) {
        showToast(`Upload failed: ${uploadError.message}`, "error");
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("product-images")
        .getPublicUrl(filePath);

      const uploadedUrl = publicUrlData.publicUrl;
      if (!addToGalleryOnly) {
        setImageUrl(uploadedUrl);
      }
      setGallery((prev) => Array.from(new Set([...prev, uploadedUrl])));
      showToast("Product image uploaded to Supabase Storage.", "success");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const payload: ProductFormValues = {
      id: product?.id,
      name,
      slug,
      category,
      tagline,
      description,
      ingredients: ingredientsText
        .split(/\r?\n|,/)
        .map((s) => s.trim())
        .filter(Boolean),
      benefits: benefitsText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      usage_instructions: usageInstructions,
      image_url: imageUrl.trim() || null,
      gallery: gallery.filter(Boolean),
      badges: badgesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      is_active: isActive,
      in_stock: inStock,
      sort_order: Number(sortOrder) || 0,
      variants: variants.map((v, idx) => ({
        id: v.id,
        pack_size: v.pack_size.trim(),
        price: Number(v.price),
        in_stock: v.in_stock,
        sort_order: idx + 1,
      })),
    };

    const parsed = productFormSchema.safeParse(payload);
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message ?? "Please check the form inputs.";
      setFormError(msg);
      showToast(msg, "error");
      return;
    }

    setSaving(true);
    try {
      const res = await saveProductAction(parsed.data);
      if (!res.ok) {
        setFormError(res.error ?? "Failed to save product.");
        showToast(res.error ?? "Failed to save product.", "error");
        return;
      }
      showToast(
        isEditing ? "Product updated and storefront refreshed." : "Product created successfully.",
        "success"
      );
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F241F]/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? `Edit ${product?.name}` : "Add New Product"}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#E2DACD] bg-[#FAF9F6] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2DACD] bg-[#FDFBF7] px-6 py-4">
          <h2 className="font-serif text-2xl font-semibold text-[#1F241F]">
            {isEditing ? "Edit Product" : "Add New Product"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product modal"
            className="rounded-full p-1.5 text-[#5A625A] hover:bg-[#EFEAE1]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          {formError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
              {formError}
            </div>
          )}

          {/* Primary Info */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A625A]">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Riya Naturals Rose Soap"
                className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FDFBF7] px-3.5 py-2 text-sm text-[#1F241F] focus:border-[#2D5A27] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A625A]">
                URL Slug *
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="riya-naturals-rose-soap"
                className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FDFBF7] px-3.5 py-2 text-sm font-mono text-[#1F241F] focus:border-[#2D5A27] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A625A]">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FDFBF7] px-3.5 py-2 text-sm text-[#1F241F] focus:border-[#2D5A27] focus:outline-none"
              >
                <option value="Natural Soaps">Natural Soaps</option>
                <option value="Herbal Teas">Herbal Teas</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A625A]">
                Sort Order
              </label>
              <input
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FDFBF7] px-3.5 py-2 text-sm text-[#1F241F] focus:border-[#2D5A27] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A625A]">
                Tagline
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Nature's Care for Soft & Glowing Skin"
                className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FDFBF7] px-3.5 py-2 text-sm text-[#1F241F] focus:border-[#2D5A27] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A625A]">
                Description *
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FDFBF7] px-3.5 py-2 text-sm text-[#1F241F] focus:border-[#2D5A27] focus:outline-none"
              />
            </div>
          </div>

          {/* Image Upload to Supabase Storage */}
          <div className="rounded-2xl border border-[#E2DACD] bg-[#FDFBF7] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-[#1F241F]">Product Photo</h3>
                <p className="text-xs text-[#5A625A]">
                  Upload JPG, PNG, or WebP (max 5 MB) to Supabase Storage{" "}
                  <code className="font-mono">product-images</code>.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#2D5A27] px-4 py-2 text-xs font-medium text-white hover:bg-[#21441C]">
                {uploadingImage ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>{uploadingImage ? "Uploading..." : "Upload Primary Photo"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={uploadingImage}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void uploadToSupabaseStorage(file, false);
                    e.currentTarget.value = "";
                  }}
                />
              </label>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E2DACD] bg-[#EFEAE1]">
                <Image
                  src={getSafeImageUrl(imageUrl, slug)}
                  alt="Product preview"
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs text-[#5A625A]">Primary Image URL</label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/images/rose-soap.jpg or https://..."
                  className="mt-1 w-full rounded-xl border border-[#D6CCC0] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1F241F]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EFEAE1] pt-3">
              <span className="text-xs text-[#5A625A]">
                Gallery images ({gallery.length})
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#2D5A27] px-3 py-1 text-xs font-medium text-[#2D5A27] hover:bg-[#E8F0E6]">
                <Plus className="h-3.5 w-3.5" />
                <span>Add Gallery Photo</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={uploadingImage}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void uploadToSupabaseStorage(file, true);
                    e.currentTarget.value = "";
                  }}
                />
              </label>
            </div>
            {gallery.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {gallery.map((gUrl) => (
                  <div
                    key={gUrl}
                    className="relative h-14 w-14 overflow-hidden rounded-lg border border-[#D6CCC0] bg-[#EFEAE1]"
                  >
                    <Image
                      src={getSafeImageUrl(gUrl, slug)}
                      alt="Gallery thumbnail"
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setGallery((prev) => prev.filter((u) => u !== gUrl))}
                      aria-label="Remove gallery photo"
                      className="absolute right-0.5 top-0.5 rounded-full bg-black/65 p-0.5 text-white hover:bg-red-700"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Variants (Pack Sizes & Prices) */}
          <div className="rounded-2xl border border-[#E2DACD] bg-[#FDFBF7] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[#1F241F]">
                  Pack Sizes &amp; Prices ({currencySymbol})
                </h3>
                <p className="text-xs text-[#5A625A]">
                  Add separate variants such as 50g pouch and 100g pouch.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setVariants((prev) => [
                    ...prev,
                    {
                      pack_size: "",
                      price: "0",
                      in_stock: true,
                      sort_order: prev.length + 1,
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-full border border-[#2D5A27] px-3 py-1.5 text-xs font-medium text-[#2D5A27] hover:bg-[#E8F0E6]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Pack Size
              </button>
            </div>

            <div className="space-y-2.5">
              {variants.map((variant, index) => (
                <div
                  key={variant.id ?? `new-${index}`}
                  className="grid grid-cols-12 items-center gap-2 rounded-xl border border-[#EFEAE1] bg-[#FAF9F6] p-2.5"
                >
                  <div className="col-span-5">
                    <input
                      type="text"
                      required
                      value={variant.pack_size}
                      onChange={(e) => {
                        const val = e.target.value;
                        setVariants((prev) =>
                          prev.map((v, i) => (i === index ? { ...v, pack_size: val } : v))
                        );
                      }}
                      placeholder="e.g. 50g pouch"
                      aria-label="Pack size"
                      className="w-full rounded-lg border border-[#D6CCC0] bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={variant.price}
                      onChange={(e) => {
                        const val = e.target.value;
                        setVariants((prev) =>
                          prev.map((v, i) => (i === index ? { ...v, price: val } : v))
                        );
                      }}
                      placeholder="Price"
                      aria-label="Variant price"
                      className="w-full rounded-lg border border-[#D6CCC0] bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="col-span-3 flex items-center gap-1.5 text-xs">
                    <input
                      id={`var-stock-${index}`}
                      type="checkbox"
                      checked={variant.in_stock}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setVariants((prev) =>
                          prev.map((v, i) => (i === index ? { ...v, in_stock: checked } : v))
                        );
                      }}
                      className="h-4 w-4 accent-[#2D5A27]"
                    />
                    <label htmlFor={`var-stock-${index}`}>In Stock</label>
                  </div>
                  <div className="col-span-1 text-right">
                    <button
                      type="button"
                      disabled={variants.length <= 1}
                      onClick={() =>
                        setVariants((prev) => prev.filter((_, i) => i !== index))
                      }
                      aria-label="Remove variant"
                      className="rounded-full p-1 text-[#5A625A] hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ingredients, Benefits, Usage, Badges */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A625A]">
                Ingredients (one per line) *
              </label>
              <textarea
                rows={4}
                required
                value={ingredientsText}
                onChange={(e) => setIngredientsText(e.target.value)}
                placeholder={"Pure Goat Milk\nNatural Coconut Oil\nOlive Oil"}
                className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FDFBF7] px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A625A]">
                Benefits (one per line) *
              </label>
              <textarea
                rows={4}
                required
                value={benefitsText}
                onChange={(e) => setBenefitsText(e.target.value)}
                placeholder={"Moisturizes dry skin\nGentle natural exfoliation"}
                className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FDFBF7] px-3.5 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A625A]">
                Usage Instructions *
              </label>
              <textarea
                rows={2}
                required
                value={usageInstructions}
                onChange={(e) => setUsageInstructions(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FDFBF7] px-3.5 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A625A]">
                Badges (comma-separated)
              </label>
              <input
                type="text"
                value={badgesText}
                onChange={(e) => setBadgesText(e.target.value)}
                placeholder="100% Natural, Handmade, Chemical-Free"
                className="mt-1.5 w-full rounded-xl border border-[#D6CCC0] bg-[#FDFBF7] px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          {/* Status Toggles */}
          <div className="flex flex-wrap gap-6 rounded-2xl border border-[#E2DACD] bg-[#FDFBF7] p-4">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[#1F241F]">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-[#2D5A27]"
              />
              <span>Visible on Storefront (Active)</span>
            </label>

            <label className="inline-flex items-center gap-2 text-sm font-medium text-[#1F241F]">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
                className="h-4 w-4 accent-[#2D5A27]"
              />
              <span>In Stock</span>
            </label>
          </div>

          {/* Footer Buttons */}
          <div className="flex justify-end gap-3 border-t border-[#E2DACD] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#D6CCC0] bg-[#FDFBF7] px-5 py-2.5 text-sm font-medium text-[#1F241F]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingImage}
              className="inline-flex items-center gap-2 rounded-full bg-[#2D5A27] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#21441C] disabled:bg-[#D6CCC0]"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{saving ? "Saving..." : isEditing ? "Save Changes" : "Create Product"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
