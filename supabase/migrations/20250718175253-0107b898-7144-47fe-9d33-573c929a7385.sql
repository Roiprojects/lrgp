-- Clear existing categories and products
DELETE FROM products;
DELETE FROM categories;

-- Insert 12 main categories with realistic images
INSERT INTO categories (name, slug, description, image_url, is_active, sort_order, show_in_premium_collection) VALUES
('Haara', 'haara', 'Traditional Indian long necklaces with intricate designs', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', true, 1, true),
('Necklace', 'necklace', 'Beautiful necklaces for various occasions', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', true, 2, true),
('Chokers', 'chokers', 'Elegant choker necklaces that sit close to the neck', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', true, 3, true),
('Bridal Set', 'bridal-set', 'Complete bridal jewelry collections', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&h=400&fit=crop&crop=center&auto=format&q=80', true, 4, true),
('Studs', 'studs', 'Classic and contemporary stud earrings', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', true, 5, true),
('Chain', 'chain', 'Gold and silver chains for all ages', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400&h=400&fit=crop&crop=center&auto=format&q=80', true, 6, true),
('Bangles', 'bangles', 'Traditional and modern bangles', 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=400&h=400&fit=crop&crop=center&auto=format&q=80', true, 7, true),
('Pendants', 'pendants', 'Beautiful pendants for chains and necklaces', 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=400&h=400&fit=crop&crop=center&auto=format&q=80', true, 8, true),
('Bracelets', 'bracelets', 'Stylish bracelets for all occasions', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400&h=400&fit=crop&crop=center&auto=format&q=80', true, 9, false),
('Rings', 'rings', 'Beautiful rings for every occasion', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', true, 10, false),
('Mangalsutra', 'mangalsutra', 'Sacred necklaces for married women', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', true, 11, false),
('92.5 Silver', '925-silver', 'Pure 92.5% silver jewelry collection', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', true, 12, false);

-- Insert subcategories for Haara
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Micro Antique Haara', 'micro-antique-haara', 'Intricate micro antique work haara', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'haara';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Bombay Haara', 'bombay-haara', 'Traditional Bombay style haara', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'haara';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Electroforming Gundu Haara', 'electroforming-gundu-haara', 'Modern electroforming gundu haara', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 3 FROM categories WHERE slug = 'haara';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Beads Hara', 'beads-hara', 'Beautiful beads haara collection', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 4 FROM categories WHERE slug = 'haara';

-- Insert subcategories for Necklace
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Micro Antique Necklace', 'micro-antique-necklace', 'Intricate micro antique necklaces', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'necklace';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Bombay Necklace', 'bombay-necklace', 'Traditional Bombay style necklaces', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'necklace';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Electroforming Necklace', 'electroforming-necklace', 'Modern electroforming necklaces', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 3 FROM categories WHERE slug = 'necklace';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Beads Necklace', 'beads-necklace', 'Beautiful beads necklace collection', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 4 FROM categories WHERE slug = 'necklace';

-- Insert subcategories for Chokers
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Fancy Chokers', 'fancy-chokers', 'Elegant fancy choker designs', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'chokers';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Micro Nakas Chokers', 'micro-nakas-chokers', 'Intricate micro nakas chokers', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'chokers';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Antique Chokers', 'antique-chokers', 'Traditional antique chokers', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 3 FROM categories WHERE slug = 'chokers';

-- Insert subcategories for Bridal Set
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Maangtika', 'maangtika', 'Traditional forehead jewelry', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'bridal-set';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Necklace Haara', 'necklace-haara', 'Bridal necklace and haara sets', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'bridal-set';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Bangles', 'bridal-bangles', 'Bridal bangles collection', 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 3 FROM categories WHERE slug = 'bridal-set';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Jhumka', 'jhumka', 'Traditional jhumka earrings', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 4 FROM categories WHERE slug = 'bridal-set';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Dabu', 'dabu', 'Traditional dabu jewelry', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 5 FROM categories WHERE slug = 'bridal-set';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Baju Bandi', 'baju-bandi', 'Traditional arm jewelry', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 6 FROM categories WHERE slug = 'bridal-set';

-- Insert subcategories for Studs (Kids)
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Kids Mura', 'kids-mura', 'Traditional kids mura studs', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'studs';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Kids Small Studs', 'kids-small-studs', 'Small studs for kids', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'studs';

-- Insert subcategories for Studs (Women)
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Nellore Studs', 'nellore-studs', 'Traditional Nellore style studs', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 3 FROM categories WHERE slug = 'studs';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Chaand Bali', 'chaand-bali', 'Crescent moon shaped earrings', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 4 FROM categories WHERE slug = 'studs';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Maatil', 'maatil', 'Traditional maatil earrings', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 5 FROM categories WHERE slug = 'studs';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Antique Jhumka', 'antique-jhumka', 'Traditional antique jhumka', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 6 FROM categories WHERE slug = 'studs';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Ramleela', 'ramleela', 'Traditional ramleela earrings', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 7 FROM categories WHERE slug = 'studs';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Antique Tops', 'antique-tops', 'Traditional antique tops', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 8 FROM categories WHERE slug = 'studs';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Gundu Drops', 'gundu-drops', 'Round drop earrings', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 9 FROM categories WHERE slug = 'studs';

-- Insert subcategories for Studs (Men)
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Baali', 'baali', 'Traditional men baali earrings', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 10 FROM categories WHERE slug = 'studs';

-- Insert subcategories for Chain (Kids)
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Baby Chains', 'baby-chains', 'Delicate chains for babies', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'chain';

-- Insert subcategories for Chain (Ladies)
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Handmade Chains', 'handmade-chains', 'Handcrafted chains for ladies', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'chain';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Ladies Fancy Chains', 'ladies-fancy-chains', 'Fancy chains for ladies', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 3 FROM categories WHERE slug = 'chain';

-- Insert subcategories for Chain (Men)
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Hollow Chains', 'hollow-chains', 'Hollow chains for men', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 4 FROM categories WHERE slug = 'chain';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Men Fancy Chains', 'men-fancy-chains', 'Fancy chains for men', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 5 FROM categories WHERE slug = 'chain';

-- Insert subcategories for Bangles (Kids)
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Baby Bangles', 'baby-bangles', 'Delicate bangles for babies', 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'bangles';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Baby Kada', 'baby-kada', 'Traditional kada for babies', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'bangles';

-- Insert subcategories for Bangles (Ladies)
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

-- Insert subcategories for Bangles (Men)
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Singh Kada', 'singh-kada', 'Traditional Singh kada', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 8 FROM categories WHERE slug = 'bangles';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Simha Kada', 'simha-kada', 'Traditional Simha kada', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 9 FROM categories WHERE slug = 'bangles';

-- Insert subcategories for Pendants
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Antique Pendants', 'antique-pendants', 'Traditional antique pendants', 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'pendants';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'God Pendants', 'god-pendants', 'Religious god pendants', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'pendants';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Fancy Pendants', 'fancy-pendants', 'Fancy designer pendants', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 3 FROM categories WHERE slug = 'pendants';

-- Insert subcategories for Bracelets
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Kids Bracelets', 'kids-bracelets', 'Bracelets for kids', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'bracelets';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Women Bracelets', 'women-bracelets', 'Bracelets for women', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'bracelets';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Men Bracelets', 'men-bracelets', 'Bracelets for men', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 3 FROM categories WHERE slug = 'bracelets';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Unisex Bracelets', 'unisex-bracelets', 'Bracelets for everyone', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 4 FROM categories WHERE slug = 'bracelets';

-- Insert subcategories for Rings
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

-- Insert subcategories for Mangalsutra
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Traditional Mangalsutra', 'traditional-mangalsutra', 'Traditional mangalsutra designs', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'mangalsutra';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Modern Mangalsutra', 'modern-mangalsutra', 'Modern mangalsutra designs', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'mangalsutra';

-- Insert subcategories for 92.5 Silver
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Silver Articles', 'silver-articles', '92.5% silver articles', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = '925-silver';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Silver Fancy', 'silver-fancy', 'Fancy 92.5% silver jewelry', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = '925-silver';

-- Now insert sample products for each subcategory (2 products per subcategory)
-- Products for Micro Antique Haara
INSERT INTO products (name, slug, description, short_description, price, main_image, gallery_images, features, weight, category_id, subcategory_id, is_active, is_featured, sort_order, meta_title, meta_description)
SELECT 
    'Elegant Micro Antique Haara',
    'elegant-micro-antique-haara',
    'Exquisite micro antique work haara with intricate traditional patterns. This piece showcases the finest craftsmanship with detailed micro work that highlights the beauty of traditional Indian jewelry.',
    'Beautiful micro antique haara with traditional patterns',
    45000,
    'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80',
    ARRAY['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80'],
    ARRAY['22K Gold', 'Micro Antique Work', 'Traditional Design', 'Handcrafted'],
    '35g',
    main_cat.id,
    sub_cat.id,
    true,
    true,
    1,
    'Elegant Micro Antique Haara - Traditional Gold Jewelry',
    'Beautiful micro antique haara with intricate traditional patterns. Premium quality 22K gold jewelry.'
FROM categories main_cat, categories sub_cat
WHERE main_cat.slug = 'haara' AND sub_cat.slug = 'micro-antique-haara';

INSERT INTO products (name, slug, description, short_description, price, main_image, gallery_images, features, weight, category_id, subcategory_id, is_active, is_featured, sort_order, meta_title, meta_description)
SELECT 
    'Royal Micro Antique Haara',
    'royal-micro-antique-haara',
    'Royal micro antique haara with elaborate traditional motifs. This stunning piece features detailed micro work and is perfect for special occasions and celebrations.',
    'Royal micro antique haara with elaborate motifs',
    52000,
    'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80',
    ARRAY['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=800&h=800&fit=crop&crop=center&auto=format&q=80'],
    ARRAY['22K Gold', 'Royal Design', 'Micro Work', 'Traditional Motifs'],
    '42g',
    main_cat.id,
    sub_cat.id,
    true,
    true,
    2,
    'Royal Micro Antique Haara - Premium Gold Jewelry',
    'Royal micro antique haara with elaborate traditional motifs. Exquisite 22K gold craftsmanship.'
FROM categories main_cat, categories sub_cat
WHERE main_cat.slug = 'haara' AND sub_cat.slug = 'micro-antique-haara';

-- Products for Bombay Haara
INSERT INTO products (name, slug, description, short_description, price, main_image, gallery_images, features, weight, category_id, subcategory_id, is_active, is_featured, sort_order, meta_title, meta_description)
SELECT 
    'Classic Bombay Haara',
    'classic-bombay-haara',
    'Traditional Bombay style haara with classic design elements. This timeless piece represents the authentic Bombay jewelry tradition with its distinctive patterns and superior craftsmanship.',
    'Traditional Bombay style haara with classic design',
    38000,
    'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80',
    ARRAY['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80'],
    ARRAY['22K Gold', 'Bombay Style', 'Traditional Design', 'Handcrafted'],
    '28g',
    main_cat.id,
    sub_cat.id,
    true,
    false,
    1,
    'Classic Bombay Haara - Traditional Gold Jewelry',
    'Traditional Bombay style haara with classic design elements. Authentic craftsmanship in 22K gold.'
FROM categories main_cat, categories sub_cat
WHERE main_cat.slug = 'haara' AND sub_cat.slug = 'bombay-haara';

INSERT INTO products (name, slug, description, short_description, price, main_image, gallery_images, features, weight, category_id, subcategory_id, is_active, is_featured, sort_order, meta_title, meta_description)
SELECT 
    'Premium Bombay Haara',
    'premium-bombay-haara',
    'Premium Bombay haara with enhanced design and superior finish. This exquisite piece combines traditional Bombay craftsmanship with contemporary elegance.',
    'Premium Bombay haara with enhanced design',
    44000,
    'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80',
    ARRAY['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=800&h=800&fit=crop&crop=center&auto=format&q=80'],
    ARRAY['22K Gold', 'Premium Quality', 'Bombay Craftsmanship', 'Enhanced Design'],
    '32g',
    main_cat.id,
    sub_cat.id,
    true,
    true,
    2,
    'Premium Bombay Haara - Exquisite Gold Jewelry',
    'Premium Bombay haara with enhanced design and superior finish. Traditional craftsmanship meets contemporary elegance.'
FROM categories main_cat, categories sub_cat
WHERE main_cat.slug = 'haara' AND sub_cat.slug = 'bombay-haara';