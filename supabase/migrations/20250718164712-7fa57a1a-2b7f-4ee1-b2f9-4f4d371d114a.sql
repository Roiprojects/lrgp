-- Insert realistic banner data for home page and inner pages

-- Home page banners
INSERT INTO public.banners (
  title, 
  subtitle, 
  image_url, 
  page_location, 
  priority, 
  sort_order, 
  is_active, 
  alt_text, 
  meta_title, 
  meta_description
) VALUES 
(
  'Exquisite Gold Jewelry Collection',
  'Discover traditional and contemporary designs',
  'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1920&h=800&fit=crop',
  'home',
  1,
  1,
  true,
  'Beautiful gold jewelry collection showcasing necklaces and earrings',
  'Premium Gold Jewelry Collection',
  'Discover our exquisite collection of handcrafted gold jewelry featuring traditional and contemporary designs'
),
(
  'Bridal Jewelry Special',
  'Complete your special day with our stunning bridal sets',
  'https://images.unsplash.com/photo-1603561596112-db1d224ba9f8?w=1920&h=800&fit=crop',
  'home',
  2,
  2,
  true,
  'Elegant bridal jewelry sets with intricate gold work',
  'Bridal Jewelry Collection',
  'Make your wedding day special with our exquisite bridal jewelry sets and accessories'
),
(
  'Diamond Collection',
  'Sparkle with our premium diamond jewelry',
  'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1920&h=800&fit=crop',
  'home',
  3,
  3,
  true,
  'Sparkling diamond jewelry collection with rings and necklaces',
  'Diamond Jewelry Collection',
  'Experience luxury with our premium diamond jewelry featuring rings, necklaces, and earrings'
);

-- Inner page banners
INSERT INTO public.banners (
  title, 
  subtitle, 
  image_url, 
  page_location, 
  priority, 
  sort_order, 
  is_active, 
  alt_text, 
  meta_title, 
  meta_description
) VALUES 
(
  'About Our Heritage',
  'Three generations of jewelry craftsmanship',
  'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=1920&h=600&fit=crop',
  'about',
  1,
  1,
  true,
  'Traditional jewelry craftsmanship showcase',
  'About Our Heritage - Lakshmi Gold Palace',
  'Learn about our three generations of jewelry craftsmanship and commitment to quality'
),
(
  'Visit Our Store',
  'Experience luxury shopping at our premium locations',
  'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1920&h=600&fit=crop',
  'store-locator',
  1,
  1,
  true,
  'Luxury jewelry store interior with premium displays',
  'Store Locations - Find Us',
  'Visit our premium store locations for an exceptional jewelry shopping experience'
),
(
  'Contact Us',
  'Get in touch for personalized service and consultation',
  'https://images.unsplash.com/photo-1423666639041-f56000c27a9a?w=1920&h=600&fit=crop',
  'contact',
  1,
  1,
  true,
  'Customer service and jewelry consultation',
  'Contact Us - Personalized Service',
  'Get in touch with our experts for personalized jewelry consultation and service'
),
(
  'Custom Jewelry Design',
  'Create your unique piece with our expert craftsmen',
  'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1920&h=600&fit=crop',
  'custom-jewellery',
  1,
  1,
  true,
  'Custom jewelry design and craftsmanship',
  'Custom Jewelry Design Services',
  'Create unique, personalized jewelry pieces with our expert craftsmen and designers'
),
(
  'Shopping Collection',
  'Browse our extensive jewelry collection online',
  'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=1920&h=600&fit=crop',
  'shopping',
  1,
  1,
  true,
  'Extensive jewelry collection for online shopping',
  'Shop Jewelry Online - Premium Collection',
  'Browse and shop our extensive collection of premium jewelry online with detailed product information'
);