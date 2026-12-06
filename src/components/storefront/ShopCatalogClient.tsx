"use client";

import { useMemo, useState } from "react";
import { Search, Sparkles, X } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

const CATEGORY_TABS = ["All", "Natural Soaps", "Herbal Teas"] as const;

export function ShopCatalogClient({
  products,
  currencySymbol,
  initialCategory = "All",
  isConfigured,
  loadError,
}: {
  products: Product[];
  currencySymbol: string;
  initialCategory?: string;
  isConfigured: boolean;
  loadError: string | null;
}) {
  const validInitial = CATEGORY_TABS.includes(initialCategory as (typeof CATEGORY_TABS)[number])
    ? initialCategory
    : "All";

  const [selectedCategory, setSelectedCategory] = useState<string>(validInitial);
  const [searchQuery, setSearchQuery] = useState("");

  const categories = useMemo(() => {
    const dynamic = Array.from(new Set(products.map((p) => p.category))).filter(
      (cat) => !CATEGORY_TABS.includes(cat as (typeof CATEGORY_TABS)[number])
    );
    return [...CATEGORY_TABS, ...dynamic];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" ||
        product.category.toLowerCase() === selectedCategory.toLowerCase();
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.tagline.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.ingredients.some((ing) => ing.toLowerCase().includes(q))
      );
    });
  }, [products, selectedCategory, searchQuery]);

  if (loadError) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50/70 p-8 text-center">
        <h2 className="font-serif text-2xl font-semibold text-red-900">
          Unable to load products right now
        </h2>
        <p className="mt-2 text-sm text-red-700">{loadError}</p>
      </div>
    );
  }

  if (!isConfigured) {
    return (
      <div className="rounded-3xl border border-[#E2DACD] bg-[#FDFBF7] p-8 text-center shadow-sm sm:p-12">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F0E6] text-[#2D5A27]">
          <Sparkles className="h-6 w-6" />
        </span>
        <h2 className="mt-4 font-serif text-2xl font-semibold text-[#1F241F]">
          Connect Your Supabase Catalog
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#5A625A]">
          Riya Naturals loads all products, pack sizes, stock, and prices live from your Supabase
          database. Add your Supabase URL &amp; anon key to{" "}
          <code className="rounded bg-[#EFEAE1] px-1.5 py-0.5 text-xs">.env.local</code> and run{" "}
          <code className="rounded bg-[#EFEAE1] px-1.5 py-0.5 text-xs">supabase/schema.sql</code>{" "}
          to populate the catalog.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-4 rounded-3xl border border-[#E2DACD] bg-[#FDFBF7] p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5">
        {/* Category Pills */}
        <div role="tablist" aria-label="Product categories" className="flex flex-wrap gap-2">
          {categories.map((category) => {
            const active = selectedCategory.toLowerCase() === category.toLowerCase();
            return (
              <button
                key={category}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                  active
                    ? "bg-[#2D5A27] text-white shadow-xs"
                    : "border border-[#E2DACD] bg-[#FAF9F6] text-[#4A524A] hover:border-[#2D5A27]/40 hover:text-[#2D5A27]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A625A]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search soaps, tea, ingredients..."
            aria-label="Search products"
            className="w-full rounded-full border border-[#D6CCC0] bg-[#FAF9F6] py-2.5 pl-10 pr-9 text-sm text-[#1F241F] placeholder:text-[#5A625A]/70 focus:border-[#2D5A27] focus:outline-none focus:ring-2 focus:ring-[#2D5A27]/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#5A625A] hover:bg-[#EFEAE1]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-3xl border border-[#E2DACD] bg-[#FDFBF7] px-6 py-14 text-center">
          <h2 className="font-serif text-2xl font-semibold text-[#1F241F]">
            No matching botanical care found
          </h2>
          <p className="mt-2 text-sm text-[#5A625A]">
            Try clearing your search or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSearchQuery("");
            }}
            className="mt-5 rounded-full bg-[#2D5A27] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#21441C]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              currencySymbol={currencySymbol}
            />
          ))}
        </div>
      )}
    </div>
  );
}
