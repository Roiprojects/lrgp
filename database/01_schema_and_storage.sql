-- ============================================================================
-- Lakshmi R Gold Palace - Complete PostgreSQL Schema & Storage Buckets
-- Target Database: laksh950_lgp (Pure PostgreSQL 14+ - No Supabase dependency)
-- Idempotent: Safe to run multiple times without losing existing data
-- Note: PostgreSQL 13+ provides gen_random_uuid() natively without superuser extensions
-- ============================================================================

-- ============================================================================
-- 1. CORE & ADMIN TABLES
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  email TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  setting_key TEXT NOT NULL UNIQUE,
  setting_value TEXT NOT NULL DEFAULT '',
  setting_type TEXT NOT NULL DEFAULT 'text',
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.price_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  metal_type TEXT DEFAULT 'gold',
  gold_type TEXT DEFAULT '',
  price_per_gram NUMERIC(12,2) NOT NULL DEFAULT 0,
  gold_price_24k NUMERIC(12,2) DEFAULT 0,
  gold_price_22k NUMERIC(12,2) DEFAULT 0,
  gold_price_18k NUMERIC(12,2) DEFAULT 0,
  silver_price NUMERIC(12,2) DEFAULT 0,
  currency TEXT DEFAULT 'INR',
  auto_update_enabled BOOLEAN NOT NULL DEFAULT false,
  api_source TEXT DEFAULT '',
  description TEXT DEFAULT '',
  last_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.banners (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL DEFAULT '',
  subtitle TEXT DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  link_url TEXT DEFAULT '',
  page TEXT DEFAULT 'home',
  page_location TEXT NOT NULL DEFAULT 'home',
  alt_text TEXT DEFAULT '',
  meta_title TEXT DEFAULT '',
  meta_description TEXT DEFAULT '',
  priority INTEGER DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.page_content (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  page_name TEXT DEFAULT '',
  section_name TEXT DEFAULT '',
  page_slug TEXT DEFAULT '',
  section_type TEXT DEFAULT '',
  title TEXT DEFAULT '',
  subtitle TEXT DEFAULT '',
  content TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  button_text TEXT DEFAULT '',
  button_url TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.store_locations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  state TEXT NOT NULL DEFAULT '',
  pincode TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  map_url TEXT DEFAULT '',
  image TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  gallery_images TEXT[] DEFAULT ARRAY[]::TEXT[],
  hours JSONB NOT NULL DEFAULT '{"weekdays": "10:00 AM - 8:00 PM", "weekends": "10:00 AM - 9:00 PM", "sunday": "11:00 AM - 7:00 PM"}'::JSONB,
  features TEXT[] DEFAULT ARRAY[]::TEXT[],
  latitude NUMERIC(12,8),
  longitude NUMERIC(12,8),
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.jewelry_schemes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT DEFAULT '',
  title TEXT NOT NULL DEFAULT '',
  subtitle TEXT DEFAULT '',
  description TEXT DEFAULT '',
  features TEXT[] DEFAULT ARRAY[]::TEXT[],
  benefits TEXT DEFAULT '',
  duration TEXT DEFAULT '',
  min_amount TEXT DEFAULT '',
  scheme_type TEXT DEFAULT 'savings',
  image TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 2. GOLD JEWELLERY CATALOG
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  image TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  parent_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  price NUMERIC(12,2) DEFAULT 0,
  show_in_premium_collection BOOLEAN NOT NULL DEFAULT false,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT DEFAULT '',
  short_description TEXT DEFAULT '',
  price NUMERIC DEFAULT 0,
  weight TEXT DEFAULT '',
  features TEXT[] DEFAULT ARRAY[]::TEXT[],
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  subcategory_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  sub_subcategory_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  main_image TEXT DEFAULT '',
  gallery_images TEXT[] DEFAULT ARRAY[]::TEXT[],
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  meta_title TEXT DEFAULT '',
  meta_description TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  message TEXT DEFAULT '',
  product_id TEXT DEFAULT '',
  product_name TEXT DEFAULT '',
  product_price TEXT DEFAULT '',
  product_weight TEXT DEFAULT '',
  product_features TEXT[] DEFAULT ARRAY[]::TEXT[],
  scheme_id TEXT DEFAULT '',
  enquiry_type TEXT DEFAULT 'product',
  status TEXT NOT NULL DEFAULT 'new',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 3. SAREE CATALOG
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.saree_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  image TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.saree_products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  short_description TEXT DEFAULT '',
  saree_category_id UUID REFERENCES public.saree_categories(id) ON DELETE SET NULL,
  price NUMERIC(12,2) DEFAULT 0,
  weight TEXT DEFAULT '',
  features TEXT[] DEFAULT ARRAY[]::TEXT[],
  fabric TEXT DEFAULT '',
  color TEXT DEFAULT '',
  pattern TEXT DEFAULT '',
  occasion TEXT DEFAULT '',
  care_instructions TEXT DEFAULT '',
  main_image TEXT DEFAULT '',
  gallery_images TEXT[] DEFAULT ARRAY[]::TEXT[],
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  meta_title TEXT DEFAULT '',
  meta_description TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 4. SILVER CATALOG
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.silver_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  image TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  price NUMERIC(12,2) DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.silver_products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT DEFAULT '',
  short_description TEXT DEFAULT '',
  silver_category_id UUID REFERENCES public.silver_categories(id) ON DELETE SET NULL,
  price NUMERIC DEFAULT 0,
  weight TEXT DEFAULT '',
  purity TEXT DEFAULT '',
  features TEXT[] DEFAULT ARRAY[]::TEXT[],
  main_image TEXT DEFAULT '',
  gallery_images TEXT[] DEFAULT ARRAY[]::TEXT[],
  meta_title TEXT DEFAULT '',
  meta_description TEXT DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 5. FASHION CMS TABLES (Categories, Subcategories, Products, Attributes, Banners, Collections)
-- Using TEXT primary keys with gen_random_uuid()::TEXT default so both UUIDs and semantic IDs work cleanly
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.fashion_categories (
  id TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  gender TEXT DEFAULT 'all',
  parent_id TEXT REFERENCES public.fashion_categories(id) ON DELETE SET NULL,
  image_url TEXT DEFAULT '',
  banner_url TEXT DEFAULT '',
  icon_url TEXT DEFAULT '',
  description TEXT DEFAULT '',
  subcategories TEXT DEFAULT '',
  tagline TEXT DEFAULT '',
  offer_badge TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  show_on_homepage BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  seo_title TEXT DEFAULT '',
  seo_description TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS fashion_categories_slug_unique_idx
  ON public.fashion_categories (LOWER(slug));

CREATE TABLE IF NOT EXISTS public.fashion_subcategories (
  id TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT PRIMARY KEY,
  parent_category_id TEXT REFERENCES public.fashion_categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  image_url TEXT DEFAULT '',
  description TEXT DEFAULT '',
  group_title TEXT DEFAULT 'CLOTHING',
  is_active BOOLEAN NOT NULL DEFAULT true,
  show_on_homepage BOOLEAN NOT NULL DEFAULT false,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  seo_title TEXT DEFAULT '',
  seo_description TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS fashion_subcategories_parent_slug_unique_idx
  ON public.fashion_subcategories (parent_category_id, LOWER(slug));

CREATE TABLE IF NOT EXISTS public.fashion_age_groups (
  id TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS fashion_age_groups_slug_unique_idx
  ON public.fashion_age_groups (LOWER(slug))
  WHERE slug IS NOT NULL AND slug <> '';

CREATE TABLE IF NOT EXISTS public.fashion_sizes (
  id TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT DEFAULT '',
  size_category TEXT NOT NULL DEFAULT 'clothing',
  target_audience TEXT DEFAULT 'all',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS fashion_sizes_cat_name_unique_idx
  ON public.fashion_sizes (LOWER(COALESCE(size_category, 'clothing')), LOWER(name));

CREATE TABLE IF NOT EXISTS public.fashion_colors (
  id TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT DEFAULT '',
  color_code TEXT DEFAULT '#000000',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS fashion_colors_name_unique_idx
  ON public.fashion_colors (LOWER(name));

CREATE UNIQUE INDEX IF NOT EXISTS fashion_colors_code_unique_idx
  ON public.fashion_colors (LOWER(code))
  WHERE code IS NOT NULL AND code <> '';

CREATE TABLE IF NOT EXISTS public.fashion_fabrics (
  id TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS fashion_fabrics_name_unique_idx
  ON public.fashion_fabrics (LOWER(name));

CREATE TABLE IF NOT EXISTS public.fashion_filters (
  id TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT PRIMARY KEY,
  filter_type TEXT NOT NULL,
  filter_name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.fashion_banners (
  id TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  page_slug TEXT NOT NULL,
  title TEXT DEFAULT '',
  subtitle TEXT DEFAULT '',
  image_desktop TEXT NOT NULL DEFAULT '',
  image_tablet TEXT DEFAULT '',
  image_mobile TEXT DEFAULT '',
  cta_text TEXT DEFAULT 'EXPLORE COLLECTION',
  cta_link TEXT DEFAULT '/fashion',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.fashion_collections (
  id TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT DEFAULT '',
  banner_url TEXT DEFAULT '',
  category_id TEXT REFERENCES public.fashion_categories(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.fashion_products (
  id TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  sku TEXT DEFAULT '',
  description TEXT DEFAULT '',
  short_description TEXT DEFAULT '',
  brand_name TEXT DEFAULT 'Lakshmi R Gold Palace',
  product_type TEXT DEFAULT 'Apparel',
  category_id TEXT REFERENCES public.fashion_categories(id) ON DELETE SET NULL,
  subcategory_id TEXT REFERENCES public.fashion_subcategories(id) ON DELETE SET NULL,
  category TEXT DEFAULT '',
  subcategory TEXT DEFAULT '',
  collection_id TEXT DEFAULT '',
  collection_name TEXT DEFAULT '',
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  gender TEXT DEFAULT 'unisex',
  age_group TEXT DEFAULT '',
  size TEXT DEFAULT '',
  color TEXT DEFAULT '',
  fabric TEXT DEFAULT '',
  size_ids TEXT[] DEFAULT ARRAY[]::TEXT[],
  color_ids TEXT[] DEFAULT ARRAY[]::TEXT[],
  fabric_id TEXT DEFAULT '',
  age_group_id TEXT DEFAULT '',
  price NUMERIC(12,2) DEFAULT 0,
  discount NUMERIC(12,2) DEFAULT 0,
  offer_price NUMERIC(12,2) DEFAULT 0,
  discount_percentage NUMERIC(5,2) DEFAULT 0,
  cost_price NUMERIC(12,2),
  tax_info TEXT DEFAULT '',
  stock_quantity INTEGER NOT NULL DEFAULT 10,
  low_stock_threshold INTEGER NOT NULL DEFAULT 3,
  track_inventory BOOLEAN NOT NULL DEFAULT true,
  allow_out_of_stock BOOLEAN NOT NULL DEFAULT true,
  main_image TEXT DEFAULT '',
  gallery_images TEXT[] DEFAULT ARRAY[]::TEXT[],
  variants JSONB DEFAULT '[]'::JSONB,
  color_options JSONB DEFAULT '[]'::JSONB,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_new_arrival BOOLEAN NOT NULL DEFAULT false,
  is_best_seller BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  availability TEXT DEFAULT 'in_stock',
  seo_title TEXT DEFAULT '',
  seo_description TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS fashion_products_slug_unique_idx
  ON public.fashion_products (LOWER(slug))
  WHERE slug IS NOT NULL AND slug <> '';

CREATE UNIQUE INDEX IF NOT EXISTS fashion_products_sku_unique_idx
  ON public.fashion_products (LOWER(sku))
  WHERE sku IS NOT NULL AND sku <> '';

-- ============================================================================
-- 6. POSTGRESQL NATIVE STORAGE BUCKETS & OBJECTS (Replaces Supabase Storage)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.storage_buckets (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  public BOOLEAN NOT NULL DEFAULT true,
  file_size_limit BIGINT NOT NULL DEFAULT 10485760,
  allowed_mime_types TEXT[] DEFAULT ARRAY['image/jpeg','image/png','image/webp','image/gif','image/svg+xml'],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.storage_objects (
  id TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT PRIMARY KEY,
  bucket_id TEXT NOT NULL REFERENCES public.storage_buckets(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  mime_type TEXT NOT NULL DEFAULT 'application/octet-stream',
  size_bytes INTEGER NOT NULL DEFAULT 0,
  content BYTEA NOT NULL,
  metadata JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (bucket_id, name)
);

CREATE INDEX IF NOT EXISTS storage_objects_bucket_name_idx
  ON public.storage_objects (bucket_id, name);

-- Seed all application storage buckets directly in PostgreSQL
INSERT INTO public.storage_buckets (id, name, public, file_size_limit)
VALUES
  ('product-images',  'product-images',  true, 10485760),
  ('admin-images',    'admin-images',    true, 10485760),
  ('scheme-images',   'scheme-images',   true, 10485760),
  ('fashion-images',  'fashion-images',  true, 10485760),
  ('banner-images',   'banner-images',   true, 15728640),
  ('category-images', 'category-images', true, 10485760),
  ('store-images',    'store-images',    true, 10485760)
ON CONFLICT (id) DO NOTHING;

-- Seed default admin account (bcrypt hash generated for initial setup)
INSERT INTO public.admin_users (username, password_hash, email)
VALUES (
  'admin',
  '$2b$10$.pYAGQAPrf6yXb5PGz8jEuHLxyhDgU7je7oSH8ZSIUAaOJFlckFNu',
  'admin@lakshmigoldpalace.com'
)
ON CONFLICT (username) DO NOTHING;
