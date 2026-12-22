-- Add is_featured column to categories table for individual featured categories
ALTER TABLE public.categories 
ADD COLUMN IF NOT EXISTS is_featured boolean DEFAULT false;

-- Update some existing categories to be featured for demonstration
UPDATE public.categories 
SET is_featured = true 
WHERE slug IN ('haara', 'necklace', 'bridal-set', 'bangles') 
AND parent_id IS NULL;