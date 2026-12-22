import banglesImage from "@/assets/category-bangles-bright.jpg";
import bridalImage from "@/assets/category-bridal-bright.jpg";
import haaraImage from "@/assets/category-haara-bright.jpg";
import necklaceImage from "@/assets/category-necklace-bright.jpg";
import chokersImage from "@/assets/category-chokers-bright.jpg";
import studsImage from "@/assets/category-studs-bright.jpg";
import ringsImage from "@/assets/category-rings-bright.jpg";
import pendantsImage from "@/assets/category-pendants-bright.jpg";
import silverImage from "@/assets/category-silver-bright.jpg";
import braceletsImage from "@/assets/category-bracelets-updated.jpg";
import chainImage from "@/assets/category-chain-updated.jpg";
import mangalsutraImage from "@/assets/category-mangalsutra-updated.jpg";

export interface JewelryCategory {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  image_url?: string;
  description?: string;
}

export interface JewelryProduct {
  id: string;
  name: string;
  slug: string;
  category_id: string;
  category_slug?: string;
  price: number;
  image_url: string;
  main_image?: string;
  description: string;
  short_description?: string;
  is_active: boolean;
  is_featured: boolean;
  rating?: number;
  sort_order: number;
  weight?: string;
  features?: string[];
}

export const DEFAULT_JEWELRY_CATEGORIES: JewelryCategory[] = [
  { id: "cat-haara", name: "Haara", slug: "haara", parent_id: null, image_url: haaraImage, description: "Traditional gold haara collections with intricate temple designs" },
  { id: "cat-necklace", name: "Necklace", slug: "necklace", parent_id: null, image_url: necklaceImage, description: "Handcrafted 22K gold necklaces for every celebration" },
  { id: "cat-chokers", name: "Chokers", slug: "chokers", parent_id: null, image_url: chokersImage, description: "Stunning choker necklaces in gold and diamond" },
  { id: "cat-bridal-set", name: "Bridal Set", slug: "bridal-set", parent_id: null, image_url: bridalImage, description: "Complete royal bridal jewelry sets for your special day" },
  { id: "cat-studs", name: "Earrings & Studs", slug: "studs", parent_id: null, image_url: studsImage, description: "Beautiful earrings and studs in traditional & modern designs" },
  { id: "cat-chain", name: "Chains", slug: "chain", parent_id: null, image_url: chainImage, description: "Classic 22K gold chains in various weights and patterns" },
  { id: "cat-bangles", name: "Bangles", slug: "bangles", parent_id: null, image_url: banglesImage, description: "Exquisite gold bangles with detailed craftsmanship" },
  { id: "cat-pendants", name: "Pendants", slug: "pendants", parent_id: null, image_url: pendantsImage, description: "Divine and stylish gold pendants" },
  { id: "cat-bracelets", name: "Bracelets", slug: "bracelets", parent_id: null, image_url: braceletsImage, description: "Modern and traditional gold bracelets" },
  { id: "cat-rings", name: "Rings", slug: "rings", parent_id: null, image_url: ringsImage, description: "Statement gold and diamond rings" },
  { id: "cat-mangalsutra", name: "Mangalsutra", slug: "mangalsutra", parent_id: null, image_url: mangalsutraImage, description: "Sacred mangalsutras in traditional and lightweight styles" },
  { id: "cat-925-silver", name: "925 Silver", slug: "925-silver", parent_id: null, image_url: silverImage, description: "Pure 925 sterling silver jewelry and luxury articles" }
];

