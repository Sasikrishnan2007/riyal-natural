-- ============================================================================
-- Riya Naturals E-Commerce Database Schema, RLS Policies, Storage & Seed Data
-- Run this entire script in the Supabase Dashboard -> SQL Editor.
-- Safe to re-run (uses IF NOT EXISTS and ON CONFLICT where applicable).
-- ============================================================================

-- 1. Extensions
create extension if not exists pgcrypto;

-- 2. Updated-at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 3. Admins table (keyed by auth.uid(), never user-editable metadata)
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

-- Authenticated users may only inspect their own admin membership row.
-- No INSERT/UPDATE/DELETE policies are granted to anon or authenticated users;
-- admins must be added via Supabase Dashboard SQL Editor or service role.
drop policy if exists "Admins can view own row" on public.admins;
create policy "Admins can view own row"
  on public.admins
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Security-definer helper for RLS checks
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admins
    where user_id = auth.uid()
  );
$$;

-- 4. Products table
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  brand text not null default 'Riya Naturals',
  category text not null,
  tagline text not null default '',
  description text not null default '',
  ingredients text[] not null default '{}',
  benefits text[] not null default '{}',
  usage_instructions text not null default '',
  image_url text,
  gallery text[] not null default '{}',
  badges text[] not null default '{}',
  is_active boolean not null default true,
  in_stock boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_slug on public.products (slug);
create index if not exists idx_products_category_active on public.products (category, is_active, sort_order);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row
  execute function public.set_updated_at();

alter table public.products enable row level security;

drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products"
  on public.products
  for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "Admins can view all products" on public.products;
create policy "Admins can view all products"
  on public.products
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
  on public.products
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
  on public.products
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
  on public.products
  for delete
  to authenticated
  using (public.is_admin());

-- 5. Product Variants table (pack sizes & prices)
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  pack_size text not null,
  price numeric(10, 2) not null check (price >= 0),
  in_stock boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, pack_size)
);

create index if not exists idx_product_variants_product_id on public.product_variants (product_id, sort_order);

drop trigger if exists trg_product_variants_updated_at on public.product_variants;
create trigger trg_product_variants_updated_at
  before update on public.product_variants
  for each row
  execute function public.set_updated_at();

alter table public.product_variants enable row level security;

drop policy if exists "Public can view active product variants" on public.product_variants;
create policy "Public can view active product variants"
  on public.product_variants
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.products p
      where p.id = product_id
        and p.is_active = true
    )
  );

drop policy if exists "Admins can view all variants" on public.product_variants;
create policy "Admins can view all variants"
  on public.product_variants
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert variants" on public.product_variants;
create policy "Admins can insert variants"
  on public.product_variants
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update variants" on public.product_variants;
create policy "Admins can update variants"
  on public.product_variants
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete variants" on public.product_variants;
create policy "Admins can delete variants"
  on public.product_variants
  for delete
  to authenticated
  using (public.is_admin());

-- 6. Store Settings (single-row configuration table)
create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  whatsapp_number text not null default '',
  call_number text not null default '',
  currency_symbol text not null default '₹',
  store_address text not null default '',
  email text not null default '',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_store_settings_updated_at on public.store_settings;
create trigger trg_store_settings_updated_at
  before update on public.store_settings
  for each row
  execute function public.set_updated_at();

alter table public.store_settings enable row level security;

drop policy if exists "Public can view store settings" on public.store_settings;
create policy "Public can view store settings"
  on public.store_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert store settings" on public.store_settings;
create policy "Admins can insert store settings"
  on public.store_settings
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update store settings" on public.store_settings;
create policy "Admins can update store settings"
  on public.store_settings
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 6b. Explicit table & function grants (RLS enforces row-level security)
grant usage on schema public to anon, authenticated;
grant select on public.products, public.product_variants, public.store_settings to anon, authenticated;
grant insert, update, delete on public.products, public.product_variants, public.store_settings to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- 7. Supabase Storage Bucket: product-images (public read, admin-only write)
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read product images" on storage.objects;
create policy "Public read product images"
  on storage.objects
  for select
  to public
  using (bucket_id = 'product-images');

drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admins can update product images" on storage.objects;
create policy "Admins can update product images"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admins can delete product images" on storage.objects;
create policy "Admins can delete product images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

-- 8. Seed Data
-- Note: Leave phone/WhatsApp blank until configured in Admin -> Store Settings.
insert into public.store_settings (id, whatsapp_number, call_number, currency_symbol, store_address, email)
values (
  1,
  '',
  '',
  '₹',
  'Riya Naturals Botanical Studio, India (Update in Admin Settings)',
  ''
)
on conflict (id) do nothing;

-- Initial Products
-- IMPORTANT: Prices below are editable SAMPLE VALUES ONLY. Update them in /admin before launch.
do $$
declare
  v_goat_id uuid;
  v_rose_id uuid;
  v_tea_id uuid;
