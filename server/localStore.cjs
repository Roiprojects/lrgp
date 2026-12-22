const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const STORE_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(STORE_DIR, 'local_store.json');
const SEED_ALL_PATH = path.join(STORE_DIR, 'seed_all_tables.json');

const SEED_FASHION_CATEGORIES = [
  {
    id: 'cat-men',
    name: 'MEN',
    slug: 'men',
    gender: 'men',
    parent_id: null,
    image_url: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=800',
    banner_url: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=1600',
    icon_url: '',
    description: 'Heritage ethnic kurtas, crisp formal shirts, premium denim, and tailored trousers.',
    is_active: true,
    show_on_homepage: true,
    is_featured: true,
    seo_title: "Men's Ethnic & Formal Wear | Lakshmi R Gold Palace",
    seo_description: 'Shop heritage ethnic kurtas, crisp formal shirts, premium denim, and tailored trousers for men.',
    sort_order: 1,
    created_at: '2026-03-01T00:00:00.000Z',
  },
  {
    id: 'cat-women',
    name: 'WOMEN',
    slug: 'women',
    gender: 'women',
    parent_id: null,
    image_url: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=800',
    banner_url: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=1600',
    icon_url: '',
    description: 'Royal silk sarees, handcrafted designer kurtas, elegant long dresses & luxury casualwear.',
    is_active: true,
    show_on_homepage: true,
    is_featured: true,
    seo_title: "Women's Sarees, Kurtas & Dresses | Lakshmi R Gold Palace",
    seo_description: 'Explore royal silk sarees, handcrafted designer kurtas, elegant long dresses & luxury casualwear.',
    sort_order: 2,
    created_at: '2026-03-01T00:00:00.000Z',
  },
  {
    id: 'cat-kids',
    name: 'KIDS',
    slug: 'kids',
    gender: 'kids',
    parent_id: null,
    image_url: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&q=80&w=800',
    banner_url: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&q=80&w=1600',
    icon_url: '',
    description: 'Charming festive traditional outfits, playful ethnic wear, and durable daily essentials.',
    is_active: true,
    show_on_homepage: true,
    is_featured: true,
    seo_title: "Kids' Ethnic & Casual Apparel | Lakshmi R Gold Palace",
    seo_description: 'Charming festive traditional outfits, playful ethnic wear, and durable daily essentials for kids.',
    sort_order: 3,
    created_at: '2026-03-01T00:00:00.000Z',
  },
  {
    id: 'cat-baby',
    name: 'BABY',
    slug: 'baby',
    gender: 'baby',
    parent_id: null,
    image_url: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&q=80&w=800',
    banner_url: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&q=80&w=1600',
    icon_url: '',
    description: '100% organic cotton babywear, newborn gift sets, age-calibrated apparel & swaddle blankets.',
    is_active: true,
    show_on_homepage: true,
    is_featured: true,
    seo_title: 'Organic Baby Clothing & Gift Boxes | Lakshmi R Gold Palace',
    seo_description: '100% organic cotton babywear, newborn gift sets, age-calibrated apparel & swaddle blankets.',
    sort_order: 4,
    created_at: '2026-03-01T00:00:00.000Z',
  },
  {
    id: 'cat-sarees',
    name: 'SAREES',
    slug: 'sarees',
    gender: 'women',
    parent_id: null,
    image_url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800',
    banner_url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=1600',
    icon_url: '',
    description: 'Bespoke handwoven silk sarees with pure zari borders, Banarasi weaves & festive organza.',
    is_active: true,
    show_on_homepage: true,
    is_featured: true,
    seo_title: 'Handwoven Silk & Bridal Sarees | Lakshmi R Gold Palace',
    seo_description: 'Bespoke handwoven silk sarees with pure zari borders, Banarasi weaves & festive organza.',
    sort_order: 5,
    created_at: '2026-03-01T00:00:00.000Z',
  },
  {
    id: 'cat-accessories',
    name: 'ACCESSORIES',
    slug: 'accessories',
    gender: 'all',
    parent_id: null,
    image_url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=800',
    banner_url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=1600',
    icon_url: '',
    description: 'Premium combed cotton socks, embroidered caps, luxury handkerchiefs & protective masks.',
    is_active: true,
    show_on_homepage: true,
    is_featured: false,
    seo_title: 'Fashion Accessories & Essentials | Lakshmi R Gold Palace',
    seo_description: 'Premium combed cotton socks, embroidered caps, luxury handkerchiefs & protective masks.',
    sort_order: 6,
    created_at: '2026-03-01T00:00:00.000Z',
  },
];

