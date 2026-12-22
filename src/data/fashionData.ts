export interface FashionCategory {
  id: string;
  name: string;
  slug: string;
  gender: string;
  parent_id?: string | null;
  subcategories: string[];
  image_url: string;
  banner_url: string;
  icon_url?: string;
  description: string;
  tagline?: string;
  offer_badge?: string;
  is_active?: boolean;
  show_on_homepage?: boolean;
  is_featured?: boolean;
  sort_order?: number;
  seo_title?: string;
  seo_description?: string;
  created_at?: string;
}

export interface FashionProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: 'men' | 'women' | 'kids' | 'baby' | 'sarees' | 'accessories';
  subcategory: string;
  gender: 'men' | 'women' | 'kids' | 'baby' | 'unisex';
  ageGroup?: string; // '0-1M' | '1-3M' | '3-6M' | '6-9M' | '9-12M' | '1+ Year'
  sizes: string[];
  sku: string;
  price: number;
  discountPrice?: number;
  mainImage: string;
  galleryImages: string[];
  isFeatured: boolean;
  availability: 'in_stock' | 'out_of_stock';
  fabric?: string;
  color?: string;
  occasion?: string;
  pattern?: string;
  createdAt?: string;
}

export interface FashionBanner {
  id: string;
  section: 'main' | 'men' | 'women' | 'kids' | 'baby' | 'sarees' | 'accessories';
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl: string;
}

export const BABY_AGE_GROUPS = [
  { id: 'all', label: 'All Ages' },
  { id: '0-1M', label: '0–1 Month' },
  { id: '1-3M', label: '1–3 Months' },
  { id: '3-6M', label: '3–6 Months' },
  { id: '6-9M', label: '6–9 Months' },
  { id: '9-12M', label: '9–12 Months' },
  { id: '1+ Year', label: '1+ Year' },
];

