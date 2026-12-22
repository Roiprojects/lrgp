-- Complete Fashion Attributes & Filters Management Schema Upgrade
-- Reuses existing fashion_age_groups, fashion_sizes, fashion_colors, fashion_fabrics, and fashion_products tables.

ALTER TABLE IF EXISTS public.fashion_age_groups
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE UNIQUE INDEX IF NOT EXISTS fashion_age_groups_slug_unique_idx
  ON public.fashion_age_groups (LOWER(slug))
  WHERE slug IS NOT NULL AND slug <> '';

ALTER TABLE IF EXISTS public.fashion_sizes
  ADD COLUMN IF NOT EXISTS code TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS size_category TEXT NOT NULL DEFAULT 'clothing',
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE UNIQUE INDEX IF NOT EXISTS fashion_sizes_cat_name_unique_idx
  ON public.fashion_sizes (LOWER(COALESCE(size_category, 'clothing')), LOWER(name));

ALTER TABLE IF EXISTS public.fashion_colors
  ADD COLUMN IF NOT EXISTS code TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE UNIQUE INDEX IF NOT EXISTS fashion_colors_name_unique_idx
  ON public.fashion_colors (LOWER(name));

CREATE UNIQUE INDEX IF NOT EXISTS fashion_colors_code_unique_idx
  ON public.fashion_colors (LOWER(code))
  WHERE code IS NOT NULL AND code <> '';

ALTER TABLE IF EXISTS public.fashion_fabrics
  ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE UNIQUE INDEX IF NOT EXISTS fashion_fabrics_name_unique_idx
  ON public.fashion_fabrics (LOWER(name));

ALTER TABLE IF EXISTS public.fashion_products
  ADD COLUMN IF NOT EXISTS size_ids TEXT[] DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS color_ids TEXT[] DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS fabric_id TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS age_group_id TEXT DEFAULT '';
