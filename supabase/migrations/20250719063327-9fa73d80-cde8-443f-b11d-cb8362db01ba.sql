-- Update category images with new beautiful, bright images
-- Import the new images as ES6 modules in components

-- Update main categories with new image URLs
UPDATE categories SET image_url = '/src/assets/category-haara-updated.jpg' WHERE slug = 'haara';
UPDATE categories SET image_url = '/src/assets/category-necklace-updated.jpg' WHERE slug = 'necklace';
UPDATE categories SET image_url = '/src/assets/category-chokers-updated.jpg' WHERE slug = 'chokers';
UPDATE categories SET image_url = '/src/assets/category-bridal-set-updated.jpg' WHERE slug = 'bridal-set';
UPDATE categories SET image_url = '/src/assets/category-studs-updated.jpg' WHERE slug = 'studs';
UPDATE categories SET image_url = '/src/assets/category-chain-updated.jpg' WHERE slug = 'chain';
UPDATE categories SET image_url = '/src/assets/category-bangles-updated.jpg' WHERE slug = 'bangles';
UPDATE categories SET image_url = '/src/assets/category-pendants-updated.jpg' WHERE slug = 'pendants';
UPDATE categories SET image_url = '/src/assets/category-bracelets-updated.jpg' WHERE slug = 'bracelets';
UPDATE categories SET image_url = '/src/assets/category-rings-updated.jpg' WHERE slug = 'rings';
UPDATE categories SET image_url = '/src/assets/category-mangalsutra-updated.jpg' WHERE slug = 'mangalsutra';
UPDATE categories SET image_url = '/src/assets/category-silver-updated.jpg' WHERE slug = '925-silver';

-- Fix Premium Collection - Set only specific categories to show in premium collection
-- Reset all categories first
UPDATE categories SET show_in_premium_collection = false;

-- Enable premium collection only for main categories that should be featured
UPDATE categories SET show_in_premium_collection = true WHERE slug IN (
  'haara',
  'necklace', 
  'chokers',
  'bridal-set',
  'studs',
  'bangles'
);