import { createServerSupabaseClient, isSupabaseServerConfigured } from "./server";
import type { Product, ProductVariant, StoreSettings } from "@/lib/types";

interface RawVariantRow {
  id: string;
  product_id: string;
  pack_size: string;
  price: number | string;
  in_stock: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

interface RawProductRow {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  tagline: string;
  description: string;
  ingredients: string[] | null;
  benefits: string[] | null;
  usage_instructions: string;
  image_url: string | null;
  gallery: string[] | null;
  badges: string[] | null;
  is_active: boolean;
  in_stock: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
  product_variants?: RawVariantRow[] | null;
}

function mapProduct(row: RawProductRow): Product {
  const variants: ProductVariant[] = (row.product_variants ?? [])
    .map((v) => ({
      id: v.id,
      product_id: v.product_id,
      pack_size: v.pack_size,
      price: Number(v.price),
      in_stock: Boolean(v.in_stock),
      sort_order: Number(v.sort_order ?? 0),
      created_at: v.created_at,
      updated_at: v.updated_at,
    }))
    .sort((a, b) => a.sort_order - b.sort_order || a.price - b.price);

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brand: row.brand,
    category: row.category,
    tagline: row.tagline ?? "",
    description: row.description ?? "",
    ingredients: row.ingredients ?? [],
    benefits: row.benefits ?? [],
    usage_instructions: row.usage_instructions ?? "",
    image_url: row.image_url ?? null,
    gallery: row.gallery ?? [],
    badges: row.badges ?? [],
    is_active: Boolean(row.is_active),
    in_stock: Boolean(row.in_stock),
    sort_order: Number(row.sort_order ?? 0),
    created_at: row.created_at,
    updated_at: row.updated_at,
    variants,
  };
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  id: 1,
  whatsapp_number: "",
  call_number: "",
  currency_symbol: "₹",
  store_address: "",
  email: "",
};

export async function getStoreSettings(): Promise<{
  settings: StoreSettings;
  isConfigured: boolean;
  error: string | null;
}> {
  if (!isSupabaseServerConfigured()) {
    return { settings: DEFAULT_STORE_SETTINGS, isConfigured: false, error: null };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { settings: DEFAULT_STORE_SETTINGS, isConfigured: false, error: null };
  }

  const { data, error } = await supabase
    .from("store_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    return { settings: DEFAULT_STORE_SETTINGS, isConfigured: true, error: error.message };
  }

  return {
    settings: (data as StoreSettings | null) ?? DEFAULT_STORE_SETTINGS,
    isConfigured: true,
    error: null,
  };
}

export async function getActiveProducts(): Promise<{
  products: Product[];
  isConfigured: boolean;
  error: string | null;
}> {
  if (!isSupabaseServerConfigured()) {
    return { products: [], isConfigured: false, error: null };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { products: [], isConfigured: false, error: null };
  }

  const { data, error } = await supabase
    .from("products")
    .select("*, product_variants(*)")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    return { products: [], isConfigured: true, error: error.message };
  }

  const products = ((data ?? []) as RawProductRow[]).map(mapProduct);
  return { products, isConfigured: true, error: null };
}

export async function getProductBySlug(slug: string): Promise<{
  product: Product | null;
  isConfigured: boolean;
  error: string | null;
}> {
  if (!isSupabaseServerConfigured()) {
    return { product: null, isConfigured: false, error: null };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { product: null, isConfigured: false, error: null };
  }

  const { data, error } = await supabase
    .from("products")
    .select("*, product_variants(*)")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    return { product: null, isConfigured: true, error: error.message };
  }

  return {
    product: data ? mapProduct(data as RawProductRow) : null,
    isConfigured: true,
    error: null,
  };
}

export async function requireAdminUser() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { supabase: null, user: null, isAdmin: false };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { supabase, user: null, isAdmin: false };
  }

  const { data: adminRow } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  return {
    supabase,
    user,
    isAdmin: Boolean(adminRow),
  };
}

export async function getAdminProducts(): Promise<{
  products: Product[];
  error: string | null;
}> {
  const { supabase, isAdmin } = await requireAdminUser();
  if (!supabase || !isAdmin) {
    return { products: [], error: "Unauthorized" };
  }

  const { data, error } = await supabase
    .from("products")
    .select("*, product_variants(*)")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    return { products: [], error: error.message };
  }

  return {
    products: ((data ?? []) as RawProductRow[]).map(mapProduct),
    error: null,
  };
}
