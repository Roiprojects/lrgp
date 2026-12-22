-- Full Migration for Dynamic Fashion & Family CMS

-- 1. Fashion Categories Extension
CREATE TABLE IF NOT EXISTS public.fashion_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  gender TEXT DEFAULT 'all',
  parent_id UUID REFERENCES public.fashion_categories(id) ON DELETE CASCADE,
  image_url TEXT DEFAULT '',
  banner_url TEXT DEFAULT '',
  icon_url TEXT DEFAULT '',
  description TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  seo_title TEXT DEFAULT '',
  seo_description TEXT DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Fashion Subcategories Table
CREATE TABLE IF NOT EXISTS public.fashion_subcategories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  parent_category_id UUID REFERENCES public.fashion_categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT DEFAULT '',
  group_title TEXT DEFAULT 'GENERAL',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Fashion Age Groups
CREATE TABLE IF NOT EXISTS public.fashion_age_groups (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Fashion Sizes
CREATE TABLE IF NOT EXISTS public.fashion_sizes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  target_audience TEXT DEFAULT 'all', -- 'men', 'women', 'kids', 'baby', 'all'
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Fashion Colors
CREATE TABLE IF NOT EXISTS public.fashion_colors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  color_code TEXT DEFAULT '#000000',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Fashion Fabrics
CREATE TABLE IF NOT EXISTS public.fashion_fabrics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. Fashion Filters
CREATE TABLE IF NOT EXISTS public.fashion_filters (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  filter_type TEXT NOT NULL, -- 'gender', 'age', 'size', 'color', 'fabric', 'price', 'occasion'
  filter_name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Fashion Banners
CREATE TABLE IF NOT EXISTS public.fashion_banners (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  page_slug TEXT NOT NULL, -- 'fashion', 'men', 'women', 'kids', 'baby', 'sarees', 'accessories'
  title TEXT DEFAULT '',
  subtitle TEXT DEFAULT '',
  image_desktop TEXT NOT NULL,
  image_tablet TEXT DEFAULT '',
  image_mobile TEXT DEFAULT '',
  cta_text TEXT DEFAULT 'EXPLORE COLLECTION',
  cta_link TEXT DEFAULT '/fashion',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. Fashion Products Extension
CREATE TABLE IF NOT EXISTS public.fashion_products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  sku TEXT DEFAULT '',
  description TEXT DEFAULT '',
  short_description TEXT DEFAULT '',
  category_id UUID REFERENCES public.fashion_categories(id) ON DELETE SET NULL,
  subcategory_id UUID REFERENCES public.fashion_subcategories(id) ON DELETE SET NULL,
  gender TEXT DEFAULT 'unisex',
  age_group TEXT DEFAULT '',
  size TEXT DEFAULT '',
  color TEXT DEFAULT '',
  fabric TEXT DEFAULT '',
  price NUMERIC DEFAULT 0,
  discount NUMERIC DEFAULT 0,
  offer_price NUMERIC DEFAULT 0,
  main_image TEXT DEFAULT '',
  gallery_images TEXT[] DEFAULT '{}',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_new_arrival BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  availability TEXT DEFAULT 'in_stock',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 10. Fashion Collections
CREATE TABLE IF NOT EXISTS public.fashion_collections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT DEFAULT '',
  banner_url TEXT DEFAULT '',
  category_id UUID REFERENCES public.fashion_categories(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
