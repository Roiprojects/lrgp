-- Update main categories with brighter images
-- We'll use the existing storage bucket and update image URLs

-- Update Bangles
UPDATE categories 
SET image_url = 'https://vfchzsadhzpjhhpwhydc.supabase.co/storage/v1/object/public/category-images/bangles-bright.jpg',
    show_in_premium_collection = true,
    is_featured = true
WHERE slug = 'bangles';

-- Update Bridal Set
UPDATE categories 
SET image_url = 'https://vfchzsadhzpjhhpwhydc.supabase.co/storage/v1/object/public/category-images/bridal-bright.jpg',
    show_in_premium_collection = true,
    is_featured = true
WHERE slug = 'bridal-set';

-- Update Haara
UPDATE categories 
SET image_url = 'https://vfchzsadhzpjhhpwhydc.supabase.co/storage/v1/object/public/category-images/haara-bright.jpg',
    show_in_premium_collection = true,
    is_featured = true
WHERE slug = 'haara';

-- Update Necklace
UPDATE categories 
SET image_url = 'https://vfchzsadhzpjhhpwhydc.supabase.co/storage/v1/object/public/category-images/necklace-bright.jpg',
    show_in_premium_collection = true,
    is_featured = true
WHERE slug = 'necklace';

-- Update Chokers
UPDATE categories 
SET image_url = 'https://vfchzsadhzpjhhpwhydc.supabase.co/storage/v1/object/public/category-images/chokers-bright.jpg',
    show_in_premium_collection = true
WHERE slug = 'chokers';

-- Update Studs
UPDATE categories 
SET image_url = 'https://vfchzsadhzpjhhpwhydc.supabase.co/storage/v1/object/public/category-images/studs-bright.jpg',
    show_in_premium_collection = true
WHERE slug = 'studs';

-- Update Rings
UPDATE categories 
SET image_url = 'https://vfchzsadhzpjhhpwhydc.supabase.co/storage/v1/object/public/category-images/rings-bright.jpg',
    show_in_premium_collection = true
WHERE slug = 'rings';

-- Update Pendants
UPDATE categories 
SET image_url = 'https://vfchzsadhzpjhhpwhydc.supabase.co/storage/v1/object/public/category-images/pendants-bright.jpg',
    show_in_premium_collection = true
WHERE slug = 'pendants';

-- Update Silver
UPDATE categories 
SET image_url = 'https://vfchzsadhzpjhhpwhydc.supabase.co/storage/v1/object/public/category-images/silver-bright.jpg',
    show_in_premium_collection = true
WHERE slug = 'silver';