export const FASHION_MAIN_COLLECTIONS: FashionCategory[] = [
  {
    id: 'cat-men',
    name: 'MEN',
    slug: 'men',
    gender: 'men',
    parent_id: null,
    subcategories: [
      'T-Shirts',
      'Shirts',
      'Shorts',
      'Jeans',
      'Pants',
      'Formal Pants',
      'Kurta',
      'Innerwear',
      'Socks',
      'Handkerchiefs'
    ],
    image_url: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=800',
    banner_url: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=1600',
    icon_url: '',
    tagline: 'Royal Ethnic & Tailored Menswear',
    offer_badge: 'NEW SEASON',
    is_active: true,
    show_on_homepage: true,
    is_featured: true,
    sort_order: 1,
    seo_title: "Men's Ethnic & Formal Wear | Lakshmi R Gold Palace",
    seo_description: 'Shop heritage ethnic kurtas, crisp formal shirts, premium denim, and tailored trousers for men.',
    description: 'Heritage ethnic kurtas, crisp formal shirts, premium denim, and tailored trousers.'
  },
  {
    id: 'cat-women',
    name: 'WOMEN',
    slug: 'women',
    gender: 'women',
    parent_id: null,
    subcategories: [
      'Tops',
      'T-Shirts',
      'Jeans',
      'Shorts',
      'Shapewear',
      'Skorts',
      'Night Suits',
      'Long Dresses',
      'Sarees',
      'Silk Sarees',
      'Fancy Sarees',
      'Kurtas',
      'Pants'
    ],
    image_url: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=800',
    banner_url: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=1600',
    icon_url: '',
    tagline: 'Graceful Silk Sarees & Designer Kurtas',
    offer_badge: 'FESTIVE EDIT',
    is_active: true,
    show_on_homepage: true,
    is_featured: true,
    sort_order: 2,
    seo_title: "Women's Sarees, Kurtas & Dresses | Lakshmi R Gold Palace",
    seo_description: 'Explore royal silk sarees, handcrafted designer kurtas, elegant long dresses & luxury casualwear.',
    description: 'Royal silk sarees, handcrafted designer kurtas, elegant long dresses & luxury casualwear.'
  },
  {
    id: 'cat-kids',
    name: 'KIDS',
    slug: 'kids',
    gender: 'kids',
    parent_id: null,
    subcategories: [
      'Kids Collection',
      'Boys',
      'Girls',
      'Kids Clothing',
      'Girl Baby Collection',
      'Kids Accessories'
    ],
    image_url: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&q=80&w=800',
    banner_url: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&q=80&w=1600',
    icon_url: '',
    tagline: 'Festive & Everyday Comfort for Kids',
    offer_badge: 'TRENDING',
    is_active: true,
    show_on_homepage: true,
    is_featured: true,
    sort_order: 3,
    seo_title: "Kids' Ethnic & Casual Apparel | Lakshmi R Gold Palace",
    seo_description: 'Charming festive traditional outfits, playful ethnic wear, and durable daily essentials for kids.',
    description: 'Charming festive traditional outfits, playful ethnic wear, and durable daily essentials.'
  },
  {
    id: 'cat-baby',
    name: 'BABY',
    slug: 'baby',
    gender: 'baby',
    parent_id: null,
    subcategories: [
      'Baby Clothing',
      'Girl Baby Collection',
      'Baby Gift Box',
      'Blankets'
    ],
    image_url: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&q=80&w=800',
    banner_url: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&q=80&w=1600',
    icon_url: '',
    tagline: '100% Organic Cotton Newborn Care',
    offer_badge: 'ORGANIC',
    is_active: true,
    show_on_homepage: true,
    is_featured: true,
    sort_order: 4,
    seo_title: 'Organic Baby Clothing & Gift Boxes | Lakshmi R Gold Palace',
    seo_description: '100% organic cotton babywear, newborn gift sets, age-calibrated apparel & swaddle blankets.',
    description: '100% organic cotton babywear, newborn gift sets, age-calibrated apparel & swaddle blankets.'
  },
  {
    id: 'cat-sarees',
    name: 'SAREES',
    slug: 'sarees',
    gender: 'women',
    parent_id: null,
    subcategories: [
      'Silk Sarees',
      'Fancy Sarees',
      'Cotton Sarees',
      'Traditional Sarees',
      'Party Wear Sarees'
    ],
    image_url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800',
    banner_url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=1600',
    icon_url: '',
    tagline: 'Handwoven Silk & Pure Zari Heritage',
    offer_badge: 'SIGNATURE',
    is_active: true,
    show_on_homepage: true,
    is_featured: true,
    sort_order: 5,
    seo_title: 'Handwoven Silk & Bridal Sarees | Lakshmi R Gold Palace',
    seo_description: 'Bespoke handwoven silk sarees with pure zari borders, Banarasi weaves & festive organza.',
    description: 'Bespoke handwoven silk sarees with pure zari borders, Banarasi weaves & festive organza.'
  },
  {
    id: 'cat-accessories',
    name: 'ACCESSORIES',
    slug: 'accessories',
    gender: 'all',
    parent_id: null,
    subcategories: [
      'Caps',
      'Socks',
      'Masks',
      'Handkerchiefs'
    ],
    image_url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=800',
    banner_url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=1600',
    icon_url: '',
    tagline: 'Everyday Luxury Finishing Touches',
    offer_badge: 'ESSENTIALS',
    is_active: true,
    show_on_homepage: true,
    is_featured: false,
    sort_order: 6,
    seo_title: 'Fashion Accessories & Essentials | Lakshmi R Gold Palace',
    seo_description: 'Premium combed cotton socks, embroidered caps, luxury handkerchiefs & protective masks.',
    description: 'Premium combed cotton socks, embroidered caps, luxury handkerchiefs & protective masks.'
  }
];

