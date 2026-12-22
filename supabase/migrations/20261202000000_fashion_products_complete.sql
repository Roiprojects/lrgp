-- Complete Fashion Products Management Schema Upgrade
-- Safely extends existing public.fashion_products table without modifying or deleting existing records.

ALTER TABLE IF EXISTS public.fashion_products
  ADD COLUMN IF NOT EXISTS short_description TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS brand_name TEXT DEFAULT 'Lakshmi R Gold Palace',
  ADD COLUMN IF NOT EXISTS product_type TEXT DEFAULT 'Apparel',
  ADD COLUMN IF NOT EXISTS category TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS subcategory TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS collection_id TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS collection_name TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS discount_percentage NUMERIC(5,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS cost_price NUMERIC(12,2),
  ADD COLUMN IF NOT EXISTS tax_info TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS stock_quantity INTEGER NOT NULL DEFAULT 10,
  ADD COLUMN IF NOT EXISTS low_stock_threshold INTEGER NOT NULL DEFAULT 3,
  ADD COLUMN IF NOT EXISTS track_inventory BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS allow_out_of_stock BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS is_best_seller BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_new_arrival BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS variants JSONB DEFAULT '[]'::JSONB,
  ADD COLUMN IF NOT EXISTS color_options JSONB DEFAULT '[]'::JSONB,
  ADD COLUMN IF NOT EXISTS seo_title TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS seo_description TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE UNIQUE INDEX IF NOT EXISTS fashion_products_slug_unique_idx
  ON public.fashion_products (LOWER(slug))
  WHERE slug IS NOT NULL AND slug <> '';

CREATE UNIQUE INDEX IF NOT EXISTS fashion_products_sku_unique_idx
  ON public.fashion_products (LOWER(sku))
  WHERE sku IS NOT NULL AND sku <> '';
