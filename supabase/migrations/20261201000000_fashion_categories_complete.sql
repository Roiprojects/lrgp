-- Complete Fashion Categories Management schema updates
-- Preserves all existing records and adds missing fields safely

ALTER TABLE IF EXISTS public.fashion_categories
  ADD COLUMN IF NOT EXISTS parent_id UUID REFERENCES public.fashion_categories(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS image_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS banner_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS icon_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_on_homepage BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS seo_title TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS seo_description TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS sort_order INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE UNIQUE INDEX IF NOT EXISTS fashion_categories_slug_unique_idx
  ON public.fashion_categories (LOWER(slug));

ALTER TABLE IF EXISTS public.fashion_subcategories
  ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS group_title TEXT DEFAULT 'GENERAL',
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS sort_order INT NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX IF NOT EXISTS fashion_subcategories_parent_slug_unique_idx
  ON public.fashion_subcategories (parent_category_id, LOWER(slug));

ALTER TABLE IF EXISTS public.fashion_products
  ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES public.fashion_categories(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS subcategory_id UUID REFERENCES public.fashion_subcategories(id) ON DELETE SET NULL;