export const DEFAULT_FASHION_BANNERS: FashionBanner[] = [
  {
    id: 'b-main',
    section: 'main',
    title: 'FASHION & FAMILY',
    subtitle: 'Style for Every Generation — Royal Ethnic & Family Apparel',
    imageUrl: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=1600',
    linkUrl: '/fashion'
  },
  {
    id: 'b-men',
    section: 'men',
    title: 'MEN\'S COLLECTION',
    subtitle: 'Timeless Kurta Sets, Crisp Formal Shirts & Tailored Trousers',
    imageUrl: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=1600',
    linkUrl: '/fashion/men'
  },
  {
    id: 'b-women',
    section: 'women',
    title: 'WOMEN\'S COLLECTION',
    subtitle: 'Royal Silk Kurtas, Designer Anarkalis & Festive Ethnicwear',
    imageUrl: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=1600',
    linkUrl: '/fashion/women'
  },
  {
    id: 'b-kids',
    section: 'kids',
    title: 'KIDS\' COLLECTION',
    subtitle: 'Festive Pattu Pavadai, Ethnic Dhoti Sets & Everyday Comfort',
    imageUrl: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&q=80&w=1600',
    linkUrl: '/fashion/kids'
  },
  {
    id: 'b-baby',
    section: 'baby',
    title: 'BABY COLLECTION',
    subtitle: '100% Organic Newborn Apparel & Calibrated Age-Group Fashion',
    imageUrl: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&q=80&w=1600',
    linkUrl: '/fashion/baby'
  },
  {
    id: 'b-sarees',
    section: 'sarees',
    title: 'FASHION SAREES COLLECTION',
    subtitle: 'Pure Tissue Silk, Banarasi Weaves & Partywear Elegance',
    imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=1600',
    linkUrl: '/fashion/sarees'
  },
  {
    id: 'b-accessories',
    section: 'accessories',
    title: 'LUXURY ACCESSORIES',
    subtitle: 'Combed Cotton Socks, Monogrammed Handkerchiefs & Caps',
    imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=1600',
    linkUrl: '/fashion/accessories'
  }
];

