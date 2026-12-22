-- Update category data with new brighter images
UPDATE public.categories 
SET image_url = 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80'
WHERE slug = 'gold-necklaces';

UPDATE public.categories 
SET image_url = 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80'
WHERE slug = 'diamond-rings';

UPDATE public.categories 
SET image_url = 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80'
WHERE slug = 'traditional-bangles';

UPDATE public.categories 
SET image_url = 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&h=400&fit=crop&crop=center&auto=format&q=80'
WHERE slug = 'bridal-collection';

UPDATE public.categories 
SET image_url = 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop&crop=center&auto=format&q=80'
WHERE slug = 'premium-earrings';

UPDATE public.categories 
SET image_url = 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80'
WHERE slug = 'silver-jewelry';

-- Also update any existing categories from the static assets to be brighter
UPDATE public.categories 
SET image_url = 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80'
WHERE name ILIKE '%necklace%' AND image_url IS NOT NULL;

UPDATE public.categories 
SET image_url = 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80'
WHERE name ILIKE '%ring%' AND image_url IS NOT NULL;

UPDATE public.categories 
SET image_url = 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80'
WHERE name ILIKE '%bangle%' AND image_url IS NOT NULL;

UPDATE public.categories 
SET image_url = 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop&crop=center&auto=format&q=80'
WHERE name ILIKE '%earring%' AND image_url IS NOT NULL;

UPDATE public.categories 
SET image_url = 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&h=400&fit=crop&crop=center&auto=format&q=80'
WHERE name ILIKE '%bridal%' AND image_url IS NOT NULL;

UPDATE public.categories 
SET image_url = 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80'
WHERE name ILIKE '%silver%' AND image_url IS NOT NULL;