const SEED_FASHION_SUBCATEGORIES = [
  // MEN
  { id: 'sub-men-tshirts', parent_category_id: 'cat-men', name: 'T-Shirts', slug: 't-shirts', group_title: 'TOPWEAR', is_active: true, sort_order: 1 },
  { id: 'sub-men-shirts', parent_category_id: 'cat-men', name: 'Shirts', slug: 'shirts', group_title: 'TOPWEAR', is_active: true, sort_order: 2 },
  { id: 'sub-men-shorts', parent_category_id: 'cat-men', name: 'Shorts', slug: 'shorts', group_title: 'BOTTOMWEAR', is_active: true, sort_order: 3 },
  { id: 'sub-men-jeans', parent_category_id: 'cat-men', name: 'Jeans', slug: 'jeans', group_title: 'BOTTOMWEAR', is_active: true, sort_order: 4 },
  { id: 'sub-men-pants', parent_category_id: 'cat-men', name: 'Pants', slug: 'pants', group_title: 'BOTTOMWEAR', is_active: true, sort_order: 5 },
  { id: 'sub-men-formal-pants', parent_category_id: 'cat-men', name: 'Formal Pants', slug: 'formal-pants', group_title: 'BOTTOMWEAR', is_active: true, sort_order: 6 },
  { id: 'sub-men-kurta', parent_category_id: 'cat-men', name: 'Kurta', slug: 'kurta', group_title: 'ETHNIC & ESSENTIALS', is_active: true, sort_order: 7 },
  { id: 'sub-men-innerwear', parent_category_id: 'cat-men', name: 'Innerwear', slug: 'innerwear', group_title: 'ETHNIC & ESSENTIALS', is_active: true, sort_order: 8 },
  { id: 'sub-men-socks', parent_category_id: 'cat-men', name: 'Socks', slug: 'socks', group_title: 'ETHNIC & ESSENTIALS', is_active: true, sort_order: 9 },
  { id: 'sub-men-handkerchiefs', parent_category_id: 'cat-men', name: 'Handkerchiefs', slug: 'handkerchiefs', group_title: 'ETHNIC & ESSENTIALS', is_active: true, sort_order: 10 },

  // WOMEN
  { id: 'sub-women-tops', parent_category_id: 'cat-women', name: 'Tops', slug: 'tops', group_title: 'WESTERN WEAR', is_active: true, sort_order: 1 },
  { id: 'sub-women-tshirts', parent_category_id: 'cat-women', name: 'T-Shirts', slug: 't-shirts', group_title: 'WESTERN WEAR', is_active: true, sort_order: 2 },
  { id: 'sub-women-jeans', parent_category_id: 'cat-women', name: 'Jeans', slug: 'jeans', group_title: 'WESTERN WEAR', is_active: true, sort_order: 3 },
  { id: 'sub-women-shorts', parent_category_id: 'cat-women', name: 'Shorts', slug: 'shorts', group_title: 'WESTERN WEAR', is_active: true, sort_order: 4 },
  { id: 'sub-women-shapewear', parent_category_id: 'cat-women', name: 'Shapewear', slug: 'shapewear', group_title: 'LOUNGE & ESSENTIALS', is_active: true, sort_order: 5 },
  { id: 'sub-women-skorts', parent_category_id: 'cat-women', name: 'Skorts', slug: 'skorts', group_title: 'WESTERN WEAR', is_active: true, sort_order: 6 },
  { id: 'sub-women-nightsuits', parent_category_id: 'cat-women', name: 'Night Suits', slug: 'night-suits', group_title: 'LOUNGE & ESSENTIALS', is_active: true, sort_order: 7 },
  { id: 'sub-women-long-dresses', parent_category_id: 'cat-women', name: 'Long Dresses', slug: 'long-dresses', group_title: 'ETHNIC & DRESSES', is_active: true, sort_order: 8 },
  { id: 'sub-women-sarees', parent_category_id: 'cat-women', name: 'Sarees', slug: 'sarees', group_title: 'ETHNIC & DRESSES', is_active: true, sort_order: 9 },
  { id: 'sub-women-silk-sarees', parent_category_id: 'cat-women', name: 'Silk Sarees', slug: 'silk-sarees', group_title: 'ETHNIC & DRESSES', is_active: true, sort_order: 10 },
  { id: 'sub-women-fancy-sarees', parent_category_id: 'cat-women', name: 'Fancy Sarees', slug: 'fancy-sarees', group_title: 'ETHNIC & DRESSES', is_active: true, sort_order: 11 },
  { id: 'sub-women-kurtas', parent_category_id: 'cat-women', name: 'Kurtas', slug: 'kurtas', group_title: 'ETHNIC & DRESSES', is_active: true, sort_order: 12 },
  { id: 'sub-women-pants', parent_category_id: 'cat-women', name: 'Pants', slug: 'pants', group_title: 'WESTERN WEAR', is_active: true, sort_order: 13 },

  // KIDS
  { id: 'sub-kids-collection', parent_category_id: 'cat-kids', name: 'Kids Collection', slug: 'kids-collection', group_title: 'COLLECTIONS', is_active: true, sort_order: 1 },
  { id: 'sub-kids-boys', parent_category_id: 'cat-kids', name: 'Boys', slug: 'boys', group_title: 'CLOTHING', is_active: true, sort_order: 2 },
  { id: 'sub-kids-girls', parent_category_id: 'cat-kids', name: 'Girls', slug: 'girls', group_title: 'CLOTHING', is_active: true, sort_order: 3 },
  { id: 'sub-kids-clothing', parent_category_id: 'cat-kids', name: 'Kids Clothing', slug: 'kids-clothing', group_title: 'CLOTHING', is_active: true, sort_order: 4 },
  { id: 'sub-kids-girl-baby', parent_category_id: 'cat-kids', name: 'Girl Baby Collection', slug: 'girl-baby-collection', group_title: 'COLLECTIONS', is_active: true, sort_order: 5 },
  { id: 'sub-kids-accessories', parent_category_id: 'cat-kids', name: 'Kids Accessories', slug: 'kids-accessories', group_title: 'ACCESSORIES', is_active: true, sort_order: 6 },

  // BABY
  { id: 'sub-baby-clothing', parent_category_id: 'cat-baby', name: 'Baby Clothing', slug: 'baby-clothing', group_title: 'BABY ESSENTIALS', is_active: true, sort_order: 1 },
  { id: 'sub-baby-girl-collection', parent_category_id: 'cat-baby', name: 'Girl Baby Collection', slug: 'girl-baby-collection', group_title: 'BABY ESSENTIALS', is_active: true, sort_order: 2 },
  { id: 'sub-baby-gift-box', parent_category_id: 'cat-baby', name: 'Baby Gift Box', slug: 'baby-gift-box', group_title: 'GIFTING', is_active: true, sort_order: 3 },
  { id: 'sub-baby-blankets', parent_category_id: 'cat-baby', name: 'Blankets', slug: 'blankets', group_title: 'GIFTING', is_active: true, sort_order: 4 },

  // SAREES
  { id: 'sub-sarees-silk', parent_category_id: 'cat-sarees', name: 'Silk Sarees', slug: 'silk-sarees', group_title: 'HERITAGE WEAVES', is_active: true, sort_order: 1 },
  { id: 'sub-sarees-fancy', parent_category_id: 'cat-sarees', name: 'Fancy Sarees', slug: 'fancy-sarees', group_title: 'HERITAGE WEAVES', is_active: true, sort_order: 2 },
  { id: 'sub-sarees-cotton', parent_category_id: 'cat-sarees', name: 'Cotton Sarees', slug: 'cotton-sarees', group_title: 'HERITAGE WEAVES', is_active: true, sort_order: 3 },
  { id: 'sub-sarees-traditional', parent_category_id: 'cat-sarees', name: 'Traditional Sarees', slug: 'traditional-sarees', group_title: 'HERITAGE WEAVES', is_active: true, sort_order: 4 },
  { id: 'sub-sarees-party-wear', parent_category_id: 'cat-sarees', name: 'Party Wear Sarees', slug: 'party-wear-sarees', group_title: 'HERITAGE WEAVES', is_active: true, sort_order: 5 },

  // ACCESSORIES
  { id: 'sub-acc-caps', parent_category_id: 'cat-accessories', name: 'Caps', slug: 'caps', group_title: 'ESSENTIALS', is_active: true, sort_order: 1 },
  { id: 'sub-acc-socks', parent_category_id: 'cat-accessories', name: 'Socks', slug: 'socks', group_title: 'ESSENTIALS', is_active: true, sort_order: 2 },
  { id: 'sub-acc-masks', parent_category_id: 'cat-accessories', name: 'Masks', slug: 'masks', group_title: 'ESSENTIALS', is_active: true, sort_order: 3 },
  { id: 'sub-acc-handkerchiefs', parent_category_id: 'cat-accessories', name: 'Handkerchiefs', slug: 'handkerchiefs', group_title: 'ESSENTIALS', is_active: true, sort_order: 4 },
];

