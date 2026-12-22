-- First, clear existing categories to avoid conflicts
DELETE FROM categories;

-- Insert main categories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) VALUES
('Haara', 'haara', 'Traditional Haara jewelry collection', null, 1, true),
('Necklace', 'necklace', 'Beautiful necklace collection', null, 2, true),
('Chokers', 'chokers', 'Stylish choker collection', null, 3, true),
('Bridal Set', 'bridal-set', 'Complete bridal jewelry sets', null, 4, true),
('Studs', 'studs', 'Elegant stud earrings collection', null, 5, true),
('Chain', 'chain', 'Premium chain collection', null, 6, true),
('Bangles', 'bangles', 'Traditional and modern bangles', null, 7, true),
('Pendants', 'pendants', 'Beautiful pendant collection', null, 8, true),
('Bracelets', 'bracelets', 'Stylish bracelet collection', null, 9, true),
('Rings', 'rings', 'Exquisite ring collection', null, 10, true),
('Mangalsutra', 'mangalsutra', 'Sacred mangalsutra collection', null, 11, true),
('92.5 Silver', '925-silver', 'Pure silver jewelry collection', null, 12, true);

-- Insert Haara subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Micro Antique Haara', 'micro-antique-haara', 'Intricate micro antique haara designs', id, 1, true FROM categories WHERE slug = 'haara';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Bombay Haara', 'bombay-haara', 'Traditional Bombay style haara', id, 2, true FROM categories WHERE slug = 'haara';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Electroforming Gundu Haara', 'electroforming-gundu-haara', 'Modern electroforming gundu haara', id, 3, true FROM categories WHERE slug = 'haara';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Beads Hara', 'beads-hara', 'Beautiful beads hara collection', id, 4, true FROM categories WHERE slug = 'haara';

-- Insert Necklace subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Micro Antique Necklace', 'micro-antique-necklace', 'Intricate micro antique necklace designs', id, 1, true FROM categories WHERE slug = 'necklace';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Bombay Necklace', 'bombay-necklace', 'Traditional Bombay style necklace', id, 2, true FROM categories WHERE slug = 'necklace';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Electroforming Necklace', 'electroforming-necklace', 'Modern electroforming necklace', id, 3, true FROM categories WHERE slug = 'necklace';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Beads Necklace', 'beads-necklace', 'Beautiful beads necklace collection', id, 4, true FROM categories WHERE slug = 'necklace';

-- Insert Chokers subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Fancy Chokers', 'fancy-chokers', 'Stylish fancy chokers', id, 1, true FROM categories WHERE slug = 'chokers';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Micro Nakas Chokers', 'micro-nakas-chokers', 'Intricate micro nakas chokers', id, 2, true FROM categories WHERE slug = 'chokers';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Antique Chokers', 'antique-chokers', 'Traditional antique chokers', id, 3, true FROM categories WHERE slug = 'chokers';

-- Insert Bridal Set subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Maangtika', 'maangtika', 'Traditional maangtika for brides', id, 1, true FROM categories WHERE slug = 'bridal-set';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Necklace Haara', 'necklace-haara', 'Bridal necklace haara sets', id, 2, true FROM categories WHERE slug = 'bridal-set';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Bangles', 'bridal-bangles', 'Bridal bangles collection', id, 3, true FROM categories WHERE slug = 'bridal-set';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Jhumka', 'jhumka', 'Traditional jhumka earrings', id, 4, true FROM categories WHERE slug = 'bridal-set';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Dabu', 'dabu', 'Traditional dabu jewelry', id, 5, true FROM categories WHERE slug = 'bridal-set';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Baju Bandi', 'baju-bandi', 'Traditional baju bandi', id, 6, true FROM categories WHERE slug = 'bridal-set';

-- Insert Studs main subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Kids', 'studs-kids', 'Kids stud earrings', id, 1, true FROM categories WHERE slug = 'studs';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Women', 'studs-women', 'Women stud earrings', id, 2, true FROM categories WHERE slug = 'studs';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Men', 'studs-men', 'Men stud earrings', id, 3, true FROM categories WHERE slug = 'studs';

-- Insert Kids Studs sub-subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Mura', 'mura', 'Traditional mura earrings for kids', id, 1, true FROM categories WHERE slug = 'studs-kids';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Small Studs', 'small-studs', 'Small stud earrings for kids', id, 2, true FROM categories WHERE slug = 'studs-kids';

-- Insert Women Studs sub-subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Nellore Studs', 'nellore-studs', 'Traditional Nellore style studs', id, 1, true FROM categories WHERE slug = 'studs-women';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Chaand Bali', 'chaand-bali', 'Beautiful chaand bali earrings', id, 2, true FROM categories WHERE slug = 'studs-women';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Maatil', 'maatil', 'Traditional maatil earrings', id, 3, true FROM categories WHERE slug = 'studs-women';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Antique Jhumka', 'antique-jhumka', 'Antique style jhumka earrings', id, 4, true FROM categories WHERE slug = 'studs-women';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Ramleela', 'ramleela', 'Ramleela style earrings', id, 5, true FROM categories WHERE slug = 'studs-women';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Antique Tops', 'antique-tops', 'Antique style tops', id, 6, true FROM categories WHERE slug = 'studs-women';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Gundu Drops', 'gundu-drops', 'Beautiful gundu drop earrings', id, 7, true FROM categories WHERE slug = 'studs-women';

