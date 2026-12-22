
-- categories: add is_featured
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false;

-- banners: add page_location, alt_text, meta_title, meta_description, priority
ALTER TABLE public.banners ADD COLUMN IF NOT EXISTS page_location TEXT DEFAULT 'home';
ALTER TABLE public.banners ADD COLUMN IF NOT EXISTS alt_text TEXT DEFAULT '';
ALTER TABLE public.banners ADD COLUMN IF NOT EXISTS meta_title TEXT DEFAULT '';
ALTER TABLE public.banners ADD COLUMN IF NOT EXISTS meta_description TEXT DEFAULT '';
ALTER TABLE public.banners ADD COLUMN IF NOT EXISTS priority INT DEFAULT 0;

-- enquiries: add notes, updated_at
ALTER TABLE public.enquiries ADD COLUMN IF NOT EXISTS notes TEXT DEFAULT '';
ALTER TABLE public.enquiries ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- site_settings: add setting_type, description
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS setting_type TEXT DEFAULT 'text';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '';

-- price_settings: add metal_type, price_per_gram, currency, auto_update_enabled, api_source, last_updated_at, gold_type, description
ALTER TABLE public.price_settings ADD COLUMN IF NOT EXISTS metal_type TEXT DEFAULT '';
ALTER TABLE public.price_settings ADD COLUMN IF NOT EXISTS gold_type TEXT DEFAULT '';
ALTER TABLE public.price_settings ADD COLUMN IF NOT EXISTS price_per_gram NUMERIC DEFAULT 0;
ALTER TABLE public.price_settings ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'INR';
ALTER TABLE public.price_settings ADD COLUMN IF NOT EXISTS auto_update_enabled BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.price_settings ADD COLUMN IF NOT EXISTS api_source TEXT DEFAULT '';
ALTER TABLE public.price_settings ADD COLUMN IF NOT EXISTS last_updated_at TIMESTAMPTZ NOT NULL DEFAULT now();
ALTER TABLE public.price_settings ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '';

-- store_locations: add city, state, pincode, hours, latitude, longitude, features, image_url, gallery_images
ALTER TABLE public.store_locations ADD COLUMN IF NOT EXISTS city TEXT DEFAULT '';
ALTER TABLE public.store_locations ADD COLUMN IF NOT EXISTS state TEXT DEFAULT '';
ALTER TABLE public.store_locations ADD COLUMN IF NOT EXISTS pincode TEXT DEFAULT '';
ALTER TABLE public.store_locations ADD COLUMN IF NOT EXISTS hours JSONB DEFAULT '{}';
ALTER TABLE public.store_locations ADD COLUMN IF NOT EXISTS latitude NUMERIC DEFAULT 0;
ALTER TABLE public.store_locations ADD COLUMN IF NOT EXISTS longitude NUMERIC DEFAULT 0;
ALTER TABLE public.store_locations ADD COLUMN IF NOT EXISTS features TEXT[] DEFAULT '{}';
ALTER TABLE public.store_locations ADD COLUMN IF NOT EXISTS image_url TEXT DEFAULT '';
ALTER TABLE public.store_locations ADD COLUMN IF NOT EXISTS gallery_images TEXT[] DEFAULT '{}';

-- silver_categories: add image_url
ALTER TABLE public.silver_categories ADD COLUMN IF NOT EXISTS image_url TEXT DEFAULT '';

-- saree_categories: add updated_at
ALTER TABLE public.saree_categories ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- saree_products: add updated_at
ALTER TABLE public.saree_products ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- page_content: add page_slug, section_type, title, subtitle, image_url, button_text, button_url
ALTER TABLE public.page_content ADD COLUMN IF NOT EXISTS page_slug TEXT DEFAULT '';
ALTER TABLE public.page_content ADD COLUMN IF NOT EXISTS section_type TEXT DEFAULT '';
ALTER TABLE public.page_content ADD COLUMN IF NOT EXISTS title TEXT DEFAULT '';
ALTER TABLE public.page_content ADD COLUMN IF NOT EXISTS subtitle TEXT DEFAULT '';
ALTER TABLE public.page_content ADD COLUMN IF NOT EXISTS image_url TEXT DEFAULT '';
ALTER TABLE public.page_content ADD COLUMN IF NOT EXISTS button_text TEXT DEFAULT '';
ALTER TABLE public.page_content ADD COLUMN IF NOT EXISTS button_url TEXT DEFAULT '';
ALTER TABLE public.page_content ADD COLUMN IF NOT EXISTS sort_order INT NOT NULL DEFAULT 0;