export const INITIAL_FASHION_PRODUCTS: FashionProduct[] = [
  // MEN
  {
    id: 'fp-m1',
    name: 'Royal Heritage Embroidered Silk Kurta Set',
    slug: 'royal-heritage-embroidered-silk-kurta-set',
    description: 'Crafted from rich dupion silk with delicate zari embroidery along the mandarin collar and cuffs. Paired with a comfortable churidar.',
    category: 'men',
    subcategory: 'Kurta',
    gender: 'men',
    sizes: ['38 (S)', '40 (M)', '42 (L)', '44 (XL)'],
    sku: 'LRGP-M-KRT-01',
    price: 3499,
    discountPrice: 2899,
    mainImage: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=800',
    galleryImages: ['https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=800'],
    isFeatured: true,
    availability: 'in_stock',
    fabric: 'Dupion Silk Blend',
    color: 'Ivory & Gold Accent',
    occasion: 'Festive / Wedding'
  },
  {
    id: 'fp-m2',
    name: 'Classic Egyptian Cotton Formal Shirt',
    slug: 'classic-egyptian-cotton-formal-shirt',
    description: 'Tailored 100% long-staple Egyptian cotton shirt featuring an elegant spread collar and single-button rounded cuffs.',
    category: 'men',
    subcategory: 'Shirts',
    gender: 'men',
    sizes: ['39', '40', '42', '44'],
    sku: 'LRGP-M-SHR-02',
    price: 1899,
    discountPrice: 1599,
    mainImage: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&q=80&w=800',
    galleryImages: [],
    isFeatured: true,
    availability: 'in_stock',
    fabric: '100% Egyptian Cotton',
    color: 'Crisp White',
    occasion: 'Formal'
  },
  {
    id: 'fp-m3',
    name: 'Tailored Slim-Fit Formal Trousers',
    slug: 'tailored-slim-fit-formal-trousers',
    description: 'Wrinkle-resistant wool-blend formal trousers with a smooth flat front finish.',
    category: 'men',
    subcategory: 'Formal Pants',
    gender: 'men',
    sizes: ['30', '32', '34', '36', '38'],
    sku: 'LRGP-M-PNT-03',
    price: 2199,
    mainImage: 'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?auto=format&fit=crop&q=80&w=800',
    galleryImages: [],
    isFeatured: false,
    availability: 'in_stock',
    fabric: 'Poly-Viscose Wool Blend',
    color: 'Charcoal Olive',
    occasion: 'Formal'
  },
  {
    id: 'fp-m4',
    name: 'Casual Printed Pima Cotton T-Shirt',
    slug: 'casual-printed-pima-cotton-t-shirt',
    description: 'Ultra-soft Pima cotton t-shirt with subtle brand chest embroidery.',
    category: 'men',
    subcategory: 'T-Shirts',
    gender: 'men',
    sizes: ['S', 'M', 'L', 'XL'],
    sku: 'LRGP-M-TSH-04',
    price: 999,
    discountPrice: 799,
    mainImage: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=800',
    galleryImages: [],
    isFeatured: false,
    availability: 'in_stock',
    fabric: '100% Pima Cotton',
    color: 'Deep Olive',
    occasion: 'Casual'
  },

  // WOMEN
  {
    id: 'fp-w1',
    name: 'Golden Zari Chanderi Silk Kurta & Pants Set',
    slug: 'golden-zari-chanderi-silk-kurta-pants-set',
    description: 'Bespoke Chanderi silk kurta featuring fine hand-block gold foil printing and matching straight pants with silk organza dupatta.',
    category: 'women',
    subcategory: 'Kurtas',
    gender: 'women',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    sku: 'LRGP-W-KRT-01',
    price: 4299,
    discountPrice: 3699,
    mainImage: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=800',
    galleryImages: [],
    isFeatured: true,
    availability: 'in_stock',
    fabric: 'Chanderi Silk',
    color: 'Olive Gold',
    occasion: 'Festive'
  },
  {
    id: 'fp-w2',
    name: 'Elegance Handwoven Tissue Silk Saree',
    slug: 'elegance-handwoven-tissue-silk-saree',
    description: 'Heritage handwoven tissue saree with woven gold brocade border and matching unstitched blouse piece.',
    category: 'women',
    subcategory: 'Silk Sarees',
    gender: 'women',
    sizes: ['Free Size'],
    sku: 'LRGP-W-SAR-02',
    price: 8999,
    discountPrice: 7499,
    mainImage: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800',
    galleryImages: [],
    isFeatured: true,
    availability: 'in_stock',
    fabric: 'Pure Tissue Silk',
    color: 'Antique Gold',
    occasion: 'Bridal / Party'
  },
  {
    id: 'fp-w3',
    name: 'Flowing Anarkali Long Festive Dress',
    slug: 'flowing-anarkali-long-festive-dress',
    description: 'Floor-length georgette Anarkali dress featuring intricate sequins embroidery around the bodice.',
    category: 'women',
    subcategory: 'Long Dresses',
    gender: 'women',
    sizes: ['S', 'M', 'L', 'XL'],
    sku: 'LRGP-W-DRS-03',
    price: 3899,
    mainImage: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&q=80&w=800',
    galleryImages: [],
    isFeatured: false,
    availability: 'in_stock',
    fabric: 'Georgette & Net',
    color: 'Heritage Emerald',
    occasion: 'Festive'
  },

  // KIDS
  {
    id: 'fp-k1',
    name: 'Little Prince South Silk Kurta & Dhoti Set',
    slug: 'little-prince-south-silk-kurta-dhoti-set',
    description: 'Pre-stitched silk dhoti paired with an embroidered silk kurta designed for comfort during festive celebrations.',
    category: 'kids',
    subcategory: 'Boys',
    gender: 'kids',
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    sku: 'LRGP-K-DHT-01',
    price: 1999,
    discountPrice: 1699,
    mainImage: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&q=80&w=800',
    galleryImages: [],
    isFeatured: true,
    availability: 'in_stock',
    fabric: 'Art Silk Blend',
    color: 'Ivory Gold',
    occasion: 'Festive'
  },
  {
    id: 'fp-k2',
    name: 'Princess Pattu Pavadai Lehanga Set',
    slug: 'princess-pattu-pavadai-lehanga-set',
    description: 'Traditional South Indian Pattu Pavadai with gold zari border and contrasting embroidered blouse.',
    category: 'kids',
    subcategory: 'Girl Baby Collection',
    gender: 'kids',
    sizes: ['1-2Y', '3-4Y', '5-6Y'],
    sku: 'LRGP-K-PAT-02',
    price: 2499,
    mainImage: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&q=80&w=800',
    galleryImages: [],
    isFeatured: true,
    availability: 'in_stock',
    fabric: 'Kanchi Silk Blend',
    color: 'Olive Green & Amber Gold',
    occasion: 'Traditional'
  },

  // BABY (AGE CALIBRATED)
  {
    id: 'fp-b1',
    name: 'Soft Organic Cotton Newborn Onesie Set (Pack of 3)',
    slug: 'soft-organic-cotton-newborn-onesie-set',
    description: '100% GOTS certified organic cotton bodysuits with press-stud snaps for easy diaper changes.',
    category: 'baby',
    subcategory: 'Baby Clothing',
    gender: 'baby',
    ageGroup: '0-1M',
    sizes: ['0-1M', '1-3M'],
    sku: 'LRGP-B-ONS-01',
    price: 1299,
    discountPrice: 999,
    mainImage: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&q=80&w=800',
    galleryImages: [],
    isFeatured: true,
    availability: 'in_stock',
    fabric: '100% Organic Cotton',
    color: 'Ivory Cream'
  },
  {
    id: 'fp-b2',
    name: 'Royal Welcome Baby Luxury Gift Box',
    slug: 'royal-welcome-baby-luxury-gift-box',
    description: 'Includes 1 embroidered romper, 1 swaddle blanket, 1 cap, 2 pairs of booties, and 1 bib in an olive & gold gift box.',
    category: 'baby',
    subcategory: 'Baby Gift Box',
    gender: 'baby',
    ageGroup: '1-3M',
    sizes: ['0-3M', '3-6M'],
    sku: 'LRGP-B-GFT-02',
    price: 2999,
    discountPrice: 2499,
    mainImage: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&q=80&w=800',
    galleryImages: [],
    isFeatured: true,
    availability: 'in_stock',
    fabric: 'Pure Bamboo Cotton Blend',
    color: 'Gold & Ivory'
  },
  {
    id: 'fp-b3',
    name: 'Ultra-Soft Jacquard Fleece Swaddle Blanket',
    slug: 'ultra-soft-jacquard-fleece-swaddle-blanket',
    description: 'Breathable double-layered jacquard fleece blanket for ultimate baby warmth and comfort.',
    category: 'baby',
    subcategory: 'Blankets',
    gender: 'baby',
    ageGroup: '3-6M',
    sizes: ['Free Size'],
    sku: 'LRGP-B-BLK-03',
    price: 1499,
    mainImage: 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&q=80&w=800',
    galleryImages: [],
    isFeatured: false,
    availability: 'in_stock',
    fabric: 'Micro-fleece',
    color: 'Warm Ivory'
  },
  {
    id: 'fp-b4',
    name: 'Infant Silk Blend First Birthday Kurta Set',
    slug: 'infant-silk-blend-first-birthday-kurta-set',
    description: 'Skin-friendly soft lined silk kurta set for 1+ year toddler birthday ceremonies.',
    category: 'baby',
    subcategory: 'Baby Clothing',
    gender: 'baby',
    ageGroup: '1+ Year',
    sizes: ['9-12M', '1+ Year'],
    sku: 'LRGP-B-KRT-04',
    price: 1799,
    discountPrice: 1499,
    mainImage: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=800',
    galleryImages: [],
    isFeatured: true,
    availability: 'in_stock',
    fabric: 'Soft Lined Art Silk',
    color: 'Heritage Gold'
  },

  // SAREES
  {
    id: 'fp-s1',
    name: 'Kanchipuram Pure Zari Bridal Silk Saree',
    slug: 'kanchipuram-pure-zari-bridal-silk-saree',
    description: 'Authentic heavy weight Silk Mark certified Kanchipuram silk saree with korvai border technique.',
    category: 'sarees',
    subcategory: 'Silk Sarees',
    gender: 'women',
    sizes: ['Free Size'],
    sku: 'LRGP-S-KNC-01',
    price: 14999,
    discountPrice: 12999,
    mainImage: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800',
    galleryImages: [],
    isFeatured: true,
    availability: 'in_stock',
    fabric: '100% Mulberry Silk',
    color: 'Deep Olive & Gold',
    occasion: 'Bridal'
  },

  // ACCESSORIES
  {
    id: 'fp-a1',
    name: 'Executive Bamboo Cotton Ankle Socks (Pack of 3)',
    slug: 'executive-bamboo-cotton-ankle-socks',
    description: 'Naturally antibacterial and moisture-wicking bamboo fiber socks with reinforced heel.',
    category: 'accessories',
    subcategory: 'Socks',
    gender: 'unisex',
    sizes: ['Free Size'],
    sku: 'LRGP-A-SCK-01',
    price: 599,
    discountPrice: 499,
    mainImage: 'https://images.unsplash.com/photo-1582966772680-860e372bb558?auto=format&fit=crop&q=80&w=800',
    galleryImages: [],
    isFeatured: false,
    availability: 'in_stock',
    fabric: 'Bamboo Cotton Blend',
    color: 'Olive, White, Charcoal'
  },
  {
    id: 'fp-a2',
    name: 'Monogrammed Pure Cotton Handkerchief Box (Set of 6)',
    slug: 'monogrammed-pure-cotton-handkerchief-box',
    description: 'Gentle combed cotton handkerchiefs with classic stitched borders in a luxury presentation box.',
    category: 'accessories',
    subcategory: 'Handkerchiefs',
    gender: 'unisex',
    sizes: ['Standard'],
    sku: 'LRGP-A-HNK-02',
    price: 799,
    mainImage: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=800',
    galleryImages: [],
    isFeatured: true,
    availability: 'in_stock',
    fabric: '100% Combed Cotton',
    color: 'Pure White'
  }
];

