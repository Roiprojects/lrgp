// Seed products with original images from migration files
const http = require('http');

const headers = {
  'Content-Type': 'application/json',
  'apikey': 'anon-key',
  'Accept': 'application/json',
  'Prefer': 'return=representation'
};

function post(path, body) {
  return new Promise((resolve, reject) => {
    const bodyStr = JSON.stringify(Array.isArray(body) ? body : [body]);
    const req = http.request({
      hostname: 'localhost', port: 3001, path, method: 'POST',
      headers: { ...headers, 'Content-Length': Buffer.byteLength(bodyStr) }
    }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch(e) { resolve(data); }
      });
    });
    req.on('error', reject);
    req.write(bodyStr);
    req.end();
  });
}

function get(path) {
  return new Promise((resolve, reject) => {
    http.get({ hostname: 'localhost', port: 3001, path, headers }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch(e) { resolve(data); }
      });
    }).on('error', reject);
  });
}

// First get all categories to map slugs to IDs
async function getCategories() {
  const cats = await get('/rest/v1/categories?select=id,slug');
  const map = {};
  cats.forEach(c => { map[c.slug] = c.id; });
  return map;
}

// Original products from migration files with proper images
const productTemplates = [
  // Micro Antique Haara
  { name: 'Elegant Micro Antique Haara', slug: 'elegant-micro-antique-haara', description: 'Exquisite micro antique work haara with intricate traditional patterns. This piece showcases the finest craftsmanship with detailed micro work that highlights the beauty of traditional Indian jewelry.', short_description: 'Beautiful micro antique haara with traditional patterns', price: 45000, main_image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Micro Antique Work', 'Traditional Design', 'Handcrafted'], weight: '35g', category_slug: 'haara', subcategory_slug: 'micro-antique-haara', is_active: true, is_featured: true, sort_order: 1 },
  { name: 'Royal Micro Antique Haara', slug: 'royal-micro-antique-haara', description: 'Royal micro antique haara with elaborate traditional motifs. This stunning piece features detailed micro work and is perfect for special occasions and celebrations.', short_description: 'Royal micro antique haara with elaborate motifs', price: 52000, main_image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Royal Design', 'Micro Work', 'Traditional Motifs'], weight: '42g', category_slug: 'haara', subcategory_slug: 'micro-antique-haara', is_active: true, is_featured: true, sort_order: 2 },
  // Bombay Haara
  { name: 'Classic Bombay Haara', slug: 'classic-bombay-haara', description: 'Traditional Bombay style haara with classic design elements. This timeless piece represents the authentic Bombay jewelry tradition.', short_description: 'Traditional Bombay style haara with classic design', price: 38000, main_image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Bombay Style', 'Traditional Design', 'Handcrafted'], weight: '28g', category_slug: 'haara', subcategory_slug: 'bombay-haara', is_active: true, is_featured: false, sort_order: 1 },
  { name: 'Premium Bombay Haara', slug: 'premium-bombay-haara', description: 'Premium Bombay haara with enhanced design and superior finish. This exquisite piece combines traditional Bombay craftsmanship with contemporary elegance.', short_description: 'Premium Bombay haara with enhanced design', price: 44000, main_image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Premium Quality', 'Bombay Craftsmanship', 'Enhanced Design'], weight: '32g', category_slug: 'haara', subcategory_slug: 'bombay-haara', is_active: true, is_featured: true, sort_order: 2 },
  // Electroforming Gundu Haara
  { name: 'Modern Electroforming Gundu Haara', slug: 'modern-electroforming-gundu-haara', description: 'Contemporary electroforming gundu haara featuring modern techniques and traditional aesthetics.', short_description: 'Modern electroforming gundu haara with contemporary design', price: 28000, main_image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Electroforming', 'Modern Technique', 'Lightweight'], weight: '18g', category_slug: 'haara', subcategory_slug: 'electroforming-gundu-haara', is_active: true, is_featured: false, sort_order: 1 },
  { name: 'Deluxe Electroforming Gundu Haara', slug: 'deluxe-electroforming-gundu-haara', description: 'Deluxe electroforming gundu haara with premium finishing and intricate patterns.', short_description: 'Deluxe electroforming gundu haara with premium finishing', price: 35000, main_image: 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Premium Electroforming', 'Deluxe Finishing', 'Intricate Patterns'], weight: '22g', category_slug: 'haara', subcategory_slug: 'electroforming-gundu-haara', is_active: true, is_featured: true, sort_order: 2 },
  // Micro Antique Necklace
  { name: 'Traditional Micro Antique Necklace', slug: 'traditional-micro-antique-necklace', description: 'Beautiful micro antique necklace with traditional patterns.', short_description: 'Traditional micro antique necklace', price: 55000, main_image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Micro Antique', 'Traditional', 'Handcrafted'], weight: '25g', category_slug: 'necklace', subcategory_slug: 'micro-antique-necklace', is_active: true, is_featured: true, sort_order: 1 },
  { name: 'Designer Micro Antique Necklace', slug: 'designer-micro-antique-necklace', description: 'Designer micro antique necklace with modern touch.', short_description: 'Designer micro antique necklace', price: 62000, main_image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Designer', 'Micro Work', 'Contemporary'], weight: '30g', category_slug: 'necklace', subcategory_slug: 'micro-antique-necklace', is_active: true, is_featured: true, sort_order: 2 },
  // Necklace Haara
  { name: 'Classic Necklace Haara', slug: 'classic-necklace-haara', description: 'Classic gold necklace haara for everyday elegance.', short_description: 'Classic gold necklace haara', price: 35000, main_image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Classic Design', 'Lightweight', 'Daily Wear'], weight: '20g', category_slug: 'necklace-haara', subcategory_slug: 'necklace-haara', is_active: true, is_featured: false, sort_order: 1 },
  { name: 'Premium Necklace Haara', slug: 'premium-necklace-haara', description: 'Premium gold necklace haara with intricate design.', short_description: 'Premium gold necklace haara', price: 48000, main_image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Premium Design', 'Intricate Work', 'Party Wear'], weight: '28g', category_slug: 'necklace-haara', subcategory_slug: 'necklace-haara', is_active: true, is_featured: true, sort_order: 2 },
  // Studs
  { name: 'Nellore Gold Studs', slug: 'nellore-gold-studs', description: 'Traditional Nellore style gold studs.', short_description: 'Traditional Nellore gold studs', price: 12000, main_image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Nellore Style', 'Traditional', 'Lightweight'], weight: '3g', category_slug: 'studs', subcategory_slug: 'nellore-studs', is_active: true, is_featured: true, sort_order: 1 },
  { name: 'Antique Jhumka Earrings', slug: 'antique-jhumka-earrings', description: 'Traditional antique jhumka earrings with intricate design.', short_description: 'Traditional antique jhumka', price: 18000, main_image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Antique Finish', 'Jhumka Style', 'Traditional'], weight: '5g', category_slug: 'jhumka', subcategory_slug: 'antique-jhumka', is_active: true, is_featured: true, sort_order: 1 },
  // Chains
  { name: 'Handmade Gold Chain', slug: 'handmade-gold-chain', description: 'Handcrafted gold chain with delicate design.', short_description: 'Handmade gold chain', price: 22000, main_image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Handmade', 'Lightweight', 'Daily Wear'], weight: '8g', category_slug: 'chain', subcategory_slug: 'handmade-chains', is_active: true, is_featured: false, sort_order: 1 },
  { name: 'Premium Fancy Chain', slug: 'premium-fancy-chain', description: 'Premium fancy gold chain for special occasions.', short_description: 'Premium fancy gold chain', price: 35000, main_image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Fancy Design', 'Premium', 'Party Wear'], weight: '12g', category_slug: 'chain', subcategory_slug: 'ladies-fancy-chains', is_active: true, is_featured: true, sort_order: 2 },
  // Bangles
  { name: 'Antique Gold Bangles', slug: 'antique-gold-bangles', description: 'Set of traditional antique gold bangles.', short_description: 'Traditional antique gold bangles', price: 45000, main_image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Antique Finish', 'Set of 4', 'Handcrafted'], weight: '40g', category_slug: 'bangles', subcategory_slug: 'antique-bangle', is_active: true, is_featured: true, sort_order: 1 },
  { name: 'Bombay Style Bangles', slug: 'bombay-style-bangles', description: 'Traditional Bombay style gold bangles.', short_description: 'Traditional Bombay style bangles', price: 38000, main_image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Bombay Style', 'Set of 2', 'Traditional'], weight: '30g', category_slug: 'bangles', subcategory_slug: 'bombay-bangle', is_active: true, is_featured: false, sort_order: 2 },
  // Rings
  { name: 'Couples Gold Ring Set', slug: 'couples-gold-ring-set', description: 'Matching gold ring set for couples.', short_description: 'Couples gold ring set', price: 25000, main_image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Couples Set', 'Matching Design', 'Gift Ready'], weight: '8g', category_slug: 'rings', subcategory_slug: 'couples-rings', is_active: true, is_featured: true, sort_order: 1 },
  { name: 'Men\'s Gold Ring', slug: 'mens-gold-ring', description: 'Bold gold ring for men.', short_description: 'Bold gold ring for men', price: 15000, main_image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Bold Design', 'Men\'s', 'Daily Wear'], weight: '5g', category_slug: 'rings', subcategory_slug: 'men-rings', is_active: true, is_featured: false, sort_order: 2 },
  // Pendants
  { name: 'Gold Antique Pendant', slug: 'gold-antique-pendant', description: 'Traditional antique gold pendant.', short_description: 'Traditional antique gold pendant', price: 8000, main_image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Antique Finish', 'Traditional', 'Lightweight'], weight: '2g', category_slug: 'pendants', subcategory_slug: 'antique-pendants', is_active: true, is_featured: true, sort_order: 1 },
  { name: 'Gold Fancy Pendant', slug: 'gold-fancy-pendant', description: 'Modern fancy gold pendant design.', short_description: 'Modern fancy gold pendant', price: 12000, main_image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Fancy Design', 'Modern', 'Party Wear'], weight: '3g', category_slug: 'pendants', subcategory_slug: 'fancy-pendants', is_active: true, is_featured: true, sort_order: 2 },
  // Bridal
  { name: 'Complete Bridal Set', slug: 'complete-bridal-set', description: 'Complete bridal jewelry set with necklace, earrings, and maangtika.', short_description: 'Complete bridal jewelry set', price: 150000, main_image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Bridal Set', 'Complete Set', 'Premium'], weight: '80g', category_slug: 'bridal-set', subcategory_slug: 'bridal-set', is_active: true, is_featured: true, sort_order: 1 },
  { name: 'Bridal Bangles Set', slug: 'bridal-bangles-set', description: 'Traditional bridal bangles set.', short_description: 'Traditional bridal bangles set', price: 45000, main_image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Bridal', 'Set of 8', 'Traditional'], weight: '60g', category_slug: 'bridal-bangles', subcategory_slug: 'bridal-bangles', is_active: true, is_featured: true, sort_order: 1 },
  // Jhumka
  { name: 'Traditional Jhumka', slug: 'traditional-jhumka', description: 'Traditional gold jhumka earrings.', short_description: 'Traditional gold jhumka', price: 15000, main_image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Traditional', 'Jhumka', 'Lightweight'], weight: '4g', category_slug: 'jhumka', subcategory_slug: 'jhumka', is_active: true, is_featured: true, sort_order: 1 },
  // Maangtika
  { name: 'Traditional Maangtika', slug: 'traditional-maangtika', description: 'Traditional gold maangtika for brides.', short_description: 'Traditional gold maangtika', price: 25000, main_image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Traditional', 'Bridal', 'Elegant'], weight: '6g', category_slug: 'maangtika', subcategory_slug: 'maangtika', is_active: true, is_featured: true, sort_order: 1 },
  // Chokers
  { name: 'Antique Choker Necklace', slug: 'antique-choker-necklace', description: 'Traditional antique choker necklace.', short_description: 'Traditional antique choker', price: 65000, main_image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Antique Finish', 'Choker', 'Traditional'], weight: '35g', category_slug: 'chokers', subcategory_slug: 'antique-chokers', is_active: true, is_featured: true, sort_order: 1 },
  { name: 'Fancy Choker Set', slug: 'fancy-choker-set', description: 'Modern fancy choker necklace set.', short_description: 'Modern fancy choker set', price: 55000, main_image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Fancy Design', 'Choker', 'Party Wear'], weight: '28g', category_slug: 'chokers', subcategory_slug: 'fancy-chokers', is_active: true, is_featured: true, sort_order: 2 },
  // Bracelets
  { name: 'Women Gold Bracelet', slug: 'women-gold-bracelet', description: 'Elegant gold bracelet for women.', short_description: 'Elegant gold bracelet for women', price: 20000, main_image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Elegant Design', 'Women\'s', 'Daily Wear'], weight: '10g', category_slug: 'bracelets', subcategory_slug: 'women-bracelets', is_active: true, is_featured: true, sort_order: 1 },
  { name: 'Men Gold Bracelet', slug: 'men-gold-bracelet', description: 'Bold gold bracelet for men.', short_description: 'Bold gold bracelet for men', price: 28000, main_image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Bold Design', 'Men\'s', 'Statement Piece'], weight: '15g', category_slug: 'bracelets', subcategory_slug: 'men-bracelets', is_active: true, is_featured: true, sort_order: 2 },
  // Mangalsutra
  { name: 'Traditional Mangalsutra', slug: 'traditional-mangalsutra', description: 'Traditional gold mangalsutra with black beads.', short_description: 'Traditional gold mangalsutra', price: 35000, main_image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Traditional', 'Black Beads', 'Marriage'], weight: '15g', category_slug: 'mangalsutra', subcategory_slug: 'traditional-mangalsutra', is_active: true, is_featured: true, sort_order: 1 },
  { name: 'Modern Mangalsutra', slug: 'modern-mangalsutra', description: 'Modern gold mangalsutra design.', short_description: 'Modern gold mangalsutra', price: 28000, main_image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop&crop=center&auto=format&q=80', gallery_images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&h=800&fit=crop&crop=center&auto=format&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop&crop=center&auto=format&q=80'], features: ['22K Gold', 'Modern Design', 'Sleek', 'Contemporary'], weight: '10g', category_slug: 'mangalsutra', subcategory_slug: 'modern-mangalsutra', is_active: true, is_featured: true, sort_order: 2 },
];

async function main() {
  console.log('Getting categories...');
  const catMap = await getCategories();
  console.log('Found ' + Object.keys(catMap).length + ' categories');

  console.log('\nSeeding products...');
  let count = 0;
  for (const p of productTemplates) {
    const categoryId = catMap[p.category_slug];
    const subcategoryId = catMap[p.subcategory_slug];

    if (!categoryId) {
      console.log('  SKIP: ' + p.name + ' (no category: ' + p.category_slug + ')');
      continue;
    }

    const product = {
      name: p.name,
      slug: p.slug,
      description: p.description,
      short_description: p.short_description,
      price: p.price,
      main_image: p.main_image,
      gallery_images: p.gallery_images,
      features: p.features,
      weight: p.weight,
      category_id: categoryId,
      subcategory_id: subcategoryId || categoryId,
      is_active: p.is_active,
      is_featured: p.is_featured,
      sort_order: p.sort_order,
      meta_title: p.name + ' - Lakshmi R Gold Palace',
      meta_description: p.short_description
    };

    const result = await post('/rest/v1/products', product);
    if (result.error) {
      console.log('  ERROR: ' + p.name + ' - ' + JSON.stringify(result.error));
    } else {
      count++;
      console.log('  OK: ' + p.name);
    }
  }

  console.log('\nSeeded ' + count + ' products');

  // Now seed banners
  console.log('\nSeeding banners...');
  const banners = [
    { title: 'Exquisite Gold Jewelry Collection', subtitle: 'Discover traditional and contemporary designs', image_url: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1920&h=800&fit=crop', page_location: 'home', is_active: true, sort_order: 1 },
    { title: 'Wedding Special', subtitle: 'Bridal jewelry at special rates', image_url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1920&h=800&fit=crop', page_location: 'home', is_active: true, sort_order: 2 },
    { title: 'Temple Jewelry', subtitle: 'Traditional temple jewelry collection', image_url: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1920&h=800&fit=crop', page_location: 'home', is_active: true, sort_order: 3 },
    { title: 'Silver Collection', subtitle: '925 sterling silver jewelry', image_url: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=1920&h=800&fit=crop', page_location: 'home', is_active: true, sort_order: 4 },
    { title: 'New Arrivals', subtitle: 'Check out our latest designs', image_url: 'https://images.unsplash.com/photo-1587222804875-b8b2d7500a9e?w=1920&h=800&fit=crop', page_location: 'home', is_active: true, sort_order: 5 },
  ];

  for (const b of banners) {
    const result = await post('/rest/v1/banners', b);
    if (result.error) {
      console.log('  ERROR: ' + result.error.message);
    } else {
      console.log('  OK: ' + b.title);
    }
  }

  console.log('\nDone!');
}

main().catch(e => console.error(e));
