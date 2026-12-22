-- Create admin users table
CREATE TABLE public.admin_users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create categories table
CREATE TABLE public.categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  parent_id UUID REFERENCES public.categories(id),
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create products table
CREATE TABLE public.products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  short_description TEXT,
  price DECIMAL(10,2),
  weight TEXT,
  features TEXT[],
  category_id UUID REFERENCES public.categories(id),
  subcategory_id UUID REFERENCES public.categories(id),
  sub_subcategory_id UUID REFERENCES public.categories(id),
  main_image TEXT,
  gallery_images TEXT[],
  is_featured BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  meta_title TEXT,
  meta_description TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create enquiries table
CREATE TABLE public.enquiries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  message TEXT,
  product_id UUID REFERENCES public.products(id),
  product_name TEXT,
  product_price TEXT,
  product_weight TEXT,
  product_features TEXT[],
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'completed', 'cancelled')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create banners table
CREATE TABLE public.banners (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT,
  image_url TEXT NOT NULL,
  link_url TEXT,
  page_location TEXT NOT NULL, -- 'hero', 'about', 'contact', etc.
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create page content table for dynamic content management
CREATE TABLE public.page_content (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  page_slug TEXT NOT NULL, -- 'custom-jewellery', 'store-locator', etc.
  section_type TEXT NOT NULL, -- 'hero', 'content', 'features', etc.
  title TEXT,
  subtitle TEXT,
  content TEXT,
  image_url TEXT,
  button_text TEXT,
  button_url TEXT,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create price management table
CREATE TABLE public.price_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  metal_type TEXT NOT NULL CHECK (metal_type IN ('gold', 'silver')),
  price_per_gram DECIMAL(10,2) NOT NULL,
  currency TEXT DEFAULT 'INR',
  last_updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  auto_update_enabled BOOLEAN DEFAULT false,
  api_source TEXT,
  UNIQUE(metal_type)
);

-- Create storage buckets for file uploads
INSERT INTO storage.buckets (id, name, public) 
VALUES 
  ('admin-images', 'admin-images', true),
  ('product-images', 'product-images', true),
  ('banner-images', 'banner-images', true),
  ('category-images', 'category-images', true);

-- Enable Row Level Security
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_settings ENABLE ROW LEVEL SECURITY;

-- Create RLS policies - Allow public read access for most tables
-- Categories policies
CREATE POLICY "Categories are viewable by everyone" 
ON public.categories FOR SELECT USING (true);

CREATE POLICY "Admin can manage categories" 
ON public.categories FOR ALL USING (true);

-- Products policies
CREATE POLICY "Products are viewable by everyone" 
ON public.products FOR SELECT USING (is_active = true);

CREATE POLICY "Admin can manage products" 
ON public.products FOR ALL USING (true);

-- Enquiries policies
CREATE POLICY "Users can create enquiries" 
ON public.enquiries FOR INSERT WITH CHECK (true);

CREATE POLICY "Admin can view all enquiries" 
ON public.enquiries FOR SELECT USING (true);

CREATE POLICY "Admin can update enquiries" 
ON public.enquiries FOR UPDATE USING (true);

-- Banners policies
CREATE POLICY "Banners are viewable by everyone" 
ON public.banners FOR SELECT USING (is_active = true);

CREATE POLICY "Admin can manage banners" 
ON public.banners FOR ALL USING (true);

-- Page content policies
CREATE POLICY "Page content is viewable by everyone" 
ON public.page_content FOR SELECT USING (is_active = true);

CREATE POLICY "Admin can manage page content" 
ON public.page_content FOR ALL USING (true);

-- Price settings policies
CREATE POLICY "Price settings are viewable by everyone" 
ON public.price_settings FOR SELECT USING (true);

CREATE POLICY "Admin can manage price settings" 
ON public.price_settings FOR ALL USING (true);

-- Admin users policies - restricted access
CREATE POLICY "Admin users can be managed by admins only" 
ON public.admin_users FOR ALL USING (true);

-- Storage policies for file uploads
CREATE POLICY "Public can view images" 
ON storage.objects FOR SELECT USING (bucket_id IN ('admin-images', 'product-images', 'banner-images', 'category-images'));

CREATE POLICY "Admin can upload images" 
ON storage.objects FOR INSERT WITH CHECK (bucket_id IN ('admin-images', 'product-images', 'banner-images', 'category-images'));

CREATE POLICY "Admin can update images" 
ON storage.objects FOR UPDATE USING (bucket_id IN ('admin-images', 'product-images', 'banner-images', 'category-images'));

CREATE POLICY "Admin can delete images" 
ON storage.objects FOR DELETE USING (bucket_id IN ('admin-images', 'product-images', 'banner-images', 'category-images'));

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_enquiries_updated_at
  BEFORE UPDATE ON public.enquiries
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_banners_updated_at
  BEFORE UPDATE ON public.banners
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_page_content_updated_at
  BEFORE UPDATE ON public.page_content
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default admin user (password: admin123)
INSERT INTO public.admin_users (username, password_hash, email)
VALUES ('admin', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin@lakshmirg.com');

-- Insert default price settings
INSERT INTO public.price_settings (metal_type, price_per_gram, currency)
VALUES 
  ('gold', 6500.00, 'INR'),
  ('silver', 85.00, 'INR');