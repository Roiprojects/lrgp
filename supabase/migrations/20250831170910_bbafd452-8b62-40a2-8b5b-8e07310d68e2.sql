-- Create silver_categories table
CREATE TABLE public.silver_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create silver_products table
CREATE TABLE public.silver_products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  short_description TEXT,
  silver_category_id UUID REFERENCES public.silver_categories(id),
  price NUMERIC,
  weight TEXT,
  purity TEXT,
  features TEXT[] DEFAULT '{}',
  main_image TEXT,
  gallery_images TEXT[] DEFAULT '{}',
  meta_title TEXT,
  meta_description TEXT,
  is_featured BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.silver_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.silver_products ENABLE ROW LEVEL SECURITY;

-- Create policies for silver_categories
CREATE POLICY "Silver categories are viewable by everyone" 
ON public.silver_categories 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admin can manage silver categories" 
ON public.silver_categories 
FOR ALL 
USING (true);

-- Create policies for silver_products
CREATE POLICY "Silver products are viewable by everyone" 
ON public.silver_products 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admin can manage silver products" 
ON public.silver_products 
FOR ALL 
USING (true);

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_silver_categories_updated_at
BEFORE UPDATE ON public.silver_categories
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_silver_products_updated_at
BEFORE UPDATE ON public.silver_products
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample silver categories
INSERT INTO public.silver_categories (name, slug, description) VALUES
('Rings', 'rings', 'Beautiful silver rings collection'),
('Necklaces', 'necklaces', 'Elegant silver necklaces'),
('Bracelets', 'bracelets', 'Stylish silver bracelets'),
('Earrings', 'earrings', 'Premium silver earrings'),
('Chains', 'chains', 'Classic silver chains'),
('Bangles', 'bangles', 'Traditional silver bangles');

-- Insert sample silver products
INSERT INTO public.silver_products (name, slug, description, short_description, silver_category_id, price, weight, purity, features) 
SELECT 
  'Silver Ring ' || generate_series,
  'silver-ring-' || generate_series,
  'Beautiful handcrafted silver ring with intricate designs',
  'Handcrafted silver ring',
  (SELECT id FROM public.silver_categories WHERE slug = 'rings' LIMIT 1),
  1500 + (generate_series * 100),
  '5-8 grams',
  '925 Sterling Silver',
  ARRAY['Handcrafted', 'Sterling Silver', 'Antique Finish']
FROM generate_series(1, 3);

INSERT INTO public.silver_products (name, slug, description, short_description, silver_category_id, price, weight, purity, features) 
SELECT 
  'Silver Necklace ' || generate_series,
  'silver-necklace-' || generate_series,
  'Elegant silver necklace perfect for special occasions',
  'Elegant silver necklace',
  (SELECT id FROM public.silver_categories WHERE slug = 'necklaces' LIMIT 1),
  3500 + (generate_series * 200),
  '15-25 grams',
  '925 Sterling Silver',
  ARRAY['Elegant Design', 'Sterling Silver', 'Adjustable']
FROM generate_series(1, 3);