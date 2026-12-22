-- Insert sample products for each subcategory (2 products per subcategory)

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

-- Products for Electroforming Gundu Haara
INSERT INTO products (name, slug, description, short_description, price, main_image, gallery_images, features, weight, category_id, subcategory_id, is_active, is_featured, sort_order, meta_title, meta_description)
SELECT 
    'Modern Electroforming Gundu Haara',
    'modern-electroforming-gundu-haara',
    'Contemporary electroforming gundu haara featuring modern techniques and traditional aesthetics. This innovative piece combines cutting-edge technology with timeless design.',
    'Modern electroforming gundu haara with contemporary design',
    28000,
    'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80',
    ARRAY['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80'],
    ARRAY['22K Gold', 'Electroforming', 'Modern Technique', 'Lightweight'],
    '18g',
    main_cat.id,
    sub_cat.id,
    true,
    false,
    1,
    'Modern Electroforming Gundu Haara - Contemporary Gold Jewelry',
    'Contemporary electroforming gundu haara featuring modern techniques and traditional aesthetics.'
FROM categories main_cat, categories sub_cat
WHERE main_cat.slug = 'haara' AND sub_cat.slug = 'electroforming-gundu-haara';

INSERT INTO products (name, slug, description, short_description, price, main_image, gallery_images, features, weight, category_id, subcategory_id, is_active, is_featured, sort_order, meta_title, meta_description)
SELECT 
    'Deluxe Electroforming Gundu Haara',
    'deluxe-electroforming-gundu-haara',
    'Deluxe electroforming gundu haara with premium finishing and intricate patterns. This exclusive piece showcases the finest electroforming craftsmanship available.',
    'Deluxe electroforming gundu haara with premium finishing',
    35000,
    'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=800&h=800&fit=crop&crop=center&auto=format&q=80',
    ARRAY['https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80'],
    ARRAY['22K Gold', 'Premium Electroforming', 'Deluxe Finishing', 'Intricate Patterns'],
    '22g',
    main_cat.id,
    sub_cat.id,
    true,
    true,
    2,
    'Deluxe Electroforming Gundu Haara - Premium Gold Jewelry',
    'Deluxe electroforming gundu haara with premium finishing and intricate patterns.'
FROM categories main_cat, categories sub_cat
WHERE main_cat.slug = 'haara' AND sub_cat.slug = 'electroforming-gundu-haara';