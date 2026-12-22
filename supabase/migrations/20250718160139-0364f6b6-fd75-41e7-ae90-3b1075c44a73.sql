-- Create store_locations table
CREATE TABLE public.store_locations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  hours JSONB NOT NULL DEFAULT '{"weekdays": "10:00 AM - 8:00 PM", "weekends": "10:00 AM - 9:00 PM", "sunday": "11:00 AM - 7:00 PM"}',
  features TEXT[] DEFAULT '{}',
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.store_locations ENABLE ROW LEVEL SECURITY;

-- Create policies for store locations
CREATE POLICY "Store locations are viewable by everyone" 
ON public.store_locations 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admin can manage store locations" 
ON public.store_locations 
FOR ALL 
USING (true);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_store_locations_updated_at
BEFORE UPDATE ON public.store_locations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert existing store location data
INSERT INTO public.store_locations (name, address, city, state, pincode, phone, email, hours, features, latitude, longitude, sort_order) VALUES 
('Lakshmi R Gold Palace LLP - Main Store', '123, Commercial Street', 'Bangalore', 'Karnataka', '560001', '+91 80 2555 1234', 'main@shrilakshmigold.com', '{"weekdays": "10:00 AM - 8:00 PM", "weekends": "10:00 AM - 9:00 PM", "sunday": "11:00 AM - 7:00 PM"}', '{"Main Showroom", "Custom Jewelry", "Gold Coins", "Repair Services"}', 12.9716, 77.5946, 1),
('Lakshmi R Gold Palace LLP - MG Road', '456, MG Road', 'Bangalore', 'Karnataka', '560001', '+91 80 2555 5678', 'mgroad@shrilakshmigold.com', '{"weekdays": "10:30 AM - 8:30 PM", "weekends": "10:00 AM - 9:00 PM", "sunday": "11:00 AM - 7:00 PM"}', '{"Premium Collection", "Bridal Jewelry", "Diamond Sets"}', 12.9753, 77.6067, 2),
('Lakshmi R Gold Palace LLP - Jayanagar', '789, 4th Block, Jayanagar', 'Bangalore', 'Karnataka', '560011', '+91 80 2555 9012', 'jayanagar@shrilakshmigold.com', '{"weekdays": "10:00 AM - 8:00 PM", "weekends": "10:00 AM - 8:30 PM", "sunday": "11:00 AM - 7:00 PM"}', '{"Traditional Jewelry", "Temple Jewelry", "Silver Items"}', 12.9279, 77.5837, 3);

-- Update price_settings table to include specific gold types
ALTER TABLE public.price_settings ADD COLUMN IF NOT EXISTS gold_type TEXT;
ALTER TABLE public.price_settings ADD COLUMN IF NOT EXISTS description TEXT;

-- Insert default price settings with gold types
INSERT INTO public.price_settings (metal_type, gold_type, price_per_gram, currency, description, last_updated_at) VALUES 
('gold', '24k', 6850, 'INR', '24K Gold Price per gram', now()),
('gold', '22k', 6274, 'INR', '22K Gold Price per gram', now()),
('gold', '18k', 5138, 'INR', '18K Gold Price per gram', now()),
('silver', NULL, 84, 'INR', 'Silver Price per gram', now())
ON CONFLICT (metal_type) DO NOTHING;

-- Update existing banners table to include better SEO fields
ALTER TABLE public.banners ADD COLUMN IF NOT EXISTS alt_text TEXT;
ALTER TABLE public.banners ADD COLUMN IF NOT EXISTS meta_title TEXT;
ALTER TABLE public.banners ADD COLUMN IF NOT EXISTS meta_description TEXT;
ALTER TABLE public.banners ADD COLUMN IF NOT EXISTS priority INTEGER DEFAULT 0;

-- Insert existing banner data
INSERT INTO public.banners (title, subtitle, image_url, alt_text, meta_title, meta_description, page_location, sort_order, priority, is_active) VALUES 
('Special 50% Offer', 'Luxury Jewelry Collection', '/src/assets/banner1.jpg', 'Special 50% Offer - Luxury Jewelry Collection', 'Special Offer on Luxury Jewelry', 'Get 50% off on our premium luxury jewelry collection', 'home', 1, 1, true),
('Amoli Collection', 'Premium Gold Jewelry', '/src/assets/banner2.jpg', 'Amoli Collection - Premium Gold Jewelry', 'Amoli Gold Jewelry Collection', 'Explore our exquisite Amoli collection of premium gold jewelry', 'home', 2, 1, true)
ON CONFLICT (title) DO NOTHING;