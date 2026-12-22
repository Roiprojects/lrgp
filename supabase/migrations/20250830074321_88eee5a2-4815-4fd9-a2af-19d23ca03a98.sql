-- Create a separate table for saree categories to better organize them
CREATE TABLE public.saree_categories (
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

-- Enable RLS
ALTER TABLE public.saree_categories ENABLE ROW LEVEL SECURITY;

-- Create policies for saree_categories
CREATE POLICY "Saree categories are viewable by everyone" 
ON public.saree_categories 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admin can manage saree categories" 
ON public.saree_categories 
FOR ALL 
USING (true);

-- Create a table for saree products
CREATE TABLE public.saree_products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  short_description TEXT,
  saree_category_id UUID REFERENCES public.saree_categories(id),
  price NUMERIC,
  fabric TEXT,
  color TEXT,
  pattern TEXT,
  occasion TEXT,
  care_instructions TEXT,
  main_image TEXT,
  gallery_images TEXT[],
  is_featured BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  meta_title TEXT,
  meta_description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.saree_products ENABLE ROW LEVEL SECURITY;

-- Create policies for saree_products
CREATE POLICY "Saree products are viewable by everyone" 
ON public.saree_products 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admin can manage saree products" 
ON public.saree_products 
FOR ALL 
USING (true);

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_saree_categories_updated_at
  BEFORE UPDATE ON public.saree_categories
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_saree_products_updated_at
  BEFORE UPDATE ON public.saree_products
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert some sample saree categories
INSERT INTO public.saree_categories (name, slug, description, sort_order) VALUES
('Silk Sarees', 'silk-sarees', 'Premium silk sarees for special occasions', 1),
('Cotton Sarees', 'cotton-sarees', 'Comfortable cotton sarees for daily wear', 2),
('Designer Sarees', 'designer-sarees', 'Elegant designer sarees with modern patterns', 3),
('Wedding Sarees', 'wedding-sarees', 'Traditional wedding sarees for the special day', 4),
('Party Wear Sarees', 'party-wear-sarees', 'Glamorous sarees perfect for parties and events', 5);

-- Insert some sample saree products
INSERT INTO public.saree_products (
  name, slug, description, short_description, saree_category_id, price, fabric, color, pattern, occasion,
  care_instructions, is_featured, sort_order
) VALUES
(
  'Royal Banarasi Silk Saree',
  'royal-banarasi-silk-saree',
  'Exquisite Banarasi silk saree with intricate gold zari work. Perfect for weddings and special occasions. Features traditional motifs and rich texture.',
  'Premium Banarasi silk saree with gold zari work',
  (SELECT id FROM public.saree_categories WHERE slug = 'silk-sarees'),
  45000,
  'Pure Silk',
  'Deep Red',
  'Traditional Zari',
  'Wedding, Festival',
  'Dry clean only. Store in cotton bag.',
  true,
  1
),
(
  'Elegant Cotton Handloom Saree',
  'elegant-cotton-handloom-saree',
  'Beautiful handwoven cotton saree with traditional border design. Comfortable for daily wear with a touch of elegance.',
  'Handwoven cotton saree with traditional border',
  (SELECT id FROM public.saree_categories WHERE slug = 'cotton-sarees'),
  8500,
  'Cotton',
  'Sky Blue',
  'Handloom Weave',
  'Casual, Office',
  'Machine wash gentle. Iron while damp.',
  true,
  2
),
(
  'Contemporary Designer Saree',
  'contemporary-designer-saree',
  'Modern designer saree with contemporary prints and embellishments. Perfect blend of traditional and modern aesthetics.',
  'Modern designer saree with contemporary styling',
  (SELECT id FROM public.saree_categories WHERE slug = 'designer-sarees'),
  25000,
  'Georgette',
  'Emerald Green',
  'Floral Print',
  'Party, Evening',
  'Dry clean recommended.',
  true,
  3
);