const SEED_FASHION_PRODUCTS = [
  {
    id: 'fp-m1',
    name: 'Royal Heritage Embroidered Silk Kurta Set',
    slug: 'royal-heritage-embroidered-silk-kurta-set',
    description: 'Crafted from rich dupion silk with delicate zari embroidery along the mandarin collar and cuffs. Paired with a comfortable churidar.',
    category_id: 'cat-men',
    subcategory_id: 'sub-men-kurta',
    category: 'men',
    subcategory: 'Kurta',
    gender: 'men',
    size: '38 (S), 40 (M), 42 (L), 44 (XL)',
    sku: 'LRGP-M-KRT-01',
    price: 3499,
    offer_price: 2899,
    discount: 600,
    main_image: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=800',
    gallery_images: ['https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=800'],
    is_featured: true,
    is_active: true,
    availability: 'in_stock',
    fabric: 'Dupion Silk Blend',
    color: 'Ivory & Gold Accent',
    sort_order: 1,
  },
  {
    id: 'fp-m2',
    name: 'Classic Egyptian Cotton Formal Shirt',
    slug: 'classic-egyptian-cotton-formal-shirt',
    description: 'Tailored 100% long-staple Egyptian cotton shirt featuring an elegant spread collar and single-button rounded cuffs.',
    category_id: 'cat-men',
    subcategory_id: 'sub-men-shirts',
    category: 'men',
    subcategory: 'Shirts',
    gender: 'men',
    size: '39, 40, 42, 44',
    sku: 'LRGP-M-SHR-02',
    price: 1899,
    offer_price: 1599,
    discount: 300,
    main_image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&q=80&w=800',
    gallery_images: [],
    is_featured: true,
    is_active: true,
    availability: 'in_stock',
    fabric: '100% Egyptian Cotton',
    color: 'Crisp White',
    sort_order: 2,
  },
  {
    id: 'fp-m3',
    name: 'Tailored Slim-Fit Formal Trousers',
    slug: 'tailored-slim-fit-formal-trousers',
    description: 'Wrinkle-resistant wool-blend formal trousers with a smooth flat front finish.',
    category_id: 'cat-men',
    subcategory_id: 'sub-men-formal-pants',
    category: 'men',
    subcategory: 'Formal Pants',
    gender: 'men',
    size: '30, 32, 34, 36, 38',
    sku: 'LRGP-M-PNT-03',
    price: 2199,
    offer_price: 2199,
    discount: 0,
    main_image: 'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?auto=format&fit=crop&q=80&w=800',
    gallery_images: [],
    is_featured: false,
    is_active: true,
    availability: 'in_stock',
    fabric: 'Poly-Viscose Wool Blend',
    color: 'Charcoal Olive',
    sort_order: 3,
  },
  {
    id: 'fp-m4',
    name: 'Casual Printed Pima Cotton T-Shirt',
    slug: 'casual-printed-pima-cotton-t-shirt',
    description: 'Ultra-soft Pima cotton t-shirt with subtle brand chest embroidery.',
    category_id: 'cat-men',
    subcategory_id: 'sub-men-tshirts',
    category: 'men',
    subcategory: 'T-Shirts',
    gender: 'men',
    size: 'S, M, L, XL',
    sku: 'LRGP-M-TSH-04',
    price: 999,
    offer_price: 799,
    discount: 200,
    main_image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=800',
    gallery_images: [],
    is_featured: false,
    is_active: true,
    availability: 'in_stock',
    fabric: '100% Pima Cotton',
    color: 'Deep Olive',
    sort_order: 4,
  },
  {
    id: 'fp-w1',
    name: 'Golden Zari Chanderi Silk Kurta & Pants Set',
    slug: 'golden-zari-chanderi-silk-kurta-pants-set',
    description: 'Bespoke Chanderi silk kurta featuring fine hand-block gold foil printing and matching straight pants with silk organza dupatta.',
    category_id: 'cat-women',
    subcategory_id: 'sub-women-kurtas',
    category: 'women',
    subcategory: 'Kurtas',
    gender: 'women',
    size: 'S, M, L, XL, XXL',
    sku: 'LRGP-W-KRT-01',
    price: 4299,
    offer_price: 3699,
    discount: 600,
    main_image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=800',
    gallery_images: [],
    is_featured: true,
    is_active: true,
    availability: 'in_stock',
    fabric: 'Chanderi Silk',
    color: 'Olive Gold',
    sort_order: 5,
  },
  {
    id: 'fp-w2',
    name: 'Elegance Handwoven Tissue Silk Saree',
    slug: 'elegance-handwoven-tissue-silk-saree',
    description: 'Heritage handwoven tissue saree with woven gold brocade border and matching unstitched blouse piece.',
    category_id: 'cat-women',
    subcategory_id: 'sub-women-silk-sarees',
    category: 'women',
    subcategory: 'Silk Sarees',
    gender: 'women',
    size: 'Free Size',
    sku: 'LRGP-W-SAR-02',
    price: 8999,
    offer_price: 7499,
    discount: 1500,
    main_image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800',
    gallery_images: [],
    is_featured: true,
    is_active: true,
    availability: 'in_stock',
    fabric: 'Pure Tissue Silk',
    color: 'Antique Gold',
    sort_order: 6,
  },
  {
    id: 'fp-w3',
    name: 'Flowing Anarkali Long Festive Dress',
    slug: 'flowing-anarkali-long-festive-dress',
    description: 'Floor-length georgette Anarkali dress featuring intricate sequins embroidery around the bodice.',
    category_id: 'cat-women',
    subcategory_id: 'sub-women-long-dresses',
    category: 'women',
    subcategory: 'Long Dresses',
    gender: 'women',
    size: 'S, M, L, XL',
    sku: 'LRGP-W-DRS-03',
    price: 3899,
    offer_price: 3899,
    discount: 0,
    main_image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&q=80&w=800',
    gallery_images: [],
    is_featured: false,
    is_active: true,
    availability: 'in_stock',
    fabric: 'Georgette & Net',
    color: 'Heritage Emerald',
    sort_order: 7,
  },
  {
    id: 'fp-k1',
    name: 'Little Prince South Silk Kurta & Dhoti Set',
    slug: 'little-prince-south-silk-kurta-dhoti-set',
    description: 'Pre-stitched silk dhoti paired with an embroidered silk kurta designed for comfort during festive celebrations.',
    category_id: 'cat-kids',
    subcategory_id: 'sub-kids-boys',
    category: 'kids',
    subcategory: 'Boys',
    gender: 'kids',
    size: '2-3Y, 4-5Y, 6-7Y, 8-9Y',
    sku: 'LRGP-K-DHT-01',
    price: 1999,
    offer_price: 1699,
    discount: 300,
    main_image: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&q=80&w=800',
    gallery_images: [],
    is_featured: true,
    is_active: true,
    availability: 'in_stock',
    fabric: 'Art Silk Blend',
    color: 'Ivory Gold',
    sort_order: 8,
  },
  {
    id: 'fp-k2',
    name: 'Princess Pattu Pavadai Lehanga Set',
    slug: 'princess-pattu-pavadai-lehanga-set',
    description: 'Traditional South Indian Pattu Pavadai with gold zari border and contrasting embroidered blouse.',
    category_id: 'cat-kids',
    subcategory_id: 'sub-kids-girl-baby',
    category: 'kids',
    subcategory: 'Girl Baby Collection',
    gender: 'kids',
    size: '1-2Y, 3-4Y, 5-6Y',
    sku: 'LRGP-K-PAT-02',
    price: 2499,
    offer_price: 2499,
    discount: 0,
    main_image: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&q=80&w=800',
    gallery_images: [],
    is_featured: true,
    is_active: true,
    availability: 'in_stock',
    fabric: 'Kanchi Silk Blend',
    color: 'Olive Green & Amber Gold',
    sort_order: 9,
  },
  {
    id: 'fp-b1',
    name: 'Soft Organic Cotton Newborn Onesie Set (Pack of 3)',
    slug: 'soft-organic-cotton-newborn-onesie-set',
    description: '100% GOTS certified organic cotton bodysuits with press-stud snaps for easy diaper changes.',
    category_id: 'cat-baby',
    subcategory_id: 'sub-baby-clothing',
    category: 'baby',
    subcategory: 'Baby Clothing',
    gender: 'baby',
    age_group: '0-1M',
    size: '0-1M, 1-3M',
    sku: 'LRGP-B-ONS-01',
    price: 1299,
    offer_price: 999,
    discount: 300,
    main_image: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&q=80&w=800',
    gallery_images: [],
    is_featured: true,
    is_active: true,
    availability: 'in_stock',
    fabric: '100% Organic Cotton',
    color: 'Ivory Cream',
    sort_order: 10,
  },
  {
    id: 'fp-b2',
    name: 'Royal Welcome Baby Luxury Gift Box',
    slug: 'royal-welcome-baby-luxury-gift-box',
    description: 'Includes 1 embroidered romper, 1 swaddle blanket, 1 cap, 2 pairs of booties, and 1 bib in an olive & gold gift box.',
    category_id: 'cat-baby',
    subcategory_id: 'sub-baby-gift-box',
    category: 'baby',
    subcategory: 'Baby Gift Box',
    gender: 'baby',
    age_group: '1-3M',
    size: '0-3M, 3-6M',
    sku: 'LRGP-B-GFT-02',
    price: 2999,
    offer_price: 2499,
    discount: 500,
    main_image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&q=80&w=800',
    gallery_images: [],
    is_featured: true,
    is_active: true,
    availability: 'in_stock',
    fabric: 'Pure Bamboo Cotton Blend',
    color: 'Gold & Ivory',
    sort_order: 11,
  },
  {
    id: 'fp-b3',
    name: 'Ultra-Soft Jacquard Fleece Swaddle Blanket',
    slug: 'ultra-soft-jacquard-fleece-swaddle-blanket',
    description: 'Breathable double-layered jacquard fleece blanket for ultimate baby warmth and comfort.',
    category_id: 'cat-baby',
    subcategory_id: 'sub-baby-blankets',
    category: 'baby',
    subcategory: 'Blankets',
    gender: 'baby',
    age_group: '3-6M',
    size: 'Free Size',
    sku: 'LRGP-B-BLK-03',
    price: 1499,
    offer_price: 1499,
    discount: 0,
    main_image: 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&q=80&w=800',
    gallery_images: [],
    is_featured: false,
    is_active: true,
    availability: 'in_stock',
    fabric: 'Micro-fleece',
    color: 'Warm Ivory',
    sort_order: 12,
  },
  {
    id: 'fp-b4',
    name: 'Infant Silk Blend First Birthday Kurta Set',
    slug: 'infant-silk-blend-first-birthday-kurta-set',
    description: 'Skin-friendly soft lined silk kurta set for 1+ year toddler birthday ceremonies.',
    category_id: 'cat-baby',
    subcategory_id: 'sub-baby-clothing',
    category: 'baby',
    subcategory: 'Baby Clothing',
    gender: 'baby',
    age_group: '1+ Year',
    size: '9-12M, 1+ Year',
    sku: 'LRGP-B-KRT-04',
    price: 1799,
    offer_price: 1499,
    discount: 300,
    main_image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=800',
    gallery_images: [],
    is_featured: true,
    is_active: true,
    availability: 'in_stock',
    fabric: 'Soft Lined Art Silk',
    color: 'Heritage Gold',
    sort_order: 13,
  },
  {
    id: 'fp-s1',
    name: 'Kanchipuram Pure Zari Bridal Silk Saree',
    slug: 'kanchipuram-pure-zari-bridal-silk-saree',
    description: 'Authentic heavy weight Silk Mark certified Kanchipuram silk saree with korvai border technique.',
    category_id: 'cat-sarees',
    subcategory_id: 'sub-sarees-silk',
    category: 'sarees',
    subcategory: 'Silk Sarees',
    gender: 'women',
    size: 'Free Size',
    sku: 'LRGP-S-KNC-01',
    price: 14999,
    offer_price: 12999,
    discount: 2000,
    main_image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800',
    gallery_images: [],
    is_featured: true,
    is_active: true,
    availability: 'in_stock',
    fabric: '100% Mulberry Silk',
    color: 'Deep Olive & Gold',
    sort_order: 14,
  },
  {
    id: 'fp-a1',
    name: 'Executive Bamboo Cotton Ankle Socks (Pack of 3)',
    slug: 'executive-bamboo-cotton-ankle-socks',
    description: 'Naturally antibacterial and moisture-wicking bamboo fiber socks with reinforced heel.',
    category_id: 'cat-accessories',
    subcategory_id: 'sub-acc-socks',
    category: 'accessories',
    subcategory: 'Socks',
    gender: 'unisex',
    size: 'Free Size',
    sku: 'LRGP-A-SCK-01',
    price: 599,
    offer_price: 499,
    discount: 100,
    main_image: 'https://images.unsplash.com/photo-1582966772680-860e372bb558?auto=format&fit=crop&q=80&w=800',
    gallery_images: [],
    is_featured: false,
    is_active: true,
    availability: 'in_stock',
    fabric: 'Bamboo Cotton Blend',
    color: 'Olive, White, Charcoal',
    sort_order: 15,
  },
  {
    id: 'fp-a2',
    name: 'Monogrammed Pure Cotton Handkerchief Box (Set of 6)',
    slug: 'monogrammed-pure-cotton-handkerchief-box',
    description: 'Gentle combed cotton handkerchiefs with classic stitched borders in a luxury presentation box.',
    category_id: 'cat-accessories',
    subcategory_id: 'sub-acc-handkerchiefs',
    category: 'accessories',
    subcategory: 'Handkerchiefs',
    gender: 'unisex',
    size: 'Standard',
    sku: 'LRGP-A-HNK-02',
    price: 799,
    offer_price: 799,
    discount: 0,
    main_image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=800',
    gallery_images: [],
    is_featured: true,
    is_active: true,
    availability: 'in_stock',
    fabric: '100% Combed Cotton',
    color: 'Pure White',
    sort_order: 16,
  },
];