-- Insert Men Studs sub-subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Baali', 'baali', 'Traditional baali for men', id, 1, true FROM categories WHERE slug = 'studs-men';

-- Insert Chain main subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Kids', 'chain-kids', 'Kids chain collection', id, 1, true FROM categories WHERE slug = 'chain';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Ladies', 'chain-ladies', 'Ladies chain collection', id, 2, true FROM categories WHERE slug = 'chain';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Men', 'chain-men', 'Men chain collection', id, 3, true FROM categories WHERE slug = 'chain';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Unisex', 'chain-unisex', 'Unisex chain collection', id, 4, true FROM categories WHERE slug = 'chain';

-- Insert Kids Chain sub-subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Baby Chains', 'baby-chains', 'Delicate chains for babies', id, 1, true FROM categories WHERE slug = 'chain-kids';

-- Insert Ladies Chain sub-subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Handmade Chains', 'handmade-chains', 'Handcrafted chains for ladies', id, 1, true FROM categories WHERE slug = 'chain-ladies';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Fancy Chains', 'fancy-chains-ladies', 'Fancy chains for ladies', id, 2, true FROM categories WHERE slug = 'chain-ladies';

-- Insert Men Chain sub-subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Hollow Chains', 'hollow-chains', 'Hollow chains for men', id, 1, true FROM categories WHERE slug = 'chain-men';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Fancy Chains', 'fancy-chains-men', 'Fancy chains for men', id, 2, true FROM categories WHERE slug = 'chain-men';

-- Insert Bangles main subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Kids', 'bangles-kids', 'Kids bangles collection', id, 1, true FROM categories WHERE slug = 'bangles';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Ladies', 'bangles-ladies', 'Ladies bangles collection', id, 2, true FROM categories WHERE slug = 'bangles';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Men', 'bangles-men', 'Men bangles collection', id, 3, true FROM categories WHERE slug = 'bangles';

-- Insert Kids Bangles sub-subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Baby Bangles', 'baby-bangles', 'Delicate bangles for babies', id, 1, true FROM categories WHERE slug = 'bangles-kids';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Baby Kada', 'baby-kada', 'Traditional baby kada', id, 2, true FROM categories WHERE slug = 'bangles-kids';

-- Insert Ladies Bangles sub-subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Coorgi Bangle', 'coorgi-bangle', 'Traditional Coorgi bangles', id, 1, true FROM categories WHERE slug = 'bangles-ladies';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Antique Bangle', 'antique-bangle', 'Antique style bangles', id, 2, true FROM categories WHERE slug = 'bangles-ladies';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Bombay Bangle', 'bombay-bangle', 'Bombay style bangles', id, 3, true FROM categories WHERE slug = 'bangles-ladies';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Handmade Bangle', 'handmade-bangle', 'Handcrafted bangles', id, 4, true FROM categories WHERE slug = 'bangles-ladies';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Single Kada', 'single-kada', 'Single kada bangles', id, 5, true FROM categories WHERE slug = 'bangles-ladies';

-- Insert Men Bangles sub-subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Singh Kada', 'singh-kada', 'Traditional Singh kada', id, 1, true FROM categories WHERE slug = 'bangles-men';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Simha Kada', 'simha-kada', 'Traditional Simha kada', id, 2, true FROM categories WHERE slug = 'bangles-men';

-- Insert Pendants subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Antique Pendants', 'antique-pendants', 'Antique style pendants', id, 1, true FROM categories WHERE slug = 'pendants';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'God Pendants', 'god-pendants', 'Religious god pendants', id, 2, true FROM categories WHERE slug = 'pendants';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Fancy Pendants', 'fancy-pendants', 'Fancy pendant designs', id, 3, true FROM categories WHERE slug = 'pendants';

-- Insert Bracelets main subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Kids', 'bracelets-kids', 'Kids bracelets collection', id, 1, true FROM categories WHERE slug = 'bracelets';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Women', 'bracelets-women', 'Women bracelets collection', id, 2, true FROM categories WHERE slug = 'bracelets';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Men', 'bracelets-men', 'Men bracelets collection', id, 3, true FROM categories WHERE slug = 'bracelets';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Unisex', 'bracelets-unisex', 'Unisex bracelets collection', id, 4, true FROM categories WHERE slug = 'bracelets';

-- Insert Rings main subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Kids', 'rings-kids', 'Kids rings collection', id, 1, true FROM categories WHERE slug = 'rings';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Couples', 'rings-couples', 'Couples rings collection', id, 2, true FROM categories WHERE slug = 'rings';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Men', 'rings-men', 'Men rings collection', id, 3, true FROM categories WHERE slug = 'rings';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Women', 'rings-women', 'Women rings collection', id, 4, true FROM categories WHERE slug = 'rings';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Stone Rings', 'stone-rings', 'Stone rings collection', id, 5, true FROM categories WHERE slug = 'rings';

-- Insert 92.5 Silver subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Articles', 'silver-articles', 'Silver articles collection', id, 1, true FROM categories WHERE slug = '925-silver';

INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) 
SELECT 'Fancy', 'silver-fancy', 'Fancy silver jewelry', id, 2, true FROM categories WHERE slug = '925-silver';