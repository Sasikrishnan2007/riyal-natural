import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import type { CheckoutValidationItem, CheckoutValidationResponse } from "@/lib/types";

const requestSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string().uuid(),
        quantity: z.number().int().min(1).max(99),
        expectedPrice: z.number().nonnegative().optional(),
      })
    )
    .min(1),
});

interface VariantWithProductRow {
  id: string;
  product_id: string;
  pack_size: string;
  price: number | string;
  in_stock: boolean;
  products: {
    id: string;
    slug: string;
    name: string;
    category: string;
    image_url: string | null;
    is_active: boolean;
    in_stock: boolean;
  } | null;
}

export async function POST(request: Request) {
  if (!isSupabaseServerConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured yet. Connect your database to validate orders." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Cart items must contain valid variant IDs and quantities." },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database client unavailable." }, { status: 503 });
  }

  const variantIds = Array.from(new Set(parsed.data.items.map((item) => item.variantId)));

  const [{ data: variantsData, error: variantsError }, { data: settingsData }] =
    await Promise.all([
      supabase
        .from("product_variants")
        .select(
          "id, product_id, pack_size, price, in_stock, products(id, slug, name, category, image_url, is_active, in_stock)"
        )
        .in("id", variantIds),
      supabase.from("store_settings").select("*").eq("id", 1).maybeSingle(),
    ]);

  if (variantsError) {
    return NextResponse.json({ error: variantsError.message }, { status: 500 });
  }

  const variantMap = new Map<string, VariantWithProductRow>();
  for (const row of (variantsData ?? []) as unknown as VariantWithProductRow[]) {
    variantMap.set(row.id, row);
  }

  let hasPriceChanges = false;
  let hasUnavailableItems = false;
  let subtotal = 0;

  const validatedItems: CheckoutValidationItem[] = parsed.data.items.map((reqItem) => {
    const dbRow = variantMap.get(reqItem.variantId);
    const product = dbRow?.products ?? null;

    if (!dbRow || !product || !product.is_active) {
      hasUnavailableItems = true;
      return {
        productId: product?.id ?? "",
        variantId: reqItem.variantId,
        name: product?.name ?? "Unavailable Product",
        packSize: dbRow?.pack_size ?? "",
        requestedQty: reqItem.quantity,
        valid: false,
        reason: "This item is no longer available.",
        currentPrice: 0,
        inStock: false,
        imageUrl: product?.image_url ?? null,
        slug: product?.slug ?? "",
        category: product?.category ?? "",
      };
    }

    const currentPrice = Number(dbRow.price);
    const inStock = Boolean(product.in_stock && dbRow.in_stock);

    if (
      typeof reqItem.expectedPrice === "number" &&
      Math.abs(reqItem.expectedPrice - currentPrice) > 0.001
    ) {
      hasPriceChanges = true;
    }

    if (!inStock) {
      hasUnavailableItems = true;
    } else {
      subtotal += currentPrice * reqItem.quantity;
    }

    return {
      productId: product.id,
      variantId: dbRow.id,
      name: product.name,
      packSize: dbRow.pack_size,
      requestedQty: reqItem.quantity,
      valid: inStock,
      reason: inStock ? undefined : "Currently out of stock.",
      currentPrice,
      inStock,
      imageUrl: product.image_url,
      slug: product.slug,
      category: product.category,
    };
  });

  const response: CheckoutValidationResponse = {
    valid: !hasUnavailableItems && validatedItems.some((item) => item.valid),
    items: validatedItems,
    currencySymbol: settingsData?.currency_symbol ?? "₹",
    whatsappNumber: settingsData?.whatsapp_number ?? "",
    callNumber: settingsData?.call_number ?? "",
    subtotal,
    hasPriceChanges,
    hasUnavailableItems,
  };

  return NextResponse.json(response);
}
