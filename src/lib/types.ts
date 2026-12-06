export type ProductCategory = "Natural Soaps" | "Herbal Teas" | string;

export interface ProductVariant {
  id: string;
  product_id: string;
  pack_size: string;
  price: number;
  in_stock: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: ProductCategory;
  tagline: string;
  description: string;
  ingredients: string[];
  benefits: string[];
  usage_instructions: string;
  image_url: string | null;
  gallery: string[];
  badges: string[];
  is_active: boolean;
  in_stock: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
  variants: ProductVariant[];
}

export interface StoreSettings {
  id: number;
  whatsapp_number: string;
  call_number: string;
  currency_symbol: string;
  store_address: string;
  email: string;
  updated_at?: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  category: string;
  packSize: string;
  price: number;
  quantity: number;
  imageUrl: string | null;
  inStock: boolean;
}

export interface CheckoutValidationItem {
  productId: string;
  variantId: string;
  name: string;
  packSize: string;
  requestedQty: number;
  valid: boolean;
  reason?: string;
  currentPrice: number;
  inStock: boolean;
  imageUrl: string | null;
  slug: string;
  category: string;
}

export interface CheckoutValidationResponse {
  valid: boolean;
  items: CheckoutValidationItem[];
  currencySymbol: string;
  whatsappNumber: string;
  callNumber: string;
  subtotal: number;
  hasPriceChanges: boolean;
  hasUnavailableItems: boolean;
}
