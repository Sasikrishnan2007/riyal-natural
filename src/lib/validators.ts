import { z } from "zod";

export const checkoutFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(100, "Full name is too long."),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit Indian mobile number."),
  address: z
    .string()
    .trim()
    .min(8, "Please enter your complete delivery address (house/flat, street, landmark).")
    .max(300, "Address is too long."),
  city: z
    .string()
    .trim()
    .min(2, "Please enter your city or town.")
    .max(80, "City name is too long."),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Please enter a valid 6-digit Indian pincode."),
  notes: z
    .string()
    .trim()
    .max(300, "Order notes must be 300 characters or fewer.")
    .optional()
    .default(""),
});

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

export const productVariantInputSchema = z.object({
  id: z.string().uuid().optional(),
  pack_size: z.string().trim().min(1, "Pack size is required (e.g. 100g bar)").max(60),
  price: z.coerce.number().min(0, "Price cannot be negative").max(100000, "Price is too high"),
  in_stock: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).default(0),
});

export const productFormSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Product name is required").max(140),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required")
    .max(140)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug can only use lowercase letters, numbers, and hyphens"),
  category: z.string().trim().min(2, "Category is required").max(80),
  tagline: z.string().trim().max(200).default(""),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(2500),
  ingredients: z.array(z.string().trim().min(1)).min(1, "Add at least one ingredient"),
  benefits: z.array(z.string().trim().min(1)).min(1, "Add at least one benefit"),
  usage_instructions: z.string().trim().min(5, "Usage instructions are required").max(1500),
  image_url: z.string().trim().nullable().optional(),
  gallery: z.array(z.string().trim()).default([]),
  badges: z.array(z.string().trim()).default([]),
  is_active: z.boolean().default(true),
  in_stock: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).default(0),
  variants: z.array(productVariantInputSchema).min(1, "Add at least one pack size & price"),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const storeSettingsSchema = z.object({
  whatsapp_number: z
    .string()
    .trim()
    .refine((val) => val === "" || /^\d{10,15}$/.test(val.replace(/\D/g, "")), {
      message: "Enter digits with country code (e.g. 919876543210), or leave blank.",
    }),
  call_number: z
    .string()
    .trim()
    .refine((val) => val === "" || /^[+\d\s-]{8,18}$/.test(val), {
      message: "Enter a valid phone number, or leave blank.",
    }),
  currency_symbol: z.string().trim().min(1, "Currency symbol is required").max(5),
  store_address: z.string().trim().max(300).default(""),
  email: z
    .string()
    .trim()
    .refine((val) => val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: "Enter a valid email address, or leave blank.",
    }),
});

export type StoreSettingsFormValues = z.infer<typeof storeSettingsSchema>;

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});