begin
  -- 1. Riya Naturals Goat Milk Soap
  insert into public.products (
    slug, name, brand, category, tagline, description,
    ingredients, benefits, usage_instructions,
    image_url, gallery, badges, is_active, in_stock, sort_order
  ) values (
    'riya-naturals-goat-milk-soap',
    'Riya Naturals Goat Milk Soap',
    'Riya Naturals',
    'Natural Soaps',
    'Goodness of Goat Milk for Soft, Smooth & Healthy Skin',
    'Handcrafted in small batches with creamy pure goat milk and nourishing plant oils, our Goat Milk Soap gently cleanses without stripping your skin''s natural moisture barrier. Ideal for everyday bathing and dry or delicate skin.',
    array[
      'Pure Goat Milk',
      'Natural Coconut Oil',
      'Olive Oil / Castor Oil',
      'Natural Glycerin',
      'Essential Oils',
      'Skin-Safe Natural Moisturizers'
    ],
    array[
      'Moisturizes and nourishes dry skin',
      'Provides gentle natural exfoliation',
      'Helps maintain natural skin pH',
      'Leaves skin feeling soft and smooth'
    ],
    'Wet your skin with lukewarm water, work the soap into a creamy lather between your palms or on a soft washcloth, massage gently over face and body, and rinse thoroughly. Store on a well-drained soap dish between uses to extend bar life.',
    '/images/goat-milk-soap.jpg',
    array['/images/goat-milk-soap.jpg'],
    array['100% Natural', 'Handmade', 'Pure Ingredients', 'Chemical-Free'],
    true,
    true,
    1
  )
  on conflict (slug) do nothing;

  select id into v_goat_id from public.products where slug = 'riya-naturals-goat-milk-soap';
  if v_goat_id is not null then
    insert into public.product_variants (product_id, pack_size, price, in_stock, sort_order)
    values (v_goat_id, '100g bar', 149.00, true, 1)
    on conflict (product_id, pack_size) do nothing;
  end if;

  -- 2. Riya Naturals Rose Soap
  insert into public.products (
    slug, name, brand, category, tagline, description,
    ingredients, benefits, usage_instructions,
    image_url, gallery, badges, is_active, in_stock, sort_order
  ) values (
    'riya-naturals-rose-soap',
    'Riya Naturals Rose Soap',
    'Riya Naturals',
    'Natural Soaps',
    'Nature''s Care for Soft & Glowing Skin',
    'Infused with real botanical rose petals, pure rose water, and soothing plant oils, our Rose Soap transforms daily cleansing into a calming floral ritual that refreshes and leaves skin delicately scented.',
    array[
      'Natural Rose Petals / Rose Extract',
      'Pure Rose Water',
      'Coconut Oil',
      'Olive Oil',
      'Natural Glycerin',
      'Vitamin E'
    ],
    array[
      'Enhances natural skin radiance',
      'Hydrates and refreshes skin',
      'Delicate natural rose aroma',
      'Gentle daily cleansing for face and body'
    ],
    'Lather gently with water in your hands, apply evenly over damp skin in soft circular motions, and rinse clean with water. Pat dry with a soft towel and keep the bar dry on a draining tray after use.',
    '/images/rose-soap.jpg',
    array['/images/rose-soap.jpg'],
    array['100% Natural', 'Handmade', 'Pure Ingredients', 'Chemical-Free'],
    true,
    true,
    2
  )
  on conflict (slug) do nothing;

  select id into v_rose_id from public.products where slug = 'riya-naturals-rose-soap';
  if v_rose_id is not null then
    insert into public.product_variants (product_id, pack_size, price, in_stock, sort_order)
    values (v_rose_id, '100g bar', 159.00, true, 1)
    on conflict (product_id, pack_size) do nothing;
  end if;

  -- 3. Riya Naturals Butterfly Pea Flower Herbal Tea
  insert into public.products (
    slug, name, brand, category, tagline, description,
    ingredients, benefits, usage_instructions,
    image_url, gallery, badges, is_active, in_stock, sort_order
  ) values (
    'riya-naturals-butterfly-pea-flower-herbal-tea',
    'Riya Naturals Butterfly Pea Flower Herbal Tea',
    'Riya Naturals',
    'Herbal Teas',
    'Vibrant Cobalt Botanical Infusion, Naturally Caffeine-Free',
    'Carefully sun-dried whole Butterfly Pea Flowers (Clitoria ternatea / Sangupoo) harvested without artificial dyes or preservatives. Brews into a striking sapphire-blue herbal tea that turns naturally violet-purple with a squeeze of fresh lemon.',
    array[
      '100% Pure Dried Butterfly Pea Flowers (Clitoria ternatea, Sangupoo)',
      'No Artificial Colors',
      'No Preservatives'
    ],
    array[
      'Contains natural anthocyanin antioxidants',
      'Supports general daily wellness as part of a balanced routine',
      'Naturally caffeine-free herbal infusion for any time of day',
      'Produces a deep blue tea that shifts toward purple when lemon is added'
    ],
    'Steep 4 to 6 dried Butterfly Pea flowers in 200 ml of freshly boiled hot water for 4 to 5 minutes until a rich cobalt-blue infusion develops. Strain and enjoy warm or over ice; add a few drops of fresh lemon juice or honey to taste and watch the color shift toward purple.',
    '/images/butterfly-pea-tea.jpg',
    array['/images/butterfly-pea-tea.jpg'],
    array['Rich in Antioxidants', 'Caffeine Free', 'Natural Herbal Tea', '100% Natural'],
    true,
    true,
    3
  )
  on conflict (slug) do nothing;

  select id into v_tea_id from public.products where slug = 'riya-naturals-butterfly-pea-flower-herbal-tea';
  if v_tea_id is not null then
    insert into public.product_variants (product_id, pack_size, price, in_stock, sort_order)
    values
      (v_tea_id, '50g pouch', 199.00, true, 1),
      (v_tea_id, '100g pouch', 349.00, true, 2)
    on conflict (product_id, pack_size) do nothing;
  end if;
end $$;

-- ============================================================================
-- HOW TO ADD YOUR FIRST ADMIN USER (run after creating the user in Auth -> Users)
-- 1. In Supabase Dashboard -> Authentication -> Users -> Add User (email + password)
-- 2. Copy that user's UUID and email, then run:
--    insert into public.admins (user_id, email)
--    values ('PASTE-USER-UUID-HERE', 'your-admin-email@example.com');
-- ============================================================================
