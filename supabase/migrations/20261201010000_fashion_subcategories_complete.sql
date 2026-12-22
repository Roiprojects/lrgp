-- Complete Fashion Subcategories Management schema updates
-- Safely adds image, homepage visibility, featured flag, SEO metadata, and unique constraints without overwriting existing records

ALTER TABLE IF EXISTS public.fashion_subcategories
  ADD COLUMN IF NOT EXISTS image_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS group_title TEXT DEFAULT 'CLOTHING',
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_on_homepage BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS seo_title TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS seo_description TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS sort_order INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE UNIQUE INDEX IF NOT EXISTS fashion_subcategories_parent_slug_unique_idx
  ON public.fashion_subcategories (parent_category_id, LOWER(slug));
