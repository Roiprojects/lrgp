
-- Admin users
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT NOT NULL,
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Categories
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  parent_id UUID REFERENCES public.categories(id),
  image TEXT DEFAULT '',
  description TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Products
CREATE TABLE IF NOT EXISTS public.products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT DEFAULT '',
  short_description TEXT DEFAULT '',
  price NUMERIC DEFAULT 0,
  weight TEXT DEFAULT '',
  features TEXT[] DEFAULT '{}',
  category_id UUID REFERENCES public.categories(id),
  subcategory_id UUID REFERENCES public.categories(id),
  main_image TEXT DEFAULT '',
  gallery_images TEXT[] DEFAULT '{}',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  meta_title TEXT DEFAULT '',
  meta_description TEXT DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Banners
CREATE TABLE IF NOT EXISTS public.banners (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL DEFAULT '',
  subtitle TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  link_url TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  page TEXT DEFAULT 'home',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enquiries
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  message TEXT DEFAULT '',
  product_id TEXT DEFAULT '',
  product_name TEXT DEFAULT '',
  product_price TEXT DEFAULT '',
  product_weight TEXT DEFAULT '',
  product_features TEXT[] DEFAULT '{}',
  scheme_id TEXT DEFAULT '',
  enquiry_type TEXT DEFAULT 'general',
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Site settings
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  setting_key TEXT NOT NULL UNIQUE,
  setting_value TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Price settings
CREATE TABLE IF NOT EXISTS public.price_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  gold_price_24k NUMERIC DEFAULT 0,
  gold_price_22k NUMERIC DEFAULT 0,
  gold_price_18k NUMERIC DEFAULT 0,
  silver_price NUMERIC DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Silver categories
CREATE TABLE IF NOT EXISTS public.silver_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  image TEXT DEFAULT '',
  description TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Silver products
CREATE TABLE IF NOT EXISTS public.silver_products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT DEFAULT '',
  short_description TEXT DEFAULT '',
  price NUMERIC DEFAULT 0,
  weight TEXT DEFAULT '',
  features TEXT[] DEFAULT '{}',
  silver_category_id UUID REFERENCES public.silver_categories(id),
  main_image TEXT DEFAULT '',
  gallery_images TEXT[] DEFAULT '{}',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  meta_title TEXT DEFAULT '',
  meta_description TEXT DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Saree categories
CREATE TABLE IF NOT EXISTS public.saree_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  image TEXT DEFAULT '',
  description TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Saree products
CREATE TABLE IF NOT EXISTS public.saree_products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT DEFAULT '',
  short_description TEXT DEFAULT '',
  price NUMERIC DEFAULT 0,
  weight TEXT DEFAULT '',
  features TEXT[] DEFAULT '{}',
  saree_category_id UUID REFERENCES public.saree_categories(id),
  main_image TEXT DEFAULT '',
  gallery_images TEXT[] DEFAULT '{}',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  meta_title TEXT DEFAULT '',
  meta_description TEXT DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Jewelry schemes
CREATE TABLE IF NOT EXISTS public.jewelry_schemes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  image TEXT DEFAULT '',
  features TEXT[] DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Store locations
CREATE TABLE IF NOT EXISTS public.store_locations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  email TEXT DEFAULT '',
  map_url TEXT DEFAULT '',
  image TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Page content
CREATE TABLE IF NOT EXISTS public.page_content (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  page_name TEXT NOT NULL,
  section_name TEXT NOT NULL,
  content JSONB DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.silver_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.silver_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saree_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saree_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jewelry_schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_content ENABLE ROW LEVEL SECURITY;

-- Public read policies
CREATE POLICY "Public read" ON public.admin_users FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.products FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.banners FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.enquiries FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.price_settings FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.silver_categories FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.silver_products FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.saree_categories FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.saree_products FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.jewelry_schemes FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.store_locations FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.page_content FOR SELECT USING (true);

-- Public insert policies (admin CMS, no auth)
CREATE POLICY "Public insert" ON public.admin_users FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert" ON public.categories FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert" ON public.products FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert" ON public.banners FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert" ON public.enquiries FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert" ON public.site_settings FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert" ON public.price_settings FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert" ON public.silver_categories FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert" ON public.silver_products FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert" ON public.saree_categories FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert" ON public.saree_products FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert" ON public.jewelry_schemes FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert" ON public.store_locations FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert" ON public.page_content FOR INSERT WITH CHECK (true);

-- Public update policies
CREATE POLICY "Public update" ON public.admin_users FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Public update" ON public.categories FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Public update" ON public.products FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Public update" ON public.banners FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Public update" ON public.enquiries FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Public update" ON public.site_settings FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Public update" ON public.price_settings FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Public update" ON public.silver_categories FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Public update" ON public.silver_products FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Public update" ON public.saree_categories FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Public update" ON public.saree_products FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Public update" ON public.jewelry_schemes FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Public update" ON public.store_locations FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Public update" ON public.page_content FOR UPDATE USING (true) WITH CHECK (true);

-- Public delete policies
CREATE POLICY "Public delete" ON public.admin_users FOR DELETE USING (true);
CREATE POLICY "Public delete" ON public.categories FOR DELETE USING (true);
CREATE POLICY "Public delete" ON public.products FOR DELETE USING (true);
CREATE POLICY "Public delete" ON public.banners FOR DELETE USING (true);
CREATE POLICY "Public delete" ON public.enquiries FOR DELETE USING (true);
CREATE POLICY "Public delete" ON public.site_settings FOR DELETE USING (true);
CREATE POLICY "Public delete" ON public.price_settings FOR DELETE USING (true);
CREATE POLICY "Public delete" ON public.silver_categories FOR DELETE USING (true);
CREATE POLICY "Public delete" ON public.silver_products FOR DELETE USING (true);
CREATE POLICY "Public delete" ON public.saree_categories FOR DELETE USING (true);
CREATE POLICY "Public delete" ON public.saree_products FOR DELETE USING (true);
CREATE POLICY "Public delete" ON public.jewelry_schemes FOR DELETE USING (true);
CREATE POLICY "Public delete" ON public.store_locations FOR DELETE USING (true);
CREATE POLICY "Public delete" ON public.page_content FOR DELETE USING (true);
