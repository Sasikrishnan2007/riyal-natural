"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSupabaseClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { requireAdminUser } from "@/lib/supabase/queries";
import { sanitizePhoneDigits } from "@/lib/utils";
import {
  adminLoginSchema,
  productFormSchema,
  storeSettingsSchema,
  type ProductFormValues,
  type StoreSettingsFormValues,
} from "@/lib/validators";

function revalidateStorefront(slug?: string) {
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/cart");
  revalidatePath("/checkout");
  revalidatePath("/admin");
  if (slug) {
    revalidatePath(`/products/${slug}`);
  }
}

export async function adminSignInAction(input: { email: string; password: string }) {
  if (!isSupabaseServerConfigured()) {
    return { ok: false, error: "Supabase environment variables are not configured yet." };
  }

  const parsed = adminLoginSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid login details." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { ok: false, error: "Supabase client unavailable." };
  }

  const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (signInError || !authData.user) {
    return { ok: false, error: signInError?.message ?? "Invalid email or password." };
  }

  const { data: adminRow } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", authData.user.id)
    .maybeSingle();

  if (!adminRow) {
    await supabase.auth.signOut();
    return {
      ok: false,
      error: "Signed in, but this account is not listed in the public.admins table.",
    };
  }

  revalidatePath("/admin");
  return { ok: true };
}

export async function adminSignOutAction() {
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

export async function toggleProductStockAction(productId: string, nextInStock: boolean) {
  const { supabase, isAdmin } = await requireAdminUser();
  if (!supabase || !isAdmin) {
    return { ok: false, error: "Unauthorized" };
  }

  const { data: product, error } = await supabase
    .from("products")
    .update({ in_stock: nextInStock })
    .eq("id", productId)
    .select("slug")
    .single();

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidateStorefront(product?.slug);
  return { ok: true };
}

export async function saveProductAction(values: ProductFormValues) {
  const { supabase, isAdmin } = await requireAdminUser();
  if (!supabase || !isAdmin) {
    return { ok: false, error: "Unauthorized" };
  }

  const parsed = productFormSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check the product form fields.",
    };
  }

  const data = parsed.data;
  const productPayload = {
    name: data.name,
    slug: data.slug,
    category: data.category,
    tagline: data.tagline,
    description: data.description,
    ingredients: data.ingredients,
    benefits: data.benefits,
    usage_instructions: data.usage_instructions,
    image_url: data.image_url || null,
    gallery: data.gallery.length > 0 ? data.gallery : data.image_url ? [data.image_url] : [],
    badges: data.badges,
    is_active: data.is_active,
    in_stock: data.in_stock,
    sort_order: data.sort_order,
  };

  let productId = data.id;

  if (productId) {
    const { error: updateError } = await supabase
      .from("products")
      .update(productPayload)
      .eq("id", productId);

    if (updateError) {
      return { ok: false, error: updateError.message };
    }
  } else {
    const { data: inserted, error: insertError } = await supabase
      .from("products")
      .insert(productPayload)
      .select("id")
      .single();

    if (insertError || !inserted) {
      return { ok: false, error: insertError?.message ?? "Failed to create product." };
    }
    productId = inserted.id;
  }

  // Sync variants cleanly: delete removed variants, upsert remaining/new variants.
  const { data: existingVariants } = await supabase
    .from("product_variants")
    .select("id")
    .eq("product_id", productId);

  const incomingIds = new Set(
    data.variants.map((v) => v.id).filter((id): id is string => Boolean(id))
  );
  const toDelete = (existingVariants ?? [])
    .map((v) => v.id as string)
    .filter((id) => !incomingIds.has(id));

  if (toDelete.length > 0) {
    const { error: deleteVarError } = await supabase
      .from("product_variants")
      .delete()
      .in("id", toDelete);
    if (deleteVarError) {
      return { ok: false, error: deleteVarError.message };
    }
  }

  for (let idx = 0; idx < data.variants.length; idx++) {
    const variant = data.variants[idx];
    const variantRow = {
      product_id: productId,
      pack_size: variant.pack_size,
      price: variant.price,
      in_stock: variant.in_stock,
      sort_order: variant.sort_order ?? idx + 1,
    };

    if (variant.id) {
      const { error: varUpdateError } = await supabase
        .from("product_variants")
        .update(variantRow)
        .eq("id", variant.id)
        .eq("product_id", productId);
      if (varUpdateError) {
        return { ok: false, error: varUpdateError.message };
      }
    } else {
      const { error: varInsertError } = await supabase
        .from("product_variants")
        .insert(variantRow);
      if (varInsertError) {
        return { ok: false, error: varInsertError.message };
      }
    }
  }

  revalidateStorefront(data.slug);
  return { ok: true, productId };
}

export async function deleteProductAction(productId: string) {
  const { supabase, isAdmin } = await requireAdminUser();
  if (!supabase || !isAdmin) {
    return { ok: false, error: "Unauthorized" };
  }

  const { data: deleted, error } = await supabase
    .from("products")
    .delete()
    .eq("id", productId)
    .select("slug")
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidateStorefront(deleted?.slug);
  return { ok: true };
}

export async function saveStoreSettingsAction(values: StoreSettingsFormValues) {
  const { supabase, isAdmin } = await requireAdminUser();
  if (!supabase || !isAdmin) {
    return { ok: false, error: "Unauthorized" };
  }

  const parsed = storeSettingsSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check the store settings fields.",
    };
  }

  const cleanWhatsapp = parsed.data.whatsapp_number
    ? sanitizePhoneDigits(parsed.data.whatsapp_number)
    : "";

  const { error } = await supabase.from("store_settings").upsert(
    {
      id: 1,
      whatsapp_number: cleanWhatsapp,
      call_number: parsed.data.call_number.trim(),
      currency_symbol: parsed.data.currency_symbol.trim() || "₹",
      store_address: parsed.data.store_address.trim(),
      email: parsed.data.email.trim(),
    },
    { onConflict: "id" }
  );

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidateStorefront();
  return { ok: true };
}
