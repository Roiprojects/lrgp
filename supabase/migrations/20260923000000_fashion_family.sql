-- Migration for Fashion & Family Department

CREATE TABLE IF NOT EXISTS public.fashion_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  gender TEXT DEFAULT 'all', -- 'men', 'women', 'kids', 'baby', 'unisex', 'all'
  parent_id UUID REFERENCES public.fashion_categories(id) ON DELETE CASCADE,
  image_url TEXT DEFAULT '',
  description TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.fashion_products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT DEFAULT '',
  category_id UUID REFERENCES public.fashion_categories(id) ON DELETE SET NULL,
  subcategory_id UUID REFERENCES public.fashion_categories(id) ON DELETE SET NULL,
  gender TEXT DEFAULT 'unisex',
  age_group TEXT DEFAULT '', -- '0-1M', '1-3M', '3-6M', '6-9M', '9-12M', '1+ Year', 'all'
  size TEXT DEFAULT '', -- 'S', 'M', 'L', 'XL', 'XXL', 'Free Size', etc.
  sku TEXT DEFAULT '',
  price NUMERIC DEFAULT 0,
  discount NUMERIC DEFAULT 0,
  main_image TEXT DEFAULT '',
  gallery_images TEXT[] DEFAULT '{}',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  availability TEXT DEFAULT 'in_stock', -- 'in_stock', 'out_of_stock'
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
