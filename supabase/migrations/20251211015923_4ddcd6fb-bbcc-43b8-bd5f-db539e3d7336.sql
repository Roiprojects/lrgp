-- Add image_url column to store_locations table
ALTER TABLE store_locations ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Add image_urls for multiple images support (gallery)
ALTER TABLE store_locations ADD COLUMN IF NOT EXISTS gallery_images TEXT[] DEFAULT '{}';

COMMENT ON COLUMN store_locations.image_url IS 'Main store image URL';
COMMENT ON COLUMN store_locations.gallery_images IS 'Additional store images';