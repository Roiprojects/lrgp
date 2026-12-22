-- Continue with remaining subcategories

-- Studs subcategories (remaining)
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Nellore Studs', 'nellore-studs', 'Traditional Nellore style studs', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'studs';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Chaand Bali', 'chaand-bali', 'Crescent moon shaped earrings', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'studs';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Maatil', 'maatil', 'Traditional maatil earrings', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 3 FROM categories WHERE slug = 'studs';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Antique Jhumka', 'antique-jhumka', 'Traditional antique jhumka', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 4 FROM categories WHERE slug = 'studs';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Baali', 'baali', 'Traditional men baali earrings', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 5 FROM categories WHERE slug = 'studs';

-- Chain subcategories
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Baby Chains', 'baby-chains', 'Delicate chains for babies', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'chain';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Handmade Chains', 'handmade-chains', 'Handcrafted chains for ladies', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'chain';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Ladies Fancy Chains', 'ladies-fancy-chains', 'Fancy chains for ladies', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 3 FROM categories WHERE slug = 'chain';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Hollow Chains', 'hollow-chains', 'Hollow chains for men', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 4 FROM categories WHERE slug = 'chain';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Men Fancy Chains', 'men-fancy-chains', 'Fancy chains for men', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 5 FROM categories WHERE slug = 'chain';

-- Bangles subcategories
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Baby Bangles', 'baby-bangles', 'Delicate bangles for babies', 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'bangles';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Baby Kada', 'baby-kada', 'Traditional kada for babies', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'bangles';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Coorgi Bangle', 'coorgi-bangle', 'Traditional Coorgi bangles', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 3 FROM categories WHERE slug = 'bangles';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Antique Bangle', 'antique-bangle', 'Traditional antique bangles', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 4 FROM categories WHERE slug = 'bangles';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Bombay Bangle', 'bombay-bangle', 'Traditional Bombay bangles', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 5 FROM categories WHERE slug = 'bangles';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Handmade Bangle', 'handmade-bangle', 'Handcrafted bangles', 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 6 FROM categories WHERE slug = 'bangles';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Single Kada', 'single-kada', 'Single kada bangles', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 7 FROM categories WHERE slug = 'bangles';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Singh Kada', 'singh-kada', 'Traditional Singh kada', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 8 FROM categories WHERE slug = 'bangles';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Simha Kada', 'simha-kada', 'Traditional Simha kada', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 9 FROM categories WHERE slug = 'bangles';

-- Pendants subcategories
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Antique Pendants', 'antique-pendants', 'Traditional antique pendants', 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'pendants';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'God Pendants', 'god-pendants', 'Religious god pendants', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'pendants';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Fancy Pendants', 'fancy-pendants', 'Fancy designer pendants', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 3 FROM categories WHERE slug = 'pendants';

-- Bracelets subcategories
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Kids Bracelets', 'kids-bracelets', 'Bracelets for kids', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'bracelets';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Women Bracelets', 'women-bracelets', 'Bracelets for women', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'bracelets';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Men Bracelets', 'men-bracelets', 'Bracelets for men', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 3 FROM categories WHERE slug = 'bracelets';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Unisex Bracelets', 'unisex-bracelets', 'Bracelets for everyone', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 4 FROM categories WHERE slug = 'bracelets';

-- Rings subcategories
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Kids Rings', 'kids-rings', 'Rings for kids', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'rings';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Couples Rings', 'couples-rings', 'Rings for couples', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'rings';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Men Rings', 'men-rings', 'Rings for men', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 3 FROM categories WHERE slug = 'rings';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Women Rings', 'women-rings', 'Rings for women', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 4 FROM categories WHERE slug = 'rings';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Stone Rings', 'stone-rings', 'Rings with precious stones', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 5 FROM categories WHERE slug = 'rings';

-- Mangalsutra subcategories
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Traditional Mangalsutra', 'traditional-mangalsutra', 'Traditional mangalsutra designs', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'mangalsutra';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Modern Mangalsutra', 'modern-mangalsutra', 'Modern mangalsutra designs', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'mangalsutra';

-- 92.5 Silver subcategories
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Silver Articles', 'silver-articles', '92.5% silver articles', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = '925-silver';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Silver Fancy', 'silver-fancy', 'Fancy 92.5% silver jewelry', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = '925-silver';