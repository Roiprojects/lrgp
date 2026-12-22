-- Add show_in_premium_collection column to categories table
ALTER TABLE public.categories 
ADD COLUMN show_in_premium_collection boolean DEFAULT false;

-- Update existing main categories to show in premium collection
UPDATE public.categories 
SET show_in_premium_collection = true 
WHERE parent_id IS NULL AND is_active = true;

-- Insert/Update realistic category data with brighter images
INSERT INTO public.categories (id, name, slug, description, image_url, parent_id, sort_order, is_active, show_in_premium_collection)
VALUES 
  (gen_random_uuid(), 'Gold Necklaces', 'gold-necklaces', 'Exquisite gold necklaces crafted with precision', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop', NULL, 1, true, true),
  (gen_random_uuid(), 'Diamond Rings', 'diamond-rings', 'Stunning diamond rings for every occasion', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop', NULL, 2, true, true),
  (gen_random_uuid(), 'Traditional Bangles', 'traditional-bangles', 'Classic bangles with modern elegance', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop', NULL, 3, true, true),
  (gen_random_uuid(), 'Bridal Collection', 'bridal-collection', 'Complete bridal jewelry sets', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&h=400&fit=crop', NULL, 4, true, true),
  (gen_random_uuid(), 'Premium Earrings', 'premium-earrings', 'Elegant earrings for sophisticated style', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop', NULL, 5, true, true),
  (gen_random_uuid(), 'Silver Jewelry', 'silver-jewelry', 'Contemporary silver designs', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop', NULL, 6, true, true)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  show_in_premium_collection = EXCLUDED.show_in_premium_collection,
  updated_at = now();