const SEED_FASHION_AGE_GROUPS = [
  { id: 'ag-1', name: '0–1 Month', slug: '0-1M', is_active: true, sort_order: 1 },
  { id: 'ag-2', name: '1–3 Months', slug: '1-3M', is_active: true, sort_order: 2 },
  { id: 'ag-3', name: '3–6 Months', slug: '3-6M', is_active: true, sort_order: 3 },
  { id: 'ag-4', name: '6–9 Months', slug: '6-9M', is_active: true, sort_order: 4 },
  { id: 'ag-5', name: '9–12 Months', slug: '9-12M', is_active: true, sort_order: 5 },
  { id: 'ag-6', name: '12–18 Months', slug: '12-18M', is_active: true, sort_order: 6 },
  { id: 'ag-7', name: '18–24 Months', slug: '18-24M', is_active: true, sort_order: 7 },
  { id: 'ag-8', name: '2–3 Years', slug: '2-3Y', is_active: true, sort_order: 8 },
  { id: 'ag-9', name: '3–4 Years', slug: '3-4Y', is_active: true, sort_order: 9 },
  { id: 'ag-10', name: '4–5 Years', slug: '4-5Y', is_active: true, sort_order: 10 },
];

const SEED_FASHION_SIZES = [
  // Clothing
  { id: 'sz-xs', name: 'XS', code: 'XS', size_category: 'clothing', target_audience: 'clothing', is_active: true, sort_order: 1 },
  { id: 'sz-s', name: 'S', code: 'S', size_category: 'clothing', target_audience: 'clothing', is_active: true, sort_order: 2 },
  { id: 'sz-m', name: 'M', code: 'M', size_category: 'clothing', target_audience: 'clothing', is_active: true, sort_order: 3 },
  { id: 'sz-l', name: 'L', code: 'L', size_category: 'clothing', target_audience: 'clothing', is_active: true, sort_order: 4 },
  { id: 'sz-xl', name: 'XL', code: 'XL', size_category: 'clothing', target_audience: 'clothing', is_active: true, sort_order: 5 },
  { id: 'sz-xxl', name: 'XXL', code: 'XXL', size_category: 'clothing', target_audience: 'clothing', is_active: true, sort_order: 6 },
  { id: 'sz-xxxl', name: 'XXXL', code: 'XXXL', size_category: 'clothing', target_audience: 'clothing', is_active: true, sort_order: 7 },
  { id: 'sz-free', name: 'Free Size', code: 'FREE', size_category: 'clothing', target_audience: 'all', is_active: true, sort_order: 8 },
  // Kids
  { id: 'sz-k-2-3', name: '2–3 Years', code: 'K-2-3Y', size_category: 'kids', target_audience: 'kids', is_active: true, sort_order: 9 },
  { id: 'sz-k-3-4', name: '3–4 Years', code: 'K-3-4Y', size_category: 'kids', target_audience: 'kids', is_active: true, sort_order: 10 },
  { id: 'sz-k-4-5', name: '4–5 Years', code: 'K-4-5Y', size_category: 'kids', target_audience: 'kids', is_active: true, sort_order: 11 },
  { id: 'sz-k-5-6', name: '5–6 Years', code: 'K-5-6Y', size_category: 'kids', target_audience: 'kids', is_active: true, sort_order: 12 },
  { id: 'sz-k-6-7', name: '6–7 Years', code: 'K-6-7Y', size_category: 'kids', target_audience: 'kids', is_active: true, sort_order: 13 },
  { id: 'sz-k-7-8', name: '7–8 Years', code: 'K-7-8Y', size_category: 'kids', target_audience: 'kids', is_active: true, sort_order: 14 },
  { id: 'sz-k-8-9', name: '8–9 Years', code: 'K-8-9Y', size_category: 'kids', target_audience: 'kids', is_active: true, sort_order: 15 },
  { id: 'sz-k-9-10', name: '9–10 Years', code: 'K-9-10Y', size_category: 'kids', target_audience: 'kids', is_active: true, sort_order: 16 },
  // Baby
  { id: 'sz-b-nb', name: 'Newborn', code: 'NB', size_category: 'baby', target_audience: 'baby', is_active: true, sort_order: 17 },
  { id: 'sz-b-0-3', name: '0–3 Months', code: '0-3M', size_category: 'baby', target_audience: 'baby', is_active: true, sort_order: 18 },
  { id: 'sz-b-3-6', name: '3–6 Months', code: '3-6M', size_category: 'baby', target_audience: 'baby', is_active: true, sort_order: 19 },
  { id: 'sz-b-6-9', name: '6–9 Months', code: '6-9M', size_category: 'baby', target_audience: 'baby', is_active: true, sort_order: 20 },
  { id: 'sz-b-9-12', name: '9–12 Months', code: '9-12M', size_category: 'baby', target_audience: 'baby', is_active: true, sort_order: 21 },
  { id: 'sz-b-12-18', name: '12–18 Months', code: '12-18M', size_category: 'baby', target_audience: 'baby', is_active: true, sort_order: 22 },
  { id: 'sz-b-18-24', name: '18–24 Months', code: '18-24M', size_category: 'baby', target_audience: 'baby', is_active: true, sort_order: 23 },
];

