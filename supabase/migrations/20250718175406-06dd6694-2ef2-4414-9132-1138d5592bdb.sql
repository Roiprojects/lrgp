-- Clear all data in correct order to avoid foreign key constraints
DELETE FROM enquiries;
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

-- Insert all subcategories
-- Haara subcategories
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Micro Antique Haara', 'micro-antique-haara', 'Intricate micro antique work haara', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'haara';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Bombay Haara', 'bombay-haara', 'Traditional Bombay style haara', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'haara';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Electroforming Gundu Haara', 'electroforming-gundu-haara', 'Modern electroforming gundu haara', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 3 FROM categories WHERE slug = 'haara';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Beads Hara', 'beads-hara', 'Beautiful beads haara collection', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 4 FROM categories WHERE slug = 'haara';

-- Necklace subcategories
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Micro Antique Necklace', 'micro-antique-necklace', 'Intricate micro antique necklaces', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'necklace';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Bombay Necklace', 'bombay-necklace', 'Traditional Bombay style necklaces', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'necklace';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Electroforming Necklace', 'electroforming-necklace', 'Modern electroforming necklaces', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 3 FROM categories WHERE slug = 'necklace';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Beads Necklace', 'beads-necklace', 'Beautiful beads necklace collection', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 4 FROM categories WHERE slug = 'necklace';

-- Chokers subcategories
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Fancy Chokers', 'fancy-chokers', 'Elegant fancy choker designs', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'chokers';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Micro Nakas Chokers', 'micro-nakas-chokers', 'Intricate micro nakas chokers', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'chokers';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Antique Chokers', 'antique-chokers', 'Traditional antique chokers', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 3 FROM categories WHERE slug = 'chokers';

-- Bridal Set subcategories
INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Maangtika', 'maangtika', 'Traditional forehead jewelry', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 1 FROM categories WHERE slug = 'bridal-set';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Necklace Haara', 'necklace-haara', 'Bridal necklace and haara sets', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 2 FROM categories WHERE slug = 'bridal-set';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Bridal Bangles', 'bridal-bangles', 'Bridal bangles collection', 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 3 FROM categories WHERE slug = 'bridal-set';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Jhumka', 'jhumka', 'Traditional jhumka earrings', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 4 FROM categories WHERE slug = 'bridal-set';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Dabu', 'dabu', 'Traditional dabu jewelry', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 5 FROM categories WHERE slug = 'bridal-set';

INSERT INTO categories (name, slug, description, image_url, parent_id, is_active, sort_order) 
SELECT 'Baju Bandi', 'baju-bandi', 'Traditional arm jewelry', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop&crop=center&auto=format&q=80', id, true, 6 FROM categories WHERE slug = 'bridal-set';