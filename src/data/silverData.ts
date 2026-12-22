import silverCategoryImg from "@/assets/category-silver-updated.jpg";
import productChoker from "@/assets/product-fancy-choker.jpg";
import silverPlate from "@/assets/silver-plate.jpg";
import silverLakshmiCoin from "@/assets/silver-lakshmi-coin.jpg";
import silverTumbler from "@/assets/silver-tumbler.jpg";
import silverShivaLinga from "@/assets/silver-shiva-linga.jpg";
import silverBangles from "@/assets/product-silver-bangles-bright.jpg";
import silverEarrings from "@/assets/product-silver-earrings-bright.jpg";
import silverNecklace from "@/assets/product-silver-necklace-bright.jpg";

export interface SilverCategoryItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  is_active?: boolean;
  sort_order?: number;
}

export const DEFAULT_SILVER_CATEGORIES: SilverCategoryItem[] = [
  {
    id: "silver-cat-1",
    name: "Silver Articles",
    slug: "silver-articles",
    description: "925 hallmarked silver dining sets, water jugs, plates, and glasses for luxury gifting.",
    image_url: silverTumbler,
    is_active: true,
    sort_order: 1
  },
  {
    id: "silver-cat-2",
    name: "Pooja Collection",
    slug: "pooja-items",
    description: "Pure silver lamps, diyas, kalash, thalis, and idols for sacred ceremonies.",
    image_url: silverPlate,
    is_active: true,
    sort_order: 2
  },
  {
    id: "silver-cat-3",
    name: "Silver Jewellery",
    slug: "silver-jewellery",
    description: "Oxidized and antique silver anklets, waist chains, bangles, and rings.",
    image_url: silverNecklace,
    is_active: true,
    sort_order: 3
  },
  {
    id: "silver-cat-4",
    name: "Coins & Bars",
    slug: "coins-bars",
    description: "999 fine pure silver coins, Laxmi Ganesha embossed coins, and investment bars.",
    image_url: silverLakshmiCoin,
    is_active: true,
    sort_order: 4
  }
];

export interface SilverProductItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
  short_description: string;
  category_id?: string;
  price: number;
  weight: string;
  weight_g?: number;
  purity: string;
  main_image: string;
  gallery_images?: string[];
  is_featured?: boolean;
  is_active?: boolean;
  sort_order?: number;
  silver_category_id?: string;
  silver_categories?: SilverCategoryItem;
}

export const DEFAULT_SILVER_PRODUCTS: SilverProductItem[] = [
  {
    id: "sil-prod-1",
    name: "Pure 925 Silver Pooja Thali Set",
    slug: "silver-pooja-thali-set",
    description: "Heavy weight pure silver pooja plate set including bell, diya, incense holder, and katori.",
    short_description: "Pure 925 silver pooja set for home Mandir.",
    category_id: "silver-cat-2",
    silver_category_id: "silver-cat-2",
    silver_categories: { id: "silver-cat-2", name: "Pooja Collection", slug: "pooja-items" },
    price: 18500,
    weight: "250g",
    weight_g: 250,
    purity: "92.5%",
    main_image: silverPlate,
    gallery_images: [silverPlate],
    is_featured: true,
    is_active: true,
    sort_order: 1
  },
  {
    id: "sil-prod-2",
    name: "999 Lakshmi Ganesh Silver Coin",
    slug: "lakshmi-ganesh-silver-coin",
    description: "Pure 999 investment grade silver coin with divine Lakshmi Ganesh embossing.",
    short_description: "Pure 999 fine investment silver coin.",
    category_id: "silver-cat-4",
    silver_category_id: "silver-cat-4",
    silver_categories: { id: "silver-cat-4", name: "Coins & Bars", slug: "coins-bars" },
    price: 3200,
    weight: "50g",
    weight_g: 50,
    purity: "99.9%",
    main_image: silverLakshmiCoin,
    gallery_images: [silverLakshmiCoin],
    is_featured: true,
    is_active: true,
    sort_order: 2
  },
  {
    id: "sil-prod-3",
    name: "Royal Silver Drinking Tumbler",
    slug: "royal-silver-drinking-tumbler",
    description: "Traditional pure silver glass with antique finish and health benefits.",
    short_description: "Pure 925 silver drinking glass.",
    category_id: "silver-cat-1",
    silver_category_id: "silver-cat-1",
    silver_categories: { id: "silver-cat-1", name: "Silver Articles", slug: "silver-articles" },
    price: 9400,
    weight: "120g",
    weight_g: 120,
    purity: "92.5%",
    main_image: silverTumbler,
    gallery_images: [silverTumbler],
    is_featured: true,
    is_active: true,
    sort_order: 3
  },
  {
    id: "sil-prod-4",
    name: "Sacred Shiva Linga Silver Idol",
    slug: "sacred-shiva-linga-silver-idol",
    description: "Intricately detailed pure silver sacred Shiva Linga for home altar.",
    short_description: "Sacred pure silver idol for worship.",
    category_id: "silver-cat-2",
    silver_category_id: "silver-cat-2",
    silver_categories: { id: "silver-cat-2", name: "Pooja Collection", slug: "pooja-items" },
    price: 12800,
    weight: "160g",
    weight_g: 160,
    purity: "92.5%",
    main_image: silverShivaLinga,
    gallery_images: [silverShivaLinga],
    is_featured: true,
    is_active: true,
    sort_order: 4
  },
  {
    id: "sil-prod-5",
    name: "Designer Floral Silver Bangles",
    slug: "designer-floral-silver-bangles",
    description: "Pair of sterling silver bangles with delicate filigree work.",
    short_description: "Handcrafted 925 sterling silver bangles.",
    category_id: "silver-cat-3",
    silver_category_id: "silver-cat-3",
    silver_categories: { id: "silver-cat-3", name: "Silver Jewellery", slug: "silver-jewellery" },
    price: 7800,
    weight: "85g",
    weight_g: 85,
    purity: "92.5%",
    main_image: silverBangles,
    gallery_images: [silverBangles],
    is_featured: true,
    is_active: true,
    sort_order: 5
  },
  {
    id: "sil-prod-6",
    name: "Temple Style Silver Jhumkas",
    slug: "temple-style-silver-jhumkas",
    description: "Heritage oxidised silver drop earrings with floral motifs.",
    short_description: "Antique silver traditional jhumkas.",
    category_id: "silver-cat-3",
    silver_category_id: "silver-cat-3",
    silver_categories: { id: "silver-cat-3", name: "Silver Jewellery", slug: "silver-jewellery" },
    price: 4900,
    weight: "45g",
    weight_g: 45,
    purity: "92.5%",
    main_image: silverEarrings,
    gallery_images: [silverEarrings],
    is_featured: true,
    is_active: true,
    sort_order: 6
  },
  {
    id: "sil-prod-7",
    name: "Heritage Silver Choker Necklace",
    slug: "heritage-silver-choker-necklace",
    description: "Statement handcrafted pure silver choker necklace.",
    short_description: "Exclusive pure silver choker necklace.",
    category_id: "silver-cat-3",
    silver_category_id: "silver-cat-3",
    silver_categories: { id: "silver-cat-3", name: "Silver Jewellery", slug: "silver-jewellery" },
    price: 16500,
    weight: "140g",
    weight_g: 140,
    purity: "92.5%",
    main_image: silverNecklace,
    gallery_images: [silverNecklace],
    is_featured: true,
    is_active: true,
    sort_order: 7
  }
];