const SEED_FASHION_COLORS = [
  { id: 'col-black', name: 'Black', code: 'BLK', color_code: '#111827', is_active: true, sort_order: 1 },
  { id: 'col-white', name: 'White', code: 'WHT', color_code: '#FFFFFF', is_active: true, sort_order: 2 },
  { id: 'col-red', name: 'Red', code: 'RED', color_code: '#DC2626', is_active: true, sort_order: 3 },
  { id: 'col-blue', name: 'Blue', code: 'BLU', color_code: '#2563EB', is_active: true, sort_order: 4 },
  { id: 'col-green', name: 'Green', code: 'GRN', color_code: '#15803D', is_active: true, sort_order: 5 },
  { id: 'col-pink', name: 'Pink', code: 'PNK', color_code: '#EC4899', is_active: true, sort_order: 6 },
  { id: 'col-yellow', name: 'Yellow', code: 'YLW', color_code: '#EAB308', is_active: true, sort_order: 7 },
  { id: 'col-beige', name: 'Beige', code: 'BGE', color_code: '#D6C7A9', is_active: true, sort_order: 8 },
  { id: 'col-brown', name: 'Brown', code: 'BRN', color_code: '#78350F', is_active: true, sort_order: 9 },
  { id: 'col-maroon', name: 'Maroon', code: 'MRN', color_code: '#7F1D1D', is_active: true, sort_order: 10 },
  { id: 'col-navy', name: 'Navy Blue', code: 'NVY', color_code: '#1E3A8A', is_active: true, sort_order: 11 },
  { id: 'col-grey', name: 'Grey', code: 'GRY', color_code: '#6B7280', is_active: true, sort_order: 12 },
  { id: 'col-gold', name: 'Gold', code: 'GLD', color_code: '#D4AF37', is_active: true, sort_order: 13 },
  { id: 'col-silver', name: 'Silver', code: 'SLV', color_code: '#C0C0C0', is_active: true, sort_order: 14 },
];

const SEED_FASHION_FABRICS = [
  { id: 'fab-cotton', name: 'Cotton', description: 'Breathable natural everyday cotton fabric.', is_active: true, sort_order: 1 },
  { id: 'fab-silk', name: 'Silk', description: 'Rich lustrous natural silk for festive & bridal wear.', is_active: true, sort_order: 2 },
  { id: 'fab-art-silk', name: 'Art Silk', description: 'Lightweight sheen finish inspired by pure silk.', is_active: true, sort_order: 3 },
  { id: 'fab-banarasi-silk', name: 'Banarasi Silk', description: 'Heritage handloom Banarasi silk with zari motifs.', is_active: true, sort_order: 4 },
  { id: 'fab-georgette', name: 'Georgette', description: 'Flowy crinkled sheer weave for elegant drapes.', is_active: true, sort_order: 5 },
  { id: 'fab-chiffon', name: 'Chiffon', description: 'Feather-light translucent drape fabric.', is_active: true, sort_order: 6 },
  { id: 'fab-rayon', name: 'Rayon', description: 'Soft semi-synthetic breathable casual weave.', is_active: true, sort_order: 7 },
  { id: 'fab-linen', name: 'Linen', description: 'Cool organic flax weave ideal for warm weather.', is_active: true, sort_order: 8 },
  { id: 'fab-velvet', name: 'Velvet', description: 'Plush royal pile weave for grand occasions.', is_active: true, sort_order: 9 },
  { id: 'fab-satin', name: 'Satin', description: 'Smooth glossy finish with fluid movement.', is_active: true, sort_order: 10 },
  { id: 'fab-polyester', name: 'Polyester', description: 'Durable wrinkle-resistant everyday textile.', is_active: true, sort_order: 11 },
  { id: 'fab-net', name: 'Net', description: 'Delicate mesh fabric for embroidered overlays.', is_active: true, sort_order: 12 },
  { id: 'fab-crepe', name: 'Crepe', description: 'Crisp textured weave with graceful fall.', is_active: true, sort_order: 13 },
  { id: 'fab-organza', name: 'Organza', description: 'Crisp sheer silk-like weave for festive attire.', is_active: true, sort_order: 14 },
  { id: 'fab-wool', name: 'Wool', description: 'Warm natural insulating fibre for winterwear.', is_active: true, sort_order: 15 },
  { id: 'fab-denim', name: 'Denim', description: 'Sturdy twill weave for jeans & casual wear.', is_active: true, sort_order: 16 },
];