export const DEFAULT_JEWELRY_PRODUCTS: JewelryProduct[] = [
  {
    id: "prod-1",
    name: "Royal Antique Gold Haara",
    slug: "royal-antique-gold-haara",
    category_id: "cat-haara",
    category_slug: "haara",
    price: 185000,
    image_url: haaraImage,
    main_image: haaraImage,
    description: "Traditional 22K antique gold long haara with Goddess Lakshmi temple medallion.",
    short_description: "Traditional 22K antique gold long haara with Goddess Lakshmi medallion.",
    is_active: true,
    is_featured: true,
    rating: 5,
    sort_order: 1,
    weight: "48 grams",
    features: ["22K BIS Hallmarked", "Handcrafted Temple Design", "Lifetime Exchange"]
  },
  {
    id: "prod-2",
    name: "Classic Temple Gold Necklace",
    slug: "classic-temple-gold-necklace",
    category_id: "cat-necklace",
    category_slug: "necklace",
    price: 145000,
    image_url: necklaceImage,
    main_image: necklaceImage,
    description: "Handcrafted 22K gold necklace with intricate floral & peacock carving.",
    short_description: "Handcrafted 22K gold necklace with intricate floral & peacock carving.",
    is_active: true,
    is_featured: true,
    rating: 5,
    sort_order: 2,
    weight: "36 grams",
    features: ["22K BIS Hallmarked", "Peacock Motifs", "Certified Purity"]
  },
  {
    id: "prod-3",
    name: "Heritage Diamond & Gold Choker",
    slug: "heritage-diamond-gold-choker",
    category_id: "cat-chokers",
    category_slug: "chokers",
    price: 210000,
    image_url: chokersImage,
    main_image: chokersImage,
    description: "Luxury choker necklace studded with gemstones & sparkling diamonds.",
    short_description: "Luxury choker necklace studded with gemstones & sparkling diamonds.",
    is_active: true,
    is_featured: true,
    rating: 5,
    sort_order: 3,
    weight: "42 grams",
    features: ["VVS Clarity Diamonds", "18K Gold Setting", "Designer Choker"]
  },
  {
    id: "prod-4",
    name: "Grand Bridal Heritage Set",
    slug: "grand-bridal-heritage-set",
    category_id: "cat-bridal-set",
    category_slug: "bridal-set",
    price: 450000,
    image_url: bridalImage,
    main_image: bridalImage,
    description: "Complete royal bridal collection including short choker, long haara, and jhumkas.",
    short_description: "Complete royal bridal collection including short choker, long haara, and jhumkas.",
    is_active: true,
    is_featured: true,
    rating: 5,
    sort_order: 4,
    weight: "110 grams",
    features: ["Complete Bridal Ensemble", "Heavy 22K Gold", "Traditional Heirloom Piece"]
  },
  {
    id: "prod-5",
    name: "Traditional Ruby Jhumka Earrings",
    slug: "traditional-ruby-jhumka-earrings",
    category_id: "cat-studs",
    category_slug: "studs",
    price: 68000,
    image_url: studsImage,
    main_image: studsImage,
    description: "Traditional 22K gold jhumkas embellished with precious Burmese rubies.",
    short_description: "Traditional 22K gold jhumkas embellished with precious Burmese rubies.",
    is_active: true,
    is_featured: true,
    rating: 5,
    sort_order: 5,
    weight: "18 grams",
    features: ["Natural Ruby Stones", "Classic Jhumka Bells", "Screw Back"]
  },
  {
    id: "prod-6",
    name: "Kada Gold Bangles Pair",
    slug: "kada-gold-bangles-pair",
    category_id: "cat-bangles",
    category_slug: "bangles",
    price: 120000,
    image_url: banglesImage,
    main_image: banglesImage,
    description: "Handcrafted 22K solid gold kada bangles with antique embossing.",
    short_description: "Handcrafted 22K solid gold kada bangles with antique embossing.",
    is_active: true,
    is_featured: true,
    rating: 5,
    sort_order: 6,
    weight: "32 grams",
    features: ["22K Solid Gold", "Openable Clasp", "Pair of 2"]
  },
  {
    id: "prod-7",
    name: "Divine Lakshmi Pendant",
    slug: "divine-lakshmi-pendant",
    category_id: "cat-pendants",
    category_slug: "pendants",
    price: 42000,
    image_url: pendantsImage,
    main_image: pendantsImage,
    description: "22K gold Goddess Lakshmi pendant studded with natural ruby stones.",
    short_description: "22K gold Goddess Lakshmi pendant studded with natural ruby stones.",
    is_active: true,
    is_featured: true,
    rating: 5,
    sort_order: 7,
    weight: "12 grams",
    features: ["Auspicious Lakshmi Motif", "Ruby Accents", "22K BIS Hallmarked"]
  },
  {
    id: "prod-8",
    name: "Solitaire Diamond Ring",
    slug: "solitaire-diamond-ring",
    category_id: "cat-rings",
    category_slug: "rings",
    price: 75000,
    image_url: ringsImage,
    main_image: ringsImage,
    description: "Exquisite 18K yellow gold band crowned with a brilliant VVS diamond.",
    short_description: "Exquisite 18K yellow gold band crowned with a brilliant VVS diamond.",
    is_active: true,
    is_featured: true,
    rating: 5,
    sort_order: 8,
    weight: "6 grams",
    features: ["Certified Natural Diamond", "18K Gold", "Comfort Fit Band"]
  },
  {
    id: "prod-9",
    name: "Traditional Black Bead Mangalsutra",
    slug: "traditional-black-bead-mangalsutra",
    category_id: "cat-mangalsutra",
    category_slug: "mangalsutra",
    price: 95000,
    image_url: mangalsutraImage,
    main_image: mangalsutraImage,
    description: "Sacred 22K gold mangalsutra with double-strand black beads and pendant.",
    short_description: "Sacred 22K gold mangalsutra with double-strand black beads and pendant.",
    is_active: true,
    is_featured: true,
    rating: 5,
    sort_order: 9,
    weight: "24 grams",
    features: ["Double Strand", "Traditional Black Beads", "Heavy 22K Pendant"]
  },
  {
    id: "prod-10",
    name: "Solid Gold Rope Chain",
    slug: "solid-gold-rope-chain",
    category_id: "cat-chain",
    category_slug: "chain",
    price: 85000,
    image_url: chainImage,
    main_image: chainImage,
    description: "High-polish 22K gold rope chain designed for everyday elegance.",
    short_description: "High-polish 22K gold rope chain designed for everyday elegance.",
    is_active: true,
    is_featured: true,
    rating: 5,
    sort_order: 10,
    weight: "20 grams",
    features: ["22K Yellow Gold", "Rope Link Weave", "Durable Lobster Clasp"]
  }
];