export interface FashionSubcategoryItem {
  id: string;
  parent_category_id: string;
  name: string;
  slug: string;
  group_title?: string;
  is_active: boolean;
  sort_order?: number;
}

export const INITIAL_FASHION_SUBCATEGORIES: FashionSubcategoryItem[] = [
  // MEN
  { id: 'sub-men-tshirts', parent_category_id: 'cat-men', name: 'T-Shirts', slug: 't-shirts', is_active: true, sort_order: 1 },
  { id: 'sub-men-shirts', parent_category_id: 'cat-men', name: 'Shirts', slug: 'shirts', is_active: true, sort_order: 2 },
  { id: 'sub-men-shorts', parent_category_id: 'cat-men', name: 'Shorts', slug: 'shorts', is_active: true, sort_order: 3 },
  { id: 'sub-men-jeans', parent_category_id: 'cat-men', name: 'Jeans', slug: 'jeans', is_active: true, sort_order: 4 },
  { id: 'sub-men-pants', parent_category_id: 'cat-men', name: 'Pants', slug: 'pants', is_active: true, sort_order: 5 },
  { id: 'sub-men-formal-pants', parent_category_id: 'cat-men', name: 'Formal Pants', slug: 'formal-pants', is_active: true, sort_order: 6 },
  { id: 'sub-men-kurta', parent_category_id: 'cat-men', name: 'Kurta', slug: 'kurta', is_active: true, sort_order: 7 },
  { id: 'sub-men-innerwear', parent_category_id: 'cat-men', name: 'Innerwear', slug: 'innerwear', is_active: true, sort_order: 8 },
  { id: 'sub-men-socks', parent_category_id: 'cat-men', name: 'Socks', slug: 'socks', is_active: true, sort_order: 9 },
  { id: 'sub-men-handkerchiefs', parent_category_id: 'cat-men', name: 'Handkerchiefs', slug: 'handkerchiefs', is_active: true, sort_order: 10 },

  // WOMEN
  { id: 'sub-women-tops', parent_category_id: 'cat-women', name: 'Tops', slug: 'tops', is_active: true, sort_order: 1 },
  { id: 'sub-women-tshirts', parent_category_id: 'cat-women', name: 'T-Shirts', slug: 't-shirts', is_active: true, sort_order: 2 },
  { id: 'sub-women-jeans', parent_category_id: 'cat-women', name: 'Jeans', slug: 'jeans', is_active: true, sort_order: 3 },
  { id: 'sub-women-shorts', parent_category_id: 'cat-women', name: 'Shorts', slug: 'shorts', is_active: true, sort_order: 4 },
  { id: 'sub-women-shapewear', parent_category_id: 'cat-women', name: 'Shapewear', slug: 'shapewear', is_active: true, sort_order: 5 },
  { id: 'sub-women-skorts', parent_category_id: 'cat-women', name: 'Skorts', slug: 'skorts', is_active: true, sort_order: 6 },
  { id: 'sub-women-nightsuits', parent_category_id: 'cat-women', name: 'Night Suits', slug: 'night-suits', is_active: true, sort_order: 7 },
  { id: 'sub-women-long-dresses', parent_category_id: 'cat-women', name: 'Long Dresses', slug: 'long-dresses', is_active: true, sort_order: 8 },
  { id: 'sub-women-sarees', parent_category_id: 'cat-women', name: 'Sarees', slug: 'sarees', is_active: true, sort_order: 9 },
  { id: 'sub-women-silk-sarees', parent_category_id: 'cat-women', name: 'Silk Sarees', slug: 'silk-sarees', is_active: true, sort_order: 10 },
  { id: 'sub-women-fancy-sarees', parent_category_id: 'cat-women', name: 'Fancy Sarees', slug: 'fancy-sarees', is_active: true, sort_order: 11 },
  { id: 'sub-women-kurtas', parent_category_id: 'cat-women', name: 'Kurtas', slug: 'kurtas', is_active: true, sort_order: 12 },
  { id: 'sub-women-pants', parent_category_id: 'cat-women', name: 'Pants', slug: 'pants', is_active: true, sort_order: 13 },

  // KIDS
  { id: 'sub-kids-collection', parent_category_id: 'cat-kids', name: 'Kids Collection', slug: 'kids-collection', is_active: true, sort_order: 1 },
  { id: 'sub-kids-boys', parent_category_id: 'cat-kids', name: 'Boys', slug: 'boys', is_active: true, sort_order: 2 },
  { id: 'sub-kids-girls', parent_category_id: 'cat-kids', name: 'Girls', slug: 'girls', is_active: true, sort_order: 3 },
  { id: 'sub-kids-clothing', parent_category_id: 'cat-kids', name: 'Kids Clothing', slug: 'kids-clothing', is_active: true, sort_order: 4 },
  { id: 'sub-kids-girl-baby', parent_category_id: 'cat-kids', name: 'Girl Baby Collection', slug: 'girl-baby-collection', is_active: true, sort_order: 5 },
  { id: 'sub-kids-accessories', parent_category_id: 'cat-kids', name: 'Kids Accessories', slug: 'kids-accessories', is_active: true, sort_order: 6 },

  // BABY
  { id: 'sub-baby-clothing', parent_category_id: 'cat-baby', name: 'Baby Clothing', slug: 'baby-clothing', is_active: true, sort_order: 1 },
  { id: 'sub-baby-girl-collection', parent_category_id: 'cat-baby', name: 'Girl Baby Collection', slug: 'girl-baby-collection', is_active: true, sort_order: 2 },
  { id: 'sub-baby-gift-box', parent_category_id: 'cat-baby', name: 'Baby Gift Box', slug: 'baby-gift-box', is_active: true, sort_order: 3 },
  { id: 'sub-baby-blankets', parent_category_id: 'cat-baby', name: 'Blankets', slug: 'blankets', is_active: true, sort_order: 4 },

  // SAREES
  { id: 'sub-sarees-silk', parent_category_id: 'cat-sarees', name: 'Silk Sarees', slug: 'silk-sarees', is_active: true, sort_order: 1 },
  { id: 'sub-sarees-fancy', parent_category_id: 'cat-sarees', name: 'Fancy Sarees', slug: 'fancy-sarees', is_active: true, sort_order: 2 },
  { id: 'sub-sarees-cotton', parent_category_id: 'cat-sarees', name: 'Cotton Sarees', slug: 'cotton-sarees', is_active: true, sort_order: 3 },
  { id: 'sub-sarees-traditional', parent_category_id: 'cat-sarees', name: 'Traditional Sarees', slug: 'traditional-sarees', is_active: true, sort_order: 4 },
  { id: 'sub-sarees-party-wear', parent_category_id: 'cat-sarees', name: 'Party Wear Sarees', slug: 'party-wear-sarees', is_active: true, sort_order: 5 },

  // ACCESSORIES
  { id: 'sub-acc-caps', parent_category_id: 'cat-accessories', name: 'Caps', slug: 'caps', is_active: true, sort_order: 1 },
  { id: 'sub-acc-socks', parent_category_id: 'cat-accessories', name: 'Socks', slug: 'socks', is_active: true, sort_order: 2 },
  { id: 'sub-acc-masks', parent_category_id: 'cat-accessories', name: 'Masks', slug: 'masks', is_active: true, sort_order: 3 },
  { id: 'sub-acc-handkerchiefs', parent_category_id: 'cat-accessories', name: 'Handkerchiefs', slug: 'handkerchiefs', is_active: true, sort_order: 4 }
];