const SEED_FASHION_BANNERS = [
  { id: 'fb-main', name: 'Fashion Main Hero', page_slug: 'main', title: 'FASHION & FAMILY', subtitle: 'Style for Every Generation — Premium Ethnic & Family Apparel', image_desktop: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=1600', cta_text: 'EXPLORE COLLECTION', cta_link: '/fashion', is_active: true, sort_order: 1 },
  { id: 'fb-men', name: "Men's Collection", page_slug: 'men', title: "MEN'S COLLECTION", subtitle: 'Heritage Ethnic Kurtas, Tailored Formal Shirts & Premium Casuals', image_desktop: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=1600', cta_text: 'EXPLORE MEN', cta_link: '/fashion/men', is_active: true, sort_order: 2 },
  { id: 'fb-women', name: "Women's Collection", page_slug: 'women', title: "WOMEN'S COLLECTION", subtitle: 'Exquisite Silk Sarees, Handcrafted Kurtas & Luxury Occasionwear', image_desktop: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=1600', cta_text: 'EXPLORE WOMEN', cta_link: '/fashion/women', is_active: true, sort_order: 3 },
  { id: 'fb-kids', name: "Kids' Collection", page_slug: 'kids', title: "KIDS' COLLECTION", subtitle: 'Joyful Festive Wear & Everyday Apparel for Boys & Girls', image_desktop: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&q=80&w=1600', cta_text: 'EXPLORE KIDS', cta_link: '/fashion/kids', is_active: true, sort_order: 4 },
  { id: 'fb-baby', name: 'Baby Collection', page_slug: 'baby', title: 'BABY COLLECTION (0–1+ YEARS)', subtitle: '100% Organic Cotton Newborn Essentials, Gift Boxes & Swaddles', image_desktop: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&q=80&w=1600', cta_text: 'EXPLORE BABY', cta_link: '/fashion/baby', is_active: true, sort_order: 5 },
  { id: 'fb-sarees', name: 'Sarees Collection', page_slug: 'sarees', title: 'ROYAL SILK SAREES', subtitle: 'Pure Kanchipuram Silk, Banarasi Weaves & Festive Drapes', image_desktop: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=1600', cta_text: 'EXPLORE SAREES', cta_link: '/fashion/sarees', is_active: true, sort_order: 6 },
  { id: 'fb-accessories', name: 'Accessories Collection', page_slug: 'accessories', title: 'FASHION ACCESSORIES', subtitle: 'Combed Cotton Socks, Embroidered Caps & Luxury Handkerchiefs', image_desktop: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=1600', cta_text: 'EXPLORE ACCESSORIES', cta_link: '/fashion/accessories', is_active: true, sort_order: 7 },
];

const SEED_FASHION_COLLECTIONS = SEED_FASHION_CATEGORIES.map((sec, idx) => ({
  id: `col-${idx + 1}`,
  name: sec.name,
  slug: sec.slug,
  description: sec.description,
  banner_url: sec.banner_url,
  is_active: true,
  sort_order: idx + 1,
}));

let cache = null;

function ensureStoreLoaded() {
  if (cache) return cache;
  try {
    fs.mkdirSync(STORE_DIR, { recursive: true });
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      cache = JSON.parse(raw);
    } else {
      cache = {};
    }
  } catch (e) {
    console.warn('Could not read local store, initializing empty:', e.message);
    cache = {};
  }

  let modified = false;

  // Seed all core catalog, saree, silver, settings, price & store tables from seed_all_tables.json if missing
  if (fs.existsSync(SEED_ALL_PATH)) {
    try {
      const allSeeds = JSON.parse(fs.readFileSync(SEED_ALL_PATH, 'utf8'));
      for (const [tableName, rows] of Object.entries(allSeeds)) {
        if (!Array.isArray(cache[tableName]) || (cache[tableName].length === 0 && Array.isArray(rows) && rows.length > 0)) {
          cache[tableName] = Array.isArray(rows) ? rows.map((r) => ({ ...r })) : [];
          modified = true;
        }
      }
    } catch (e) {
      console.warn('Could not load seed_all_tables.json:', e.message);
    }
  }

  if (!Array.isArray(cache.fashion_categories) || cache.fashion_categories.length === 0) {
    cache.fashion_categories = SEED_FASHION_CATEGORIES.map((c) => ({ ...c }));
    modified = true;
  }
  if (!Array.isArray(cache.fashion_subcategories) || cache.fashion_subcategories.length === 0) {
    cache.fashion_subcategories = SEED_FASHION_SUBCATEGORIES.map((s) => ({ ...s }));
    modified = true;
  }
  if (!Array.isArray(cache.fashion_products) || cache.fashion_products.length === 0) {
    cache.fashion_products = SEED_FASHION_PRODUCTS.map((p) => ({ ...p }));
    modified = true;
  }
  if (!Array.isArray(cache.fashion_age_groups) || cache.fashion_age_groups.length === 0) {
    cache.fashion_age_groups = SEED_FASHION_AGE_GROUPS.map((a) => ({ ...a }));
    modified = true;
  }
  if (!Array.isArray(cache.fashion_sizes) || cache.fashion_sizes.length === 0) {
    cache.fashion_sizes = SEED_FASHION_SIZES.map((s) => ({ ...s }));
    modified = true;
  }
  if (!Array.isArray(cache.fashion_colors) || cache.fashion_colors.length === 0) {
    cache.fashion_colors = SEED_FASHION_COLORS.map((c) => ({ ...c }));
    modified = true;
  }
  if (!Array.isArray(cache.fashion_fabrics) || cache.fashion_fabrics.length === 0) {
    cache.fashion_fabrics = SEED_FASHION_FABRICS.map((f) => ({ ...f }));
    modified = true;
  }
  if (!Array.isArray(cache.fashion_banners) || cache.fashion_banners.length === 0) {
    cache.fashion_banners = SEED_FASHION_BANNERS.map((b) => ({ ...b }));
    modified = true;
  }
  if (!Array.isArray(cache.fashion_collections) || cache.fashion_collections.length === 0) {
    cache.fashion_collections = SEED_FASHION_COLLECTIONS.map((col) => ({ ...col }));
    modified = true;
  }
  if (!Array.isArray(cache.admin_users) || cache.admin_users.length === 0) {
    cache.admin_users = [
      {
        id: '00000000-0000-4000-8000-000000000001',
        username: 'admin',
        email: 'admin@lakshmigoldpalace.com',
        password_hash: '$2b$10$.pYAGQAPrf6yXb5PGz8jEuHLxyhDgU7je7oSH8ZSIUAaOJFlckFNu',
        created_at: '2026-03-01T00:00:00.000Z',
      },
    ];
    modified = true;
  }
  if (!Array.isArray(cache.storage_buckets) || cache.storage_buckets.length === 0) {
    cache.storage_buckets = [
      { id: 'product-images', name: 'product-images', public: true, file_size_limit: 10485760, created_at: '2026-03-01T00:00:00.000Z' },
      { id: 'admin-images', name: 'admin-images', public: true, file_size_limit: 10485760, created_at: '2026-03-01T00:00:00.000Z' },
      { id: 'scheme-images', name: 'scheme-images', public: true, file_size_limit: 10485760, created_at: '2026-03-01T00:00:00.000Z' },
      { id: 'fashion-images', name: 'fashion-images', public: true, file_size_limit: 10485760, created_at: '2026-03-01T00:00:00.000Z' },
      { id: 'banner-images', name: 'banner-images', public: true, file_size_limit: 15728640, created_at: '2026-03-01T00:00:00.000Z' },
      { id: 'category-images', name: 'category-images', public: true, file_size_limit: 10485760, created_at: '2026-03-01T00:00:00.000Z' },
      { id: 'store-images', name: 'store-images', public: true, file_size_limit: 10485760, created_at: '2026-03-01T00:00:00.000Z' },
    ];
    modified = true;
  }
  if (!Array.isArray(cache.storage_objects)) {
    cache.storage_objects = [];
    modified = true;
  }

  if (modified) saveStore();
  return cache;
}

function saveStore() {
  if (!cache) return;
  try {
    fs.mkdirSync(STORE_DIR, { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(cache, null, 2), 'utf8');
  } catch (e) {
    console.error('Failed to persist local store:', e.message);
  }
}

function safeDecode(str) {
  try {
    return decodeURIComponent(str);
  } catch {
    return str;
  }
}

function matchesQuery(row, queryObj) {
  for (const [key, rawValue] of Object.entries(queryObj || {})) {
    if (['select', 'order', 'limit', 'offset'].includes(key)) continue;
    const value = String(rawValue);

    // Handle top-level PostgREST `or=(col.op.val,col2.op.val)` parameter
    if (key === 'or') {
      const cleaned = safeDecode(value).replace(/^\(|\)$/g, '');
      const parts = cleaned.split(',');
      const ok = parts.some((cond) => {
        const cm = cond.trim().match(/^(\w+)\.(eq|neq|ilike|like)\.(.+)$/);
        if (!cm) return false;
        const [, cCol, cOp, cVal] = cm;
        if (cOp === 'eq') return String(row[cCol] ?? '') === cVal;
        if (cOp === 'neq') return String(row[cCol] ?? '') !== cVal;
        return String(row[cCol] || '').toLowerCase().includes(cVal.replace(/%/g, '').toLowerCase());
      });
      if (!ok) return false;
      continue;
    }

    // Handle PostgREST `not.<op>.<val>` (e.g. `not.is.null`, `not.eq.foo`)
    const notMatch = value.match(/^not\.(eq|neq|gt|gte|lt|lte|like|ilike|in|is)\.(.+)$/);
    if (notMatch) {
      const [, innerOp, innerVal] = notMatch;
      const single = matchesQuery(row, { [key]: `${innerOp}.${innerVal}` });
      if (single) return false;
      continue;
    }

    const match = value.match(/^(eq|neq|gt|gte|lt|lte|like|ilike|in|is|or)\.(.+)$/);
    if (!match) {
      if (String(row[key]) !== value) return false;
      continue;
    }
    const [, op, rawVal] = match;
    const val = safeDecode(rawVal);

    if (op === 'eq') {
      if (val === 'true' || val === 'false') {
        if (Boolean(row[key]) !== (val === 'true')) return false;
      } else if (String(row[key] ?? '') !== val) {
        return false;
      }
    } else if (op === 'neq') {
      if (String(row[key] ?? '') === val) return false;
    } else if (op === 'is') {
      if (val === 'null' && row[key] !== null && row[key] !== undefined) return false;
      if (val === 'not.null' && (row[key] === null || row[key] === undefined)) return false;
    } else if (op === 'in') {
      const cleaned = val.replace(/^\(|\)$/g, '');
      const set = new Set(cleaned.split(',').map((s) => s.trim()));
      if (!set.has(String(row[key] ?? ''))) return false;
    } else if (op === 'ilike' || op === 'like') {
      const needle = val.replace(/%/g, '').toLowerCase();
      if (!String(row[key] || '').toLowerCase().includes(needle)) return false;
    } else if (op === 'gt') {
      if (!(Number(row[key]) > Number(val))) return false;
    } else if (op === 'gte') {
      if (!(Number(row[key]) >= Number(val))) return false;
    } else if (op === 'lt') {
      if (!(Number(row[key]) < Number(val))) return false;
    } else if (op === 'lte') {
      if (!(Number(row[key]) <= Number(val))) return false;
    } else if (op === 'or') {
      const cleaned = val.replace(/^\(|\)$/g, '');
      const parts = cleaned.split(',');
      const ok = parts.some((cond) => {
        const cm = cond.match(/^(\w+)\.(eq|neq|ilike|like)\.(.+)$/);
        if (!cm) return false;
        const [, cCol, cOp, cVal] = cm;
        if (cOp === 'eq') return String(row[cCol] ?? '') === cVal;
        if (cOp === 'neq') return String(row[cCol] ?? '') !== cVal;
        return String(row[cCol] || '').toLowerCase().includes(cVal.replace(/%/g, '').toLowerCase());
      });
      if (!ok) return false;
    }
  }
  return true;
}

function handleLocalRest(table, method, queryObj, bodyData) {
  const store = ensureStoreLoaded();
  if (!Array.isArray(store[table])) {
    store[table] = [];
  }

  if (method === 'GET' || method === 'HEAD') {
    let rows = store[table].filter((r) => matchesQuery(r, queryObj));
    if (queryObj && queryObj.order) {
      const [col, dir] = String(queryObj.order).split('.');
      const isDesc = dir && dir.toLowerCase() === 'desc';
      rows.sort((a, b) => {
        const av = a[col];
        const bv = b[col];
        if (av === bv) return 0;
        if (av === undefined || av === null) return 1;
        if (bv === undefined || bv === null) return -1;
        return (av > bv ? 1 : -1) * (isDesc ? -1 : 1);
      });
    }
    const total = rows.length;
    if (queryObj && queryObj.offset) rows = rows.slice(parseInt(queryObj.offset, 10));
    if (queryObj && queryObj.limit) rows = rows.slice(0, parseInt(queryObj.limit, 10));

    // Resolve PostgREST-style relational joins e.g. select=*,silver_categories(id,name,slug)
    const selectStr = String(queryObj?.select || '');
    if (selectStr && selectStr.includes('(') && rows.length > 0) {
      const relations = [];
      selectStr.replace(/(\w+)\s*\(([^)]*)\)/g, (_, relTable) => {
        relations.push(relTable);
        return '';
      });
      if (relations.length > 0) {
        rows = rows.map((r) => ({ ...r }));
        for (const relTable of relations) {
          const relRows = Array.isArray(store[relTable]) ? store[relTable] : [];
          const relMap = new Map(relRows.map((item) => [String(item.id), item]));
          for (const row of rows) {
            let fkVal =
              row[`${relTable.replace(/s$/, '')}_id`] ||
              row[`${relTable}_id`] ||
              row.category_id ||
              row.subcategory_id;
            if (relTable === 'silver_categories') fkVal = row.silver_category_id || row.category_id;
            if (relTable === 'saree_categories') fkVal = row.saree_category_id || row.category_id;
            if (relTable === 'fashion_categories') fkVal = row.category_id || row.fashion_category_id;
            if (relTable === 'fashion_subcategories') fkVal = row.subcategory_id;
            if (relTable === 'categories') fkVal = row.category_id;
            row[relTable] = (fkVal && relMap.get(String(fkVal))) || null;
          }
        }
      }
    }

    return { status: 200, rows, count: total };
  }

  if (method === 'POST') {
    const items = Array.isArray(bodyData) ? bodyData : [bodyData];
    const inserted = [];
    for (const raw of items) {
      const item = { ...raw };
      // Uniqueness checks for fashion_categories and fashion_subcategories
      if (table === 'fashion_categories' && item.slug) {
        const dupSlug = store[table].find(
          (r) => String(r.slug || '').toLowerCase() === String(item.slug).toLowerCase()
        );
        if (dupSlug) {
          return {
            status: 409,
            error: { message: `Category slug "${item.slug}" already exists.`, code: '23505' },
          };
        }
      }
      if (table === 'fashion_subcategories' && item.parent_category_id && item.name) {
        const dupSub = store[table].find(
          (r) =>
            String(r.parent_category_id) === String(item.parent_category_id) &&
            (String(r.name || '').toLowerCase() === String(item.name).toLowerCase() ||
              (item.slug && String(r.slug || '').toLowerCase() === String(item.slug).toLowerCase()))
        );
        if (dupSub) {
          return {
            status: 409,
            error: { message: `Subcategory "${item.name}" already exists under this category.`, code: '23505' },
          };
        }
      }
      if (table === 'fashion_products') {
        if (item.slug) {
          const dupProdSlug = store[table].find(
            (r) => String(r.slug || '').toLowerCase() === String(item.slug).toLowerCase()
          );
          if (dupProdSlug) {
            return {
              status: 409,
              error: { message: `Product slug "${item.slug}" already exists.`, code: '23505' },
            };
          }
        }
        if (item.sku) {
          const dupProdSku = store[table].find(
            (r) => String(r.sku || '').toLowerCase() === String(item.sku).toLowerCase()
          );
          if (dupProdSku) {
            return {
              status: 409,
              error: { message: `Product SKU "${item.sku}" is already in use.`, code: '23505' },
            };
          }
        }
      }
      if (table === 'fashion_age_groups') {
        const dup = store[table].find(
          (r) =>
            (item.name && String(r.name || '').toLowerCase() === String(item.name).toLowerCase()) ||
            (item.slug && String(r.slug || '').toLowerCase() === String(item.slug).toLowerCase())
        );
        if (dup) {
          return { status: 409, error: { message: `Age group "${item.name || item.slug}" already exists.`, code: '23505' } };
        }
      }
      if (table === 'fashion_sizes') {
        const cat = String(item.size_category || item.target_audience || 'clothing').toLowerCase();
        const dup = store[table].find(
          (r) =>
            String(r.size_category || r.target_audience || 'clothing').toLowerCase() === cat &&
            String(r.name || '').toLowerCase() === String(item.name || '').toLowerCase()
        );
        if (dup) {
          return { status: 409, error: { message: `Size "${item.name}" already exists in ${cat}.`, code: '23505' } };
        }
      }
      if (table === 'fashion_colors') {
        const dup = store[table].find(
          (r) =>
            (item.name && String(r.name || '').toLowerCase() === String(item.name).toLowerCase()) ||
            (item.code && String(r.code || '').toLowerCase() === String(item.code).toLowerCase())
        );
        if (dup) {
          return { status: 409, error: { message: `Colour "${item.name}" (or code "${item.code}") already exists.`, code: '23505' } };
        }
      }
      if (table === 'fashion_fabrics') {
        const dup = store[table].find(
          (r) => item.name && String(r.name || '').toLowerCase() === String(item.name).toLowerCase()
        );
        if (dup) {
          return { status: 409, error: { message: `Fabric "${item.name}" already exists.`, code: '23505' } };
        }
      }

      if (!item.id) item.id = crypto.randomUUID();
      if (!item.created_at) item.created_at = new Date().toISOString();
      item.updated_at = new Date().toISOString();
      store[table].push(item);
      inserted.push(item);
    }
    saveStore();
    return { status: 201, rows: inserted };
  }

  if (method === 'PATCH') {
    const updated = [];
    for (let i = 0; i < store[table].length; i++) {
      if (matchesQuery(store[table][i], queryObj)) {
        const nextRow = { ...store[table][i], ...bodyData, updated_at: new Date().toISOString() };
        if (table === 'fashion_categories' && nextRow.slug) {
          const dupSlug = store[table].find(
            (r, idx) =>
              idx !== i && String(r.slug || '').toLowerCase() === String(nextRow.slug).toLowerCase()
          );
          if (dupSlug) {
            return {
              status: 409,
              error: { message: `Category slug "${nextRow.slug}" already exists.`, code: '23505' },
            };
          }
        }
        if (table === 'fashion_subcategories' && nextRow.parent_category_id && (nextRow.name || nextRow.slug)) {
          const dupSub = store[table].find(
            (r, idx) =>
              idx !== i &&
              String(r.parent_category_id) === String(nextRow.parent_category_id) &&
              (String(r.name || '').toLowerCase() === String(nextRow.name || '').toLowerCase() ||
                (nextRow.slug && String(r.slug || '').toLowerCase() === String(nextRow.slug).toLowerCase()))
          );
          if (dupSub) {
            return {
              status: 409,
              error: { message: `Subcategory "${nextRow.name || nextRow.slug}" already exists under this category.`, code: '23505' },
            };
          }
        }
        if (table === 'fashion_products') {
          if (nextRow.slug) {
            const dupProdSlug = store[table].find(
              (r, idx) =>
                idx !== i && String(r.slug || '').toLowerCase() === String(nextRow.slug).toLowerCase()
            );
            if (dupProdSlug) {
              return {
                status: 409,
                error: { message: `Product slug "${nextRow.slug}" already exists.`, code: '23505' },
              };
            }
          }
          if (nextRow.sku) {
            const dupProdSku = store[table].find(
              (r, idx) =>
                idx !== i && String(r.sku || '').toLowerCase() === String(nextRow.sku).toLowerCase()
            );
            if (dupProdSku) {
              return {
                status: 409,
                error: { message: `Product SKU "${nextRow.sku}" is already in use.`, code: '23505' },
              };
            }
          }
        }
        if (table === 'fashion_age_groups') {
          const dup = store[table].find(
            (r, idx) =>
              idx !== i &&
              ((nextRow.name && String(r.name || '').toLowerCase() === String(nextRow.name).toLowerCase()) ||
                (nextRow.slug && String(r.slug || '').toLowerCase() === String(nextRow.slug).toLowerCase()))
          );
          if (dup) {
            return { status: 409, error: { message: `Age group "${nextRow.name || nextRow.slug}" already exists.`, code: '23505' } };
          }
        }
        if (table === 'fashion_sizes') {
          const cat = String(nextRow.size_category || nextRow.target_audience || 'clothing').toLowerCase();
          const dup = store[table].find(
            (r, idx) =>
              idx !== i &&
              String(r.size_category || r.target_audience || 'clothing').toLowerCase() === cat &&
              String(r.name || '').toLowerCase() === String(nextRow.name || '').toLowerCase()
          );
          if (dup) {
            return { status: 409, error: { message: `Size "${nextRow.name}" already exists in ${cat}.`, code: '23505' } };
          }
        }
        if (table === 'fashion_colors') {
          const dup = store[table].find(
            (r, idx) =>
              idx !== i &&
              ((nextRow.name && String(r.name || '').toLowerCase() === String(nextRow.name).toLowerCase()) ||
                (nextRow.code && String(r.code || '').toLowerCase() === String(nextRow.code).toLowerCase()))
          );
          if (dup) {
            return { status: 409, error: { message: `Colour "${nextRow.name}" (or code "${nextRow.code}") already exists.`, code: '23505' } };
          }
        }
        if (table === 'fashion_fabrics') {
          const dup = store[table].find(
            (r, idx) =>
              idx !== i &&
              nextRow.name &&
              String(r.name || '').toLowerCase() === String(nextRow.name).toLowerCase()
          );
          if (dup) {
            return { status: 409, error: { message: `Fabric "${nextRow.name}" already exists.`, code: '23505' } };
          }
        }
        store[table][i] = nextRow;
        updated.push(nextRow);
      }
    }
    saveStore();
    return { status: 200, rows: updated };
  }

  if (method === 'DELETE') {
    const deleted = [];
    const remaining = [];
    for (const row of store[table]) {
      if (matchesQuery(row, queryObj)) {
        deleted.push(row);
      } else {
        remaining.push(row);
      }
    }
    store[table] = remaining;
    saveStore();
    return { status: 200, rows: deleted };
  }

  return { status: 405, error: { message: 'Method not allowed' } };
}

module.exports = {
  handleLocalRest,
  ensureStoreLoaded,
  saveStore,
};
