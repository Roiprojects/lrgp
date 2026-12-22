

## Plan: Replace Silver Product Images with Uploaded Photos

### Problem
The silver products currently use Unsplash placeholder images. The user wants to replace them with the 6 real product photos they uploaded, and ensure the exact same images display on the homepage, `/silver` page, and mobile views.

### Steps

1. **Copy the 6 uploaded images to `public/lovable-uploads/`** so they have stable URLs:
   - `image-5.png` → Silver pendant necklace
   - `image-6.png` → Silver photo frame
   - `21e307cc...jpg` → Silver glass/tumbler
   - `96b00245...jpg` → Silver plate
   - `2230f530...jpg` → Silver Shiva Linga idol
   - `2e454064...jpg` → Silver Lakshmi coin

2. **Update the database** via SQL migration to set `main_image` for the 8 silver products using these 6 images (2 products will share images from the same category since we have 8 products and 6 images). Also reduce active products to 6 by deactivating the extra 2, OR reuse images for the remaining products.

3. **Verify consistency** -- the code already fetches from the same `silver_products` table with the same query across all 3 views (homepage `SilverCollections`, mobile `MobileSilverCollections`, and `/silver` page). Updating the database images will automatically sync all views.

### Technical Details

- **No code changes needed** -- all three components (`SilverCollections.tsx`, `MobileSilverCollections.tsx`, `Silver.tsx`) already read `product.main_image` from the database. Updating the DB records is sufficient.
- The 6 images will be copied to `public/lovable-uploads/` and referenced as `/lovable-uploads/filename.ext` in the database.
- Products will be updated to match the uploaded images with appropriate names (Silver Pendant Necklace, Silver Photo Frame, Silver Tumbler, Silver Plate, Silver Shiva Linga, Silver Lakshmi Coin).
- The 2 extra products (currently 8 total) will be deactivated so only the 6 with real images are shown.

