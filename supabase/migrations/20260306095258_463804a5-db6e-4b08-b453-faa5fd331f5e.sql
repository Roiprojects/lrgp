
-- Assign products to categories based on product names

-- Haara category
UPDATE products SET category_id = 'a105b613-c6a6-42fa-a87a-983a0d3eeac1' 
WHERE category_id IS NULL AND (
  LOWER(name) LIKE '%haara%' 
  OR LOWER(name) LIKE '%necklace haara%'
);

-- Necklace category
UPDATE products SET category_id = '95a9455b-bb04-4db4-a99b-4758477ffc2f' 
WHERE category_id IS NULL AND (
  LOWER(name) LIKE '%necklace%'
);

-- Chokers category
UPDATE products SET category_id = 'f94dd2b3-8295-4a27-a145-12d6b8c0e72d' 
WHERE category_id IS NULL AND (
  LOWER(name) LIKE '%choker%'
);

-- Bridal Set category
UPDATE products SET category_id = '5c125c80-b506-424f-a612-eec8afa66af6' 
WHERE category_id IS NULL AND (
  LOWER(name) LIKE '%bridal%' AND LOWER(name) NOT LIKE '%lehenga%'
);

-- Studs category (earrings, jhumka, studs, tops, bali, drops)
UPDATE products SET category_id = '18017a1d-0461-4f8f-bd36-55e964cb5bff' 
WHERE category_id IS NULL AND (
  LOWER(name) LIKE '%stud%' 
  OR LOWER(name) LIKE '%jhumka%' 
  OR LOWER(name) LIKE '%earring%' 
  OR LOWER(name) LIKE '%tops%' 
  OR LOWER(name) LIKE '%baali%' 
  OR LOWER(name) LIKE '%bali%' 
  OR LOWER(name) LIKE '%drops%' 
  OR LOWER(name) LIKE '%ramleela%'
  OR LOWER(name) LIKE '%maatil%'
);

-- Chain category
UPDATE products SET category_id = 'b646fcd8-6782-4de5-9004-2e5a96590031' 
WHERE category_id IS NULL AND (
  LOWER(name) LIKE '%chain%' AND LOWER(name) NOT LIKE '%silver%' AND LOWER(name) NOT LIKE '% sl%'
);

-- Bangles category (bangles, bangle, kada, bandi)
UPDATE products SET category_id = '237f6ca8-1d9c-4cb3-9693-fd621aa96fec' 
WHERE category_id IS NULL AND (
  (LOWER(name) LIKE '%bangle%' OR LOWER(name) LIKE '%kada%' OR LOWER(name) LIKE '%bandi%')
  AND LOWER(name) NOT LIKE '%silver%' AND LOWER(name) NOT LIKE '% sl%'
);

-- Pendants category
UPDATE products SET category_id = 'e7f10e1a-c67d-471e-9fca-64a230626aef' 
WHERE category_id IS NULL AND (
  LOWER(name) LIKE '%pendant%' AND LOWER(name) NOT LIKE '%silver%' AND LOWER(name) NOT LIKE '% sl%'
);

-- Bracelets category
UPDATE products SET category_id = '3ce525f2-37e2-44d8-bbf5-1b11b1a264a7' 
WHERE category_id IS NULL AND (
  LOWER(name) LIKE '%bracelet%' AND LOWER(name) NOT LIKE '%silver%' AND LOWER(name) NOT LIKE '% sl%'
);

-- Mangalsutra category
UPDATE products SET category_id = '404656e4-8221-4b9f-938b-ef56dc810a44' 
WHERE category_id IS NULL AND (
  LOWER(name) LIKE '%mangalsutra%'
);

-- Rings category
UPDATE products SET category_id = '70ff3cff-2d17-4ff2-bf2a-7237489f61ca' 
WHERE category_id IS NULL AND (
  LOWER(name) LIKE '%ring%' OR LOWER(name) LIKE '%block tread%'
);

-- 925 Silver category (everything with SL suffix, SILVER in name, coins, etc.)
UPDATE products SET category_id = 'df703f03-dd32-410f-b000-7aa9eb8ab633' 
WHERE category_id IS NULL AND (
  LOWER(name) LIKE '% sl' 
  OR LOWER(name) LIKE '% sl %' 
  OR LOWER(name) LIKE '%silver%' 
  OR LOWER(name) LIKE '%coins%'
  OR LOWER(name) LIKE '%chombu%'
  OR LOWER(name) LIKE '%deepa%'
  OR LOWER(name) LIKE '%bindige%'
  OR LOWER(name) LIKE '%plate%'
  OR LOWER(name) LIKE '%glass%'
  OR LOWER(name) LIKE '%bowl%'
  OR LOWER(name) LIKE '%jug %'
  OR LOWER(name) LIKE '%kalasa%'
  OR LOWER(name) LIKE '%kirita%'
  OR LOWER(name) LIKE '%palac%'
  OR LOWER(name) LIKE '%peeta%'
  OR LOWER(name) LIKE '%panchapathre%'
  OR LOWER(name) LIKE '%panchavala%'
  OR LOWER(name) LIKE '%karadige%'
  OR LOWER(name) LIKE '%cup %'
  OR LOWER(name) LIKE '%basket%'
  OR LOWER(name) LIKE '%bell %'
  OR LOWER(name) LIKE '%chambhu%'
  OR LOWER(name) LIKE '%frame%'
  OR LOWER(name) LIKE '%shivalinga%'
);

-- Maangtika -> Pendants
UPDATE products SET category_id = 'e7f10e1a-c67d-471e-9fca-64a230626aef' 
WHERE category_id IS NULL AND LOWER(name) LIKE '%maangtika%';

-- Dabu / Waist Dabu -> Bangles (waist accessories)
UPDATE products SET category_id = '237f6ca8-1d9c-4cb3-9693-fd621aa96fec' 
WHERE category_id IS NULL AND LOWER(name) LIKE '%dabu%';
