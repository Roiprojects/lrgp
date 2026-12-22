-- Fix security issues and update categories with local image paths

-- Drop the temporary function we created
DROP FUNCTION IF EXISTS upload_category_images();

-- Fix the update_updated_at_column function security issue
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Update main categories with the generated bright images (using local paths for now)
-- These will display from the src/assets folder

-- Update Bangles
UPDATE categories 
SET image_url = '/src/assets/category-bangles-bright.jpg',
    show_in_premium_collection = true,
    is_featured = true
WHERE slug = 'bangles';

-- Update Bridal Set
UPDATE categories 
SET image_url = '/src/assets/category-bridal-bright.jpg',
    show_in_premium_collection = true,
    is_featured = true
WHERE slug = 'bridal-set';

-- Update Haara
UPDATE categories 
SET image_url = '/src/assets/category-haara-bright.jpg',
    show_in_premium_collection = true,
    is_featured = true
WHERE slug = 'haara';

-- Update Necklace
UPDATE categories 
SET image_url = '/src/assets/category-necklace-bright.jpg',
    show_in_premium_collection = true,
    is_featured = true
WHERE slug = 'necklace';

-- Update Chokers
UPDATE categories 
SET image_url = '/src/assets/category-chokers-bright.jpg',
    show_in_premium_collection = true
WHERE slug = 'chokers';

-- Update Studs
UPDATE categories 
SET image_url = '/src/assets/category-studs-bright.jpg',
    show_in_premium_collection = true
WHERE slug = 'studs';

-- Update Rings
UPDATE categories 
SET image_url = '/src/assets/category-rings-bright.jpg',
    show_in_premium_collection = true
WHERE slug = 'rings';

-- Update Pendants
UPDATE categories 
SET image_url = '/src/assets/category-pendants-bright.jpg',
    show_in_premium_collection = true
WHERE slug = 'pendants';

-- Update Silver
UPDATE categories 
SET image_url = '/src/assets/category-silver-bright.jpg',
    show_in_premium_collection = true
WHERE slug = 'silver';