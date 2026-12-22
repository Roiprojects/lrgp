
-- Add missing columns to categories
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS image_url TEXT DEFAULT '';
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS show_in_premium_collection BOOLEAN NOT NULL DEFAULT false;

-- Add missing columns to saree_products
ALTER TABLE public.saree_products ADD COLUMN IF NOT EXISTS fabric TEXT DEFAULT '';
ALTER TABLE public.saree_products ADD COLUMN IF NOT EXISTS color TEXT DEFAULT '';
ALTER TABLE public.saree_products ADD COLUMN IF NOT EXISTS pattern TEXT DEFAULT '';
ALTER TABLE public.saree_products ADD COLUMN IF NOT EXISTS occasion TEXT DEFAULT '';
ALTER TABLE public.saree_products ADD COLUMN IF NOT EXISTS care_instructions TEXT DEFAULT '';

-- Add missing columns to silver_products
ALTER TABLE public.silver_products ADD COLUMN IF NOT EXISTS purity TEXT DEFAULT '';

-- Add missing columns to saree_categories
ALTER TABLE public.saree_categories ADD COLUMN IF NOT EXISTS image_url TEXT DEFAULT '';

-- Add missing columns to jewelry_schemes
ALTER TABLE public.jewelry_schemes ADD COLUMN IF NOT EXISTS title TEXT DEFAULT '';
ALTER TABLE public.jewelry_schemes ADD COLUMN IF NOT EXISTS subtitle TEXT DEFAULT '';
ALTER TABLE public.jewelry_schemes ADD COLUMN IF NOT EXISTS benefits TEXT DEFAULT '';
ALTER TABLE public.jewelry_schemes ADD COLUMN IF NOT EXISTS duration TEXT DEFAULT '';
ALTER TABLE public.jewelry_schemes ADD COLUMN IF NOT EXISTS min_amount TEXT DEFAULT '';
ALTER TABLE public.jewelry_schemes ADD COLUMN IF NOT EXISTS scheme_type TEXT DEFAULT '';
ALTER TABLE public.jewelry_schemes ADD COLUMN IF NOT EXISTS image_url TEXT DEFAULT '';
