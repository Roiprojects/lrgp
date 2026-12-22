import { supabase, onDatabaseUpdated, notifyDatabaseUpdated } from "@/integrations/supabase/client";
import { FASHION_MAIN_COLLECTIONS, INITIAL_FASHION_PRODUCTS, DEFAULT_FASHION_BANNERS, INITIAL_FASHION_SUBCATEGORIES } from "@/data/fashionData";

export interface FashionCategory {
  id: string;
  name: string;
  slug: string;
  gender?: string;
  parent_id?: string | null;
  subcategories?: string[] | string;
  image_url?: string;
  banner_url?: string;
  icon_url?: string;
  description?: string;
  tagline?: string;
  offer_badge?: string;
  is_active: boolean;
  show_on_homepage?: boolean;
  is_featured?: boolean;
  seo_title?: string;
  seo_description?: string;
  sort_order?: number;
  created_at?: string;
}

export const FASHION_CMS_UPDATED_EVENT = 'fashion-cms-updated';

export function notifyFashionCmsUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(FASHION_CMS_UPDATED_EVENT));
    notifyDatabaseUpdated('fashion_cms');
  }
}

export function onFashionCmsUpdated(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(FASHION_CMS_UPDATED_EVENT, callback);
  const unsubDb = onDatabaseUpdated(
    [
      'fashion_cms',
      'fashion_categories',
      'fashion_subcategories',
      'fashion_products',
      'fashion_age_groups',
      'fashion_sizes',
      'fashion_colors',
      'fashion_fabrics',
      'fashion_banners',
      'fashion_collections',
    ],
    callback
  );
  return () => {
    window.removeEventListener(FASHION_CMS_UPDATED_EVENT, callback);
    unsubDb();
  };
}

export function generateCategorySlug(input: string): string {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function ensureUniqueCategorySlug(
  baseSlug: string,
  existingCategories: Array<{ id?: string; slug?: string }>,
  excludeId?: string | null
): string {
  const cleanBase = generateCategorySlug(baseSlug) || 'category';
  const taken = new Set(
    existingCategories
      .filter((c) => !excludeId || c.id !== excludeId)
      .map((c) => String(c.slug || '').toLowerCase())
  );
  if (!taken.has(cleanBase)) return cleanBase;
  let counter = 2;
  while (taken.has(`${cleanBase}-${counter}`)) {
    counter += 1;
  }
  return `${cleanBase}-${counter}`;
}

export function subcategoryBelongsToCategory(
  sub: Pick<FashionSubcategory, 'parent_category_id'>,
  cat: Pick<FashionCategory, 'id' | 'slug'>
): boolean {
  const parentRef = String(sub.parent_category_id || '').toLowerCase();
  const catId = String(cat.id || '').toLowerCase();
  const catSlug = String(cat.slug || '').toLowerCase();
  if (!parentRef) return false;
  return (
    parentRef === catId ||
    parentRef === catSlug ||
    parentRef === `cat-${catSlug}` ||
    parentRef.replace(/^cat-/, '') === catSlug
  );
}

export function productBelongsToCategory(
  prod: Partial<FashionProduct> & { category?: string },
  cat: Pick<FashionCategory, 'id' | 'slug'>
): boolean {
  const catId = String(cat.id || '').toLowerCase();
  const catSlug = String(cat.slug || '').toLowerCase();
  if (prod.category_id && String(prod.category_id).toLowerCase() === catId) return true;
  if (prod.category && String(prod.category).toLowerCase() === catSlug) return true;
  if (prod.category_id && String(prod.category_id).toLowerCase() === catSlug) return true;
  if (prod.category_id && String(prod.category_id).toLowerCase() === `cat-${catSlug}`) return true;
  if (prod.gender && String(prod.gender).toLowerCase() === catSlug && !prod.category_id && !prod.category) return true;
  return false;
}

export function productMatchesSubcategory(
  prod: Partial<FashionProduct> & { subcategory?: string },
  sub: Pick<FashionSubcategory, 'id' | 'name' | 'slug'> | string
): boolean {
  if (typeof sub === 'string') {
    const target = sub.toLowerCase().trim();
    const targetSlug = generateCategorySlug(target);
    const prodSub = String(prod.subcategory || '').toLowerCase().trim();
    const prodSubId = String(prod.subcategory_id || '').toLowerCase().trim();
    return (
      prodSub === target ||
      generateCategorySlug(prodSub) === targetSlug ||
      prodSubId === target ||
      prodSubId.endsWith(`-${targetSlug}`)
    );
  }
  if (prod.subcategory_id && String(prod.subcategory_id) === String(sub.id)) return true;
  const prodSub = String(prod.subcategory || '').toLowerCase().trim();
  const subName = String(sub.name || '').toLowerCase().trim();
  const subSlug = String(sub.slug || '').toLowerCase().trim();
  return (
    (Boolean(prodSub) && (prodSub === subName || prodSub === subSlug || generateCategorySlug(prodSub) === subSlug))
  );
}

export interface FashionSubcategory {
  id: string;
  parent_category_id: string;
  name: string;
  slug: string;
  image_url?: string;
  description?: string;
  group_title?: string;
  is_active: boolean;
  show_on_homepage?: boolean;
  is_featured?: boolean;
  seo_title?: string;
  seo_description?: string;
  sort_order?: number;
  created_at?: string;
}

export function ensureUniqueSubcategorySlug(
  baseSlug: string,
  existingSubcategories: Array<Pick<FashionSubcategory, 'id' | 'parent_category_id' | 'slug'>>,
  parentCategory: Pick<FashionCategory, 'id' | 'slug'> | string,
  excludeId?: string | null
): string {
  const cleanBase = generateCategorySlug(baseSlug) || 'subcategory';
  const taken = new Set(
    existingSubcategories
      .filter((s) => {
        if (excludeId && s.id === excludeId) return false;
        if (typeof parentCategory === 'string') {
          return String(s.parent_category_id) === String(parentCategory);
        }
        return subcategoryBelongsToCategory(s, parentCategory);
      })
      .map((s) => String(s.slug || '').toLowerCase())
  );
  if (!taken.has(cleanBase)) return cleanBase;
  let counter = 2;
  while (taken.has(`${cleanBase}-${counter}`)) {
    counter += 1;
  }
  return `${cleanBase}-${counter}`;
}

export interface FashionColorOption {
  name: string;
  hex: string;
}

export interface FashionProductVariant {
  id: string;
  sku: string;
  size?: string;
  color?: string;
  color_hex?: string;
  price?: number | null;
  stock_quantity: number;
  image_url?: string;
}

export const STANDARD_FASHION_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'] as const;

export const STANDARD_FASHION_COLORS: FashionColorOption[] = [
  { name: 'Black', hex: '#111827' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Red', hex: '#DC2626' },
  { name: 'Blue', hex: '#2563EB' },
  { name: 'Green', hex: '#15803D' },
  { name: 'Pink', hex: '#EC4899' },
  { name: 'Yellow', hex: '#EAB308' },
  { name: 'Beige', hex: '#D6C7A9' },
  { name: 'Brown', hex: '#78350F' },
];

export interface FashionProduct {
  id: string;
  name: string;
  slug: string;
  sku?: string;
  short_description?: string;
  description?: string;
  brand_name?: string;
  product_type?: string;
  category_id?: string;
  subcategory_id?: string;
  category?: string;
  subcategory?: string;
  collection_id?: string;
  collection_name?: string;
  tags?: string[];
  gender?: string;
  age_group?: string;
  age_group_id?: string | null;
  size?: string;
  size_ids?: string[];
  color?: string;
  color_ids?: string[];
  color_options?: FashionColorOption[];
  fabric?: string;
  fabric_id?: string | null;
  price: number;
  discount?: number;
  offer_price?: number;
  discount_percentage?: number;
  cost_price?: number | null;
  tax_info?: string;
  main_image: string;
  gallery_images?: string[];
  variants?: FashionProductVariant[];
  stock_quantity?: number;
  low_stock_threshold?: number;
  track_inventory?: boolean;
  allow_out_of_stock?: boolean;
  is_featured?: boolean;
  is_best_seller?: boolean;
  is_new_arrival?: boolean;
  is_active: boolean;
  availability?: 'in_stock' | 'low_stock' | 'out_of_stock' | string;
  sort_order?: number;
  seo_title?: string;
  seo_description?: string;
  created_at?: string;
}

export function calculateDiscountPercentage(regularPrice: number, salePrice?: number | null): number {
  const reg = Number(regularPrice) || 0;
  const sale = Number(salePrice) || 0;
  if (reg <= 0 || sale <= 0 || sale >= reg) return 0;
  return Math.round(((reg - sale) / reg) * 100);
}

export function computeStockStatus(
  stockQuantity: number,
  lowStockThreshold: number,
  trackInventory: boolean,
  manualStatus?: string
): 'in_stock' | 'low_stock' | 'out_of_stock' {
  if (!trackInventory) {
    if (manualStatus === 'out_of_stock') return 'out_of_stock';
    if (manualStatus === 'low_stock') return 'low_stock';
    return 'in_stock';
  }
  const qty = Number.isFinite(Number(stockQuantity)) ? Number(stockQuantity) : 0;
  const threshold = Math.max(0, Number.isFinite(Number(lowStockThreshold)) ? Number(lowStockThreshold) : 3);
  if (qty <= 0) return 'out_of_stock';
  if (qty <= threshold) return 'low_stock';
  return 'in_stock';
}

export function ensureUniqueProductSlug(
  baseSlug: string,
  existingProducts: Array<{ id?: string; slug?: string }>,
  excludeId?: string | null
): string {
  const cleanBase = generateCategorySlug(baseSlug) || 'product';
  const taken = new Set(
    existingProducts
      .filter((p) => !excludeId || p.id !== excludeId)
      .map((p) => String(p.slug || '').toLowerCase())
  );
  if (!taken.has(cleanBase)) return cleanBase;
  let counter = 2;
  while (taken.has(`${cleanBase}-${counter}`)) {
    counter += 1;
  }
  return `${cleanBase}-${counter}`;
}

export function ensureUniqueProductSku(
  baseSku: string,
  existingProducts: Array<{ id?: string; sku?: string }>,
  excludeId?: string | null
): string {
  const cleanBase = String(baseSku || '').trim().toUpperCase() || `LRGP-FSH-${Math.floor(100 + Math.random() * 900)}`;
  const taken = new Set(
    existingProducts
      .filter((p) => !excludeId || p.id !== excludeId)
      .map((p) => String(p.sku || '').trim().toUpperCase())
      .filter(Boolean)
  );
  if (!taken.has(cleanBase)) return cleanBase;
  let counter = 2;
  while (taken.has(`${cleanBase}-${counter}`)) {
    counter += 1;
  }
  return `${cleanBase}-${counter}`;
}

export function isProductVisibleOnStorefront(prod: Partial<FashionProduct>): boolean {
  if (prod.is_active === false) return false;
  const isOos =
    prod.availability === 'out_of_stock' ||
    (prod.track_inventory === true && typeof prod.stock_quantity === 'number' && prod.stock_quantity <= 0);
  if (isOos && prod.allow_out_of_stock === false) return false;
  return true;
}

export interface FashionBanner {
  id: string;
  name: string;
  page_slug: string;
  title?: string;
  subtitle?: string;
  image_desktop: string;
  image_tablet?: string;
  image_mobile?: string;
  cta_text?: string;
  cta_link?: string;
  is_active: boolean;
  sort_order?: number;
  start_date?: string;
  end_date?: string;
}

export interface FashionAgeGroup {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  sort_order?: number;
}

export type FashionSizeCategory = 'clothing' | 'kids' | 'baby' | 'all';

export interface FashionSize {
  id: string;
  name: string;
  code?: string;
  size_category?: FashionSizeCategory | string;
  target_audience?: string;
  is_active: boolean;
  sort_order?: number;
}

export interface FashionColor {
  id: string;
  name: string;
  code?: string;
  color_code: string;
  is_active: boolean;
  sort_order?: number;
}

export interface FashionFabric {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  sort_order?: number;
}

export interface FashionCollection {
  id: string;
  name: string;
  slug: string;
  description?: string;
  banner_url?: string;
  category_id?: string;
  is_active: boolean;
  sort_order?: number;
}

export function isValidHexColor(hex: string): boolean {
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(String(hex || '').trim());
}

export function categoryUsesBabyAgeGroups(categorySlug?: string): boolean {
  const slug = String(categorySlug || '').toLowerCase().trim();
  return slug === 'baby';
}

export function sizeBelongsToCategory(
  size: Pick<FashionSize, 'size_category' | 'target_audience'>,
  categorySlug?: string
): boolean {
  const slug = String(categorySlug || '').toLowerCase().trim();
  const cat = String(size.size_category || size.target_audience || 'clothing').toLowerCase().trim();
  if (!slug || cat === 'all') return true;
  if (slug === 'baby') return cat === 'baby';
  if (slug === 'kids') return cat === 'kids';
  if (['men', 'women', 'sarees', 'accessories'].includes(slug)) {
    return cat === 'clothing' || cat === slug || cat === 'unisex';
  }
  return cat === 'clothing' || cat === slug;
}

// Initial Seed Constants (aligned with server/localStore.cjs)
export const SEED_AGE_GROUPS: FashionAgeGroup[] = [
  { id: "ag-1", name: "0–1 Month", slug: "0-1M", is_active: true, sort_order: 1 },
  { id: "ag-2", name: "1–3 Months", slug: "1-3M", is_active: true, sort_order: 2 },
  { id: "ag-3", name: "3–6 Months", slug: "3-6M", is_active: true, sort_order: 3 },
  { id: "ag-4", name: "6–9 Months", slug: "6-9M", is_active: true, sort_order: 4 },
  { id: "ag-5", name: "9–12 Months", slug: "9-12M", is_active: true, sort_order: 5 },
  { id: "ag-6", name: "12–18 Months", slug: "12-18M", is_active: true, sort_order: 6 },
  { id: "ag-7", name: "18–24 Months", slug: "18-24M", is_active: true, sort_order: 7 },
  { id: "ag-8", name: "2–3 Years", slug: "2-3Y", is_active: true, sort_order: 8 },
  { id: "ag-9", name: "3–4 Years", slug: "3-4Y", is_active: true, sort_order: 9 },
  { id: "ag-10", name: "4–5 Years", slug: "4-5Y", is_active: true, sort_order: 10 },
];

export const SEED_SIZES: FashionSize[] = [
  { id: "sz-xs", name: "XS", code: "XS", size_category: "clothing", target_audience: "clothing", is_active: true, sort_order: 1 },
  { id: "sz-s", name: "S", code: "S", size_category: "clothing", target_audience: "clothing", is_active: true, sort_order: 2 },
  { id: "sz-m", name: "M", code: "M", size_category: "clothing", target_audience: "clothing", is_active: true, sort_order: 3 },
  { id: "sz-l", name: "L", code: "L", size_category: "clothing", target_audience: "clothing", is_active: true, sort_order: 4 },
  { id: "sz-xl", name: "XL", code: "XL", size_category: "clothing", target_audience: "clothing", is_active: true, sort_order: 5 },
  { id: "sz-xxl", name: "XXL", code: "XXL", size_category: "clothing", target_audience: "clothing", is_active: true, sort_order: 6 },
  { id: "sz-xxxl", name: "XXXL", code: "XXXL", size_category: "clothing", target_audience: "clothing", is_active: true, sort_order: 7 },
  { id: "sz-free", name: "Free Size", code: "FREE", size_category: "clothing", target_audience: "all", is_active: true, sort_order: 8 },
  { id: "sz-k-2-3", name: "2–3 Years", code: "K-2-3Y", size_category: "kids", target_audience: "kids", is_active: true, sort_order: 9 },
  { id: "sz-k-3-4", name: "3–4 Years", code: "K-3-4Y", size_category: "kids", target_audience: "kids", is_active: true, sort_order: 10 },
  { id: "sz-k-4-5", name: "4–5 Years", code: "K-4-5Y", size_category: "kids", target_audience: "kids", is_active: true, sort_order: 11 },
  { id: "sz-k-5-6", name: "5–6 Years", code: "K-5-6Y", size_category: "kids", target_audience: "kids", is_active: true, sort_order: 12 },
  { id: "sz-k-6-7", name: "6–7 Years", code: "K-6-7Y", size_category: "kids", target_audience: "kids", is_active: true, sort_order: 13 },
  { id: "sz-k-7-8", name: "7–8 Years", code: "K-7-8Y", size_category: "kids", target_audience: "kids", is_active: true, sort_order: 14 },
  { id: "sz-k-8-9", name: "8–9 Years", code: "K-8-9Y", size_category: "kids", target_audience: "kids", is_active: true, sort_order: 15 },
  { id: "sz-k-9-10", name: "9–10 Years", code: "K-9-10Y", size_category: "kids", target_audience: "kids", is_active: true, sort_order: 16 },
  { id: "sz-b-nb", name: "Newborn", code: "NB", size_category: "baby", target_audience: "baby", is_active: true, sort_order: 17 },
  { id: "sz-b-0-3", name: "0–3 Months", code: "0-3M", size_category: "baby", target_audience: "baby", is_active: true, sort_order: 18 },
  { id: "sz-b-3-6", name: "3–6 Months", code: "3-6M", size_category: "baby", target_audience: "baby", is_active: true, sort_order: 19 },
  { id: "sz-b-6-9", name: "6–9 Months", code: "6-9M", size_category: "baby", target_audience: "baby", is_active: true, sort_order: 20 },
  { id: "sz-b-9-12", name: "9–12 Months", code: "9-12M", size_category: "baby", target_audience: "baby", is_active: true, sort_order: 21 },
  { id: "sz-b-12-18", name: "12–18 Months", code: "12-18M", size_category: "baby", target_audience: "baby", is_active: true, sort_order: 22 },
  { id: "sz-b-18-24", name: "18–24 Months", code: "18-24M", size_category: "baby", target_audience: "baby", is_active: true, sort_order: 23 },
];

export const SEED_COLORS: FashionColor[] = [
  { id: "col-black", name: "Black", code: "BLK", color_code: "#111827", is_active: true, sort_order: 1 },
  { id: "col-white", name: "White", code: "WHT", color_code: "#FFFFFF", is_active: true, sort_order: 2 },
  { id: "col-red", name: "Red", code: "RED", color_code: "#DC2626", is_active: true, sort_order: 3 },
  { id: "col-blue", name: "Blue", code: "BLU", color_code: "#2563EB", is_active: true, sort_order: 4 },
  { id: "col-green", name: "Green", code: "GRN", color_code: "#15803D", is_active: true, sort_order: 5 },
  { id: "col-pink", name: "Pink", code: "PNK", color_code: "#EC4899", is_active: true, sort_order: 6 },
  { id: "col-yellow", name: "Yellow", code: "YLW", color_code: "#EAB308", is_active: true, sort_order: 7 },
  { id: "col-beige", name: "Beige", code: "BGE", color_code: "#D6C7A9", is_active: true, sort_order: 8 },
  { id: "col-brown", name: "Brown", code: "BRN", color_code: "#78350F", is_active: true, sort_order: 9 },
  { id: "col-maroon", name: "Maroon", code: "MRN", color_code: "#7F1D1D", is_active: true, sort_order: 10 },
  { id: "col-navy", name: "Navy Blue", code: "NVY", color_code: "#1E3A8A", is_active: true, sort_order: 11 },
  { id: "col-grey", name: "Grey", code: "GRY", color_code: "#6B7280", is_active: true, sort_order: 12 },
  { id: "col-gold", name: "Gold", code: "GLD", color_code: "#D4AF37", is_active: true, sort_order: 13 },
  { id: "col-silver", name: "Silver", code: "SLV", color_code: "#C0C0C0", is_active: true, sort_order: 14 },
];

export const SEED_FABRICS: FashionFabric[] = [
  { id: "fab-cotton", name: "Cotton", description: "Breathable natural everyday cotton fabric.", is_active: true, sort_order: 1 },
  { id: "fab-silk", name: "Silk", description: "Rich lustrous natural silk for festive & bridal wear.", is_active: true, sort_order: 2 },
  { id: "fab-art-silk", name: "Art Silk", description: "Lightweight sheen finish inspired by pure silk.", is_active: true, sort_order: 3 },
  { id: "fab-banarasi-silk", name: "Banarasi Silk", description: "Heritage handloom Banarasi silk with zari motifs.", is_active: true, sort_order: 4 },
  { id: "fab-georgette", name: "Georgette", description: "Flowy crinkled sheer weave for elegant drapes.", is_active: true, sort_order: 5 },
  { id: "fab-chiffon", name: "Chiffon", description: "Feather-light translucent drape fabric.", is_active: true, sort_order: 6 },
  { id: "fab-rayon", name: "Rayon", description: "Soft semi-synthetic breathable casual weave.", is_active: true, sort_order: 7 },
  { id: "fab-linen", name: "Linen", description: "Cool organic flax weave ideal for warm weather.", is_active: true, sort_order: 8 },
  { id: "fab-velvet", name: "Velvet", description: "Plush royal pile weave for grand occasions.", is_active: true, sort_order: 9 },
  { id: "fab-satin", name: "Satin", description: "Smooth glossy finish with fluid movement.", is_active: true, sort_order: 10 },
  { id: "fab-polyester", name: "Polyester", description: "Durable wrinkle-resistant everyday textile.", is_active: true, sort_order: 11 },
  { id: "fab-net", name: "Net", description: "Delicate mesh fabric for embroidered overlays.", is_active: true, sort_order: 12 },
  { id: "fab-crepe", name: "Crepe", description: "Crisp textured weave with graceful fall.", is_active: true, sort_order: 13 },
  { id: "fab-organza", name: "Organza", description: "Crisp sheer silk-like weave for festive attire.", is_active: true, sort_order: 14 },
  { id: "fab-wool", name: "Wool", description: "Warm natural insulating fibre for winterwear.", is_active: true, sort_order: 15 },
  { id: "fab-denim", name: "Denim", description: "Sturdy twill weave for jeans & casual wear.", is_active: true, sort_order: 16 },
];

export const SEED_COLLECTIONS: FashionCollection[] = FASHION_MAIN_COLLECTIONS.map((sec, idx) => ({
  id: `col-${idx + 1}`,
  name: sec.name,
  slug: sec.slug,
  description: sec.description,
  banner_url: sec.banner_url,
  is_active: true,
  sort_order: idx + 1
}));

class FashionCmsService {
  // === CATEGORIES ===
  async getCategories(): Promise<FashionCategory[]> {
    const mapSeed = () =>
      FASHION_MAIN_COLLECTIONS.map((c, idx) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        gender: c.gender,
        parent_id: c.parent_id ?? null,
        subcategories: c.subcategories,
        description: c.description,
        tagline: c.tagline || "",
        offer_badge: c.offer_badge || "",
        banner_url: c.banner_url,
        image_url: c.image_url,
        icon_url: c.icon_url || "",
        seo_title: c.seo_title || "",
        seo_description: c.seo_description || "",
        is_active: c.is_active ?? true,
        show_on_homepage: c.show_on_homepage ?? true,
        is_featured: c.is_featured ?? true,
        sort_order: c.sort_order ?? idx + 1,
      }));

    try {
      const { data, error } = await supabase
        .from('fashion_categories')
        .select('*')
        .order('sort_order', { ascending: true });
      if (error || !data || data.length === 0) {
        return mapSeed();
      }
      return (data as any[]).map((c, idx) => ({
        ...c,
        is_active: c.is_active !== undefined ? Boolean(c.is_active) : true,
        show_on_homepage: c.show_on_homepage !== undefined ? Boolean(c.show_on_homepage) : true,
        is_featured: c.is_featured !== undefined ? Boolean(c.is_featured) : false,
        sort_order: typeof c.sort_order === 'number' ? c.sort_order : Number(c.sort_order ?? idx + 1),
      })) as FashionCategory[];
    } catch {
      return mapSeed();
    }
  }

  async saveCategory(category: Partial<FashionCategory>): Promise<FashionCategory> {
    const existingCats = await this.getCategories();
    const trimmedName = (category.name || '').trim();
    if (!trimmedName) {
      throw new Error('Category name is required.');
    }

    const desiredSlug = generateCategorySlug(category.slug || trimmedName);
    if (!desiredSlug) {
      throw new Error('Valid category slug is required.');
    }

    // Prevent duplicate category name or slug
    const dupName = existingCats.find(
      (c) => c.id !== category.id && c.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (dupName) {
      throw new Error(`A fashion category named "${trimmedName}" already exists.`);
    }

    const dupSlug = existingCats.find(
      (c) => c.id !== category.id && c.slug.trim().toLowerCase() === desiredSlug.toLowerCase()
    );
    if (dupSlug) {
      throw new Error(`The slug "${desiredSlug}" is already in use. Please choose a unique slug.`);
    }

    const payload: Record<string, any> = {
      name: trimmedName,
      slug: desiredSlug,
      gender: category.gender || 'all',
      parent_id: category.parent_id || null,
      image_url: (category.image_url || '').trim(),
      banner_url: (category.banner_url || category.image_url || '').trim(),
      icon_url: (category.icon_url || '').trim(),
      description: (category.description || '').trim(),
      is_active: category.is_active !== undefined ? Boolean(category.is_active) : true,
      show_on_homepage: category.show_on_homepage !== undefined ? Boolean(category.show_on_homepage) : true,
      is_featured: Boolean(category.is_featured),
      seo_title: (category.seo_title || '').trim(),
      seo_description: (category.seo_description || '').trim(),
      sort_order: Number.isFinite(Number(category.sort_order)) ? Number(category.sort_order) : 0,
    };

    if (category.subcategories !== undefined) {
      payload.subcategories = Array.isArray(category.subcategories)
        ? category.subcategories.join(', ')
        : String(category.subcategories || '');
    }

    let savedRecord: any;
    if (category.id) {
      const { data, error } = await supabase
        .from('fashion_categories')
        .update(payload)
        .eq('id', category.id)
        .select();
      if (error) throw new Error(error.message || 'Failed to update category.');
      savedRecord = Array.isArray(data) ? data[0] : data || { id: category.id, ...payload };
    } else {
      const { data, error } = await supabase
        .from('fashion_categories')
        .insert([payload])
        .select();
      if (error) throw new Error(error.message || 'Failed to create category.');
      savedRecord = Array.isArray(data) ? data[0] : data;
    }

    notifyFashionCmsUpdated();
    return (savedRecord || { id: category.id || '', ...payload }) as FashionCategory;
  }

  async getCategoryDependencies(category: Pick<FashionCategory, 'id' | 'slug'>): Promise<{
    products: FashionProduct[];
    subcategories: FashionSubcategory[];
    childCategories: FashionCategory[];
  }> {
    const [allProducts, allSubs, allCats] = await Promise.all([
      this.getProducts(),
      this.getSubcategories(),
      this.getCategories(),
    ]);

    const products = allProducts.filter((p) => productBelongsToCategory(p as any, category));
    const subcategories = allSubs.filter((s) => subcategoryBelongsToCategory(s, category));
    const childCategories = allCats.filter((c) => c.parent_id === category.id);

    return { products, subcategories, childCategories };
  }

  async reassignAndDeleteCategory(
    category: Pick<FashionCategory, 'id' | 'slug'>,
    targetCategory?: Pick<FashionCategory, 'id' | 'slug'> | null
  ): Promise<void> {
    const deps = await this.getCategoryDependencies(category);

    if (
      (deps.products.length > 0 || deps.subcategories.length > 0 || deps.childCategories.length > 0) &&
      !targetCategory
    ) {
      throw new Error(
        `Cannot delete category while it has ${deps.products.length} product(s), ${deps.subcategories.length} subcategory(s), and ${deps.childCategories.length} child category(s). Reassign or remove them first.`
      );
    }

    if (targetCategory) {
      // Reassign products
      for (const prod of deps.products) {
        await supabase
          .from('fashion_products')
          .update({ category_id: targetCategory.id, category: targetCategory.slug, gender: targetCategory.slug })
          .eq('id', prod.id);
      }

      // Reassign subcategories (skip duplicates already under targetCategory)
      const targetSubs = (await this.getSubcategories()).filter((s) =>
        subcategoryBelongsToCategory(s, targetCategory)
      );
      const targetSubSlugs = new Set(targetSubs.map((s) => s.slug.toLowerCase()));
      for (const sub of deps.subcategories) {
        if (targetSubSlugs.has(sub.slug.toLowerCase())) {
          await supabase.from('fashion_subcategories').delete().eq('id', sub.id);
        } else {
          await supabase
            .from('fashion_subcategories')
            .update({ parent_category_id: targetCategory.id })
            .eq('id', sub.id);
        }
      }

      // Reassign child categories
      for (const child of deps.childCategories) {
        await supabase
          .from('fashion_categories')
          .update({ parent_id: targetCategory.id })
          .eq('id', child.id);
      }
    }

    const { error } = await supabase.from('fashion_categories').delete().eq('id', category.id);
    if (error) throw new Error(error.message || 'Failed to delete category.');
    notifyFashionCmsUpdated();
  }

  async deleteCategory(id: string): Promise<void> {
    const { error } = await supabase.from('fashion_categories').delete().eq('id', id);
    if (error) throw new Error(error.message || 'Failed to delete category.');
    notifyFashionCmsUpdated();
  }

  // === SUBCATEGORIES ===
  async getSubcategories(parentCategoryId?: string): Promise<FashionSubcategory[]> {
    const normalizeSub = (s: any, idx: number): FashionSubcategory => ({
      ...s,
      image_url: s.image_url || '',
      description: s.description || '',
      group_title: s.group_title || 'CLOTHING',
      is_active: s.is_active !== undefined ? Boolean(s.is_active) : true,
      show_on_homepage: s.show_on_homepage !== undefined ? Boolean(s.show_on_homepage) : false,
      is_featured: s.is_featured !== undefined ? Boolean(s.is_featured) : false,
      seo_title: s.seo_title || '',
      seo_description: s.seo_description || '',
      sort_order: typeof s.sort_order === 'number' ? s.sort_order : Number(s.sort_order ?? idx + 1),
    });

    try {
      let query = supabase.from('fashion_subcategories').select('*').order('sort_order', { ascending: true });
      if (parentCategoryId) {
        query = query.eq('parent_category_id', parentCategoryId);
      }
      const { data, error } = await query;
      if (error || !data) {
        let subs = INITIAL_FASHION_SUBCATEGORIES as FashionSubcategory[];
        if (parentCategoryId) {
          subs = subs.filter(s => s.parent_category_id === parentCategoryId);
        }
        return subs.map(normalizeSub);
      }
      return (data as any[]).map(normalizeSub);
    } catch {
      let subs = INITIAL_FASHION_SUBCATEGORIES as FashionSubcategory[];
      if (parentCategoryId) {
        subs = subs.filter(s => s.parent_category_id === parentCategoryId);
      }
      return subs.map(normalizeSub);
    }
  }

  async saveSubcategory(sub: Partial<FashionSubcategory>): Promise<FashionSubcategory> {
    const trimmedName = (sub.name || '').trim();
    if (!trimmedName || !sub.parent_category_id) {
      throw new Error('Subcategory name and parent category are required.');
    }
    const slug = generateCategorySlug(sub.slug || trimmedName);
    if (!slug) {
      throw new Error('A valid subcategory slug is required.');
    }

    // Prevent duplicate subcategories under the same parent category
    const [allSubs, allCats] = await Promise.all([
      this.getSubcategories(),
      this.getCategories(),
    ]);
    const parentCat = allCats.find(
      (c) => c.id === sub.parent_category_id || c.slug === sub.parent_category_id
    );

    const duplicate = allSubs.find((existing) => {
      if (existing.id === sub.id) return false;
      const sameParent = parentCat
        ? subcategoryBelongsToCategory(existing, parentCat)
        : String(existing.parent_category_id) === String(sub.parent_category_id);
      if (!sameParent) return false;
      return (
        existing.name.trim().toLowerCase() === trimmedName.toLowerCase() ||
        existing.slug.trim().toLowerCase() === slug.toLowerCase()
      );
    });
    if (duplicate) {
      throw new Error(
        `Subcategory "${trimmedName}" (or slug "${slug}") already exists under ${parentCat?.name || 'this parent category'}.`
      );
    }

    const payload = {
      parent_category_id: parentCat?.id || sub.parent_category_id,
      name: trimmedName,
      slug,
      image_url: (sub.image_url || '').trim(),
      description: (sub.description || '').trim(),
      group_title: (sub.group_title || 'CLOTHING').trim(),
      is_active: sub.is_active !== undefined ? Boolean(sub.is_active) : true,
      show_on_homepage: Boolean(sub.show_on_homepage),
      is_featured: Boolean(sub.is_featured),
      seo_title: (sub.seo_title || '').trim(),
      seo_description: (sub.seo_description || '').trim(),
      sort_order: Number.isFinite(Number(sub.sort_order)) ? Number(sub.sort_order) : 1,
    };

    let saved: any;
    if (sub.id) {
      const { data, error } = await supabase
        .from('fashion_subcategories')
        .update(payload)
        .eq('id', sub.id)
        .select();
      if (error) throw new Error(error.message || 'Failed to update subcategory.');
      saved = Array.isArray(data) ? data[0] : data || { id: sub.id, ...payload };
    } else {
      const { data, error } = await supabase
        .from('fashion_subcategories')
        .insert([payload])
        .select();
      if (error) throw new Error(error.message || 'Failed to create subcategory.');
      saved = Array.isArray(data) ? data[0] : data;
    }

    notifyFashionCmsUpdated();
    return saved as FashionSubcategory;
  }

  async getSubcategoryDependencies(
    sub: Pick<FashionSubcategory, 'id' | 'parent_category_id' | 'name' | 'slug'>
  ): Promise<{ products: FashionProduct[] }> {
    const [allProducts, allCats] = await Promise.all([
      this.getProducts(),
      this.getCategories(),
    ]);
    const parentCat = allCats.find((c) => subcategoryBelongsToCategory(sub, c));

    const products = allProducts.filter((prod: any) => {
      if (prod.subcategory_id && String(prod.subcategory_id) === String(sub.id)) {
        return true;
      }
      if (!productMatchesSubcategory(prod, sub)) return false;
      if (parentCat) {
        return productBelongsToCategory(prod, parentCat);
      }
      return true;
    });

    return { products };
  }

  async reassignAndDeleteSubcategory(
    sub: Pick<FashionSubcategory, 'id' | 'parent_category_id' | 'name' | 'slug'>,
    targetSubcategory?: Pick<FashionSubcategory, 'id' | 'parent_category_id' | 'name' | 'slug'> | null
  ): Promise<void> {
    const deps = await this.getSubcategoryDependencies(sub);

    if (deps.products.length > 0 && !targetSubcategory) {
      throw new Error(
        `Cannot delete subcategory "${sub.name}" while ${deps.products.length} product(s) are assigned to it. Please reassign those products first.`
      );
    }

    if (targetSubcategory && deps.products.length > 0) {
      const allCats = await this.getCategories();
      const targetParent = allCats.find((c) => subcategoryBelongsToCategory(targetSubcategory, c));
      for (const prod of deps.products) {
        await supabase
          .from('fashion_products')
          .update({
            subcategory_id: targetSubcategory.id,
            subcategory: targetSubcategory.name,
            ...(targetParent
              ? {
                  category_id: targetParent.id,
                  category: targetParent.slug,
                }
              : {}),
          })
          .eq('id', prod.id);
      }
    }

    const { error } = await supabase.from('fashion_subcategories').delete().eq('id', sub.id);
    if (error) throw new Error(error.message || 'Failed to delete subcategory.');
    notifyFashionCmsUpdated();
  }

  async syncCategorySubcategories(
    category: Pick<FashionCategory, 'id' | 'slug'>,
    desiredNames: string[]
  ): Promise<void> {
    const cleanedNames = Array.from(
      new Map(
        desiredNames
          .map((n) => n.trim())
          .filter(Boolean)
          .map((n) => [n.toLowerCase(), n])
      ).values()
    );

    const allSubs = await this.getSubcategories();
    const existingForCat = allSubs.filter((s) => subcategoryBelongsToCategory(s, category));

    const desiredLowerSet = new Set(cleanedNames.map((n) => n.toLowerCase()));
    const existingLowerMap = new Map(existingForCat.map((s) => [s.name.trim().toLowerCase(), s]));

    // Insert newly added subcategories
    let order = existingForCat.length + 1;
    for (const name of cleanedNames) {
      if (!existingLowerMap.has(name.toLowerCase())) {
        await supabase.from('fashion_subcategories').insert([
          {
            parent_category_id: category.id,
            name,
            slug: generateCategorySlug(name),
            group_title: 'CLOTHING',
            is_active: true,
            sort_order: order++,
          },
        ]);
      }
    }

    // Remove subcategories that were explicitly removed from the category list
    for (const existing of existingForCat) {
      if (!desiredLowerSet.has(existing.name.trim().toLowerCase())) {
        await supabase.from('fashion_subcategories').delete().eq('id', existing.id);
      }
    }

    notifyFashionCmsUpdated();
  }

  async deleteSubcategory(id: string): Promise<void> {
    const { error } = await supabase.from('fashion_subcategories').delete().eq('id', id);
    if (error) throw new Error(error.message || 'Failed to delete subcategory.');
    notifyFashionCmsUpdated();
  }

  // === PRODUCTS ===
  async getProducts(categorySlug?: string, filters?: any): Promise<FashionProduct[]> {
    const parseJsonArray = <T,>(val: any): T[] => {
      if (Array.isArray(val)) return val as T[];
      if (typeof val === 'string' && val.trim().startsWith('[')) {
        try {
          const parsed = JSON.parse(val);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      }
      return [];
    };

    const normalizeProduct = (raw: any, idx: number): FashionProduct => {
      const price = Number(raw.price) || 0;
      const rawOffer = Number(raw.offer_price ?? raw.discountPrice ?? 0) || 0;
      const offerPrice = rawOffer > 0 && rawOffer < price ? rawOffer : 0;
      const discount = offerPrice > 0 ? price - offerPrice : Number(raw.discount) || 0;
      const discountPct =
        Number(raw.discount_percentage) || calculateDiscountPercentage(price, offerPrice || undefined);
      const trackInventory = raw.track_inventory !== undefined ? Boolean(raw.track_inventory) : true;
      const stockQty =
        raw.stock_quantity !== undefined && raw.stock_quantity !== null
          ? Number(raw.stock_quantity)
          : raw.availability === 'out_of_stock'
          ? 0
          : 15;
      const lowThreshold =
        raw.low_stock_threshold !== undefined && raw.low_stock_threshold !== null
          ? Number(raw.low_stock_threshold)
          : 3;
      const availability = raw.availability
        ? raw.availability
        : computeStockStatus(stockQty, lowThreshold, trackInventory);

      const tags: string[] = Array.isArray(raw.tags)
        ? raw.tags.map((t: any) => String(t).trim()).filter(Boolean)
        : typeof raw.tags === 'string'
        ? raw.tags.split(',').map((t: string) => t.trim()).filter(Boolean)
        : [];

      const galleryImages: string[] = Array.isArray(raw.gallery_images)
        ? raw.gallery_images.filter(Boolean)
        : Array.isArray(raw.galleryImages)
        ? raw.galleryImages.filter(Boolean)
        : [];

      const variants = parseJsonArray<FashionProductVariant>(raw.variants);
      const colorOptions = parseJsonArray<FashionColorOption>(raw.color_options);

      return {
        ...raw,
        id: raw.id,
        name: raw.name || '',
        slug: raw.slug || generateCategorySlug(raw.name || raw.id || ''),
        sku: raw.sku || `SKU-${raw.id}`,
        short_description: raw.short_description || '',
        description: raw.description || '',
        brand_name: raw.brand_name || 'Lakshmi R Gold Palace',
        product_type: raw.product_type || 'Apparel',
        category_id: raw.category_id || (raw.category ? `cat-${raw.category}` : ''),
        subcategory_id: raw.subcategory_id ?? undefined,
        category: raw.category || raw.gender || '',
        subcategory: raw.subcategory || '',
        collection_id: raw.collection_id || '',
        collection_name: raw.collection_name || '',
        tags,
        gender: raw.gender || 'unisex',
        age_group: raw.age_group || raw.ageGroup || '',
        age_group_id: raw.age_group_id || '',
        size: raw.size || (Array.isArray(raw.sizes) ? raw.sizes.join(', ') : ''),
        size_ids: Array.isArray(raw.size_ids) ? raw.size_ids.filter(Boolean) : [],
        color: raw.color || '',
        color_ids: Array.isArray(raw.color_ids) ? raw.color_ids.filter(Boolean) : [],
        color_options: colorOptions,
        fabric: raw.fabric || '',
        fabric_id: raw.fabric_id || '',
        price,
        offer_price: offerPrice,
        discount,
        discount_percentage: discountPct,
        cost_price:
          raw.cost_price !== undefined && raw.cost_price !== null && raw.cost_price !== ''
            ? Number(raw.cost_price)
            : null,
        tax_info: raw.tax_info || '',
        main_image: raw.main_image || raw.mainImage || '',
        gallery_images: galleryImages,
        variants,
        stock_quantity: stockQty,
        low_stock_threshold: lowThreshold,
        track_inventory: trackInventory,
        allow_out_of_stock: raw.allow_out_of_stock !== undefined ? Boolean(raw.allow_out_of_stock) : true,
        availability,
        is_featured: Boolean(raw.is_featured ?? raw.isFeatured),
        is_best_seller: Boolean(raw.is_best_seller),
        is_new_arrival: Boolean(raw.is_new_arrival),
        is_active: raw.is_active !== undefined ? Boolean(raw.is_active) : true,
        sort_order: typeof raw.sort_order === 'number' ? raw.sort_order : Number(raw.sort_order ?? idx + 1),
        seo_title: raw.seo_title || '',
        seo_description: raw.seo_description || '',
      };
    };

    const mapInitial = () =>
      INITIAL_FASHION_PRODUCTS.map((p, idx) =>
        normalizeProduct(
          {
            id: p.id,
            name: p.name,
            slug: p.slug,
            sku: p.sku || `SKU-${p.id}`,
            description: p.description,
            category_id: `cat-${p.category}`,
            category: p.category,
            subcategory: p.subcategory,
            price: p.price,
            offer_price: p.discountPrice,
            discount: p.discountPrice ? p.price - p.discountPrice : 0,
            main_image: p.mainImage,
            gallery_images: p.galleryImages,
            gender: p.gender,
            age_group: p.ageGroup,
            size: Array.isArray(p.sizes) ? p.sizes.join(', ') : '',
            color: p.color,
            fabric: p.fabric,
            is_featured: p.isFeatured,
            is_active: true,
            availability: p.availability,
            sort_order: idx + 1,
          },
          idx
        )
      );

    try {
      const { data, error } = await supabase
        .from('fashion_products')
        .select('*')
        .order('sort_order', { ascending: true });
      let result: FashionProduct[] =
        error || !data || data.length === 0
          ? mapInitial()
          : (data as any[]).map((item, idx) => normalizeProduct(item, idx));
      if (categorySlug && categorySlug !== 'fashion') {
        result = result.filter(
          (p) =>
            String(p.category || '').toLowerCase() === categorySlug.toLowerCase() ||
            String(p.gender || '').toLowerCase() === categorySlug.toLowerCase() ||
            String(p.category_id || '').toLowerCase() === categorySlug.toLowerCase() ||
            String(p.category_id || '').toLowerCase() === `cat-${categorySlug.toLowerCase()}`
        );
      }
      return result;
    } catch {
      let items = mapInitial();
      if (categorySlug && categorySlug !== 'fashion') {
        items = items.filter(
          (i) => i.category === categorySlug || i.gender === categorySlug
        );
      }
      return items;
    }
  }

  async saveProduct(
    product: Partial<FashionProduct> & { category?: string; subcategory?: string }
  ): Promise<FashionProduct> {
    const trimmedName = (product.name || '').trim();
    if (!trimmedName) {
      throw new Error('Product name is required.');
    }

    const regularPrice = Number(product.price);
    if (!Number.isFinite(regularPrice) || regularPrice <= 0) {
      throw new Error('Regular price must be greater than 0.');
    }

    const rawSalePrice = product.offer_price !== undefined && product.offer_price !== null
      ? Number(product.offer_price)
      : 0;
    if (rawSalePrice < 0) {
      throw new Error('Sale price cannot be negative.');
    }
    if (rawSalePrice > 0 && rawSalePrice > regularPrice) {
      throw new Error('Sale price cannot be higher than the regular price.');
    }

    const slug = generateCategorySlug(product.slug || trimmedName);
    if (!slug) {
      throw new Error('A valid product slug is required.');
    }

    const trimmedSku = (product.sku || '').trim();
    const [existingProducts, allCats, allSubs] = await Promise.all([
      this.getProducts(),
      this.getCategories(),
      this.getSubcategories(),
    ]);

    const dupSlug = existingProducts.find(
      (p) => p.id !== product.id && String(p.slug || '').trim().toLowerCase() === slug.toLowerCase()
    );
    if (dupSlug) {
      throw new Error(`Product slug "${slug}" is already in use. Please choose a unique slug.`);
    }

    if (trimmedSku) {
      const dupSku = existingProducts.find(
        (p) =>
          p.id !== product.id &&
          String(p.sku || '').trim().toLowerCase() === trimmedSku.toLowerCase()
      );
      if (dupSku) {
        throw new Error(`Product SKU "${trimmedSku}" is already in use. Please enter a unique SKU.`);
      }
    }

    const parentCat = allCats.find(
      (c) =>
        (product.category_id && (c.id === product.category_id || c.slug === product.category_id)) ||
        (product.category && c.slug.toLowerCase() === product.category.toLowerCase())
    );
    if (!parentCat) {
      throw new Error('Please select a valid parent fashion category.');
    }

    let subObj: FashionSubcategory | undefined;
    if (product.subcategory_id) {
      subObj = allSubs.find((s) => s.id === product.subcategory_id);
      if (!subObj || !subcategoryBelongsToCategory(subObj, parentCat)) {
        throw new Error(
          `The selected subcategory does not belong to "${parentCat.name}". Please re-select a subcategory.`
        );
      }
    }

    const variants: FashionProductVariant[] = Array.isArray(product.variants)
      ? product.variants
          .filter((v) => v && (v.size || v.color || v.sku))
          .map((v, idx) => ({
            id: v.id || `var-${Date.now()}-${idx}`,
            sku: (v.sku || `${trimmedSku || slug.toUpperCase()}-V${idx + 1}`).trim(),
            size: (v.size || '').trim(),
            color: (v.color || '').trim(),
            color_hex: (v.color_hex || '').trim(),
            price:
              v.price !== undefined && v.price !== null && Number(v.price) > 0
                ? Number(v.price)
                : null,
            stock_quantity: Math.max(0, Number(v.stock_quantity) || 0),
            image_url: (v.image_url || '').trim(),
          }))
      : [];

    const trackInventory = product.track_inventory !== undefined ? Boolean(product.track_inventory) : true;
    const stockQuantity = Math.max(
      0,
      Number.isFinite(Number(product.stock_quantity))
        ? Number(product.stock_quantity)
        : variants.length > 0
        ? variants.reduce((sum, v) => sum + (Number(v.stock_quantity) || 0), 0)
        : 10
    );
    const lowStockThreshold = Math.max(
      0,
      Number.isFinite(Number(product.low_stock_threshold)) ? Number(product.low_stock_threshold) : 3
    );
    const availability = computeStockStatus(
      stockQuantity,
      lowStockThreshold,
      trackInventory,
      product.availability
    );

    const effectiveSalePrice = rawSalePrice > 0 && rawSalePrice < regularPrice ? rawSalePrice : 0;
    const discountAmount = effectiveSalePrice > 0 ? regularPrice - effectiveSalePrice : 0;
    const discountPercentage = calculateDiscountPercentage(regularPrice, effectiveSalePrice);

    const galleryImages = Array.isArray(product.gallery_images)
      ? product.gallery_images.map((u) => String(u || '').trim()).filter(Boolean)
      : [];

    const tags = Array.isArray(product.tags)
      ? product.tags.map((t) => String(t || '').trim()).filter(Boolean)
      : typeof (product as any).tags === 'string'
      ? String((product as any).tags)
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    const colorOptions: FashionColorOption[] = Array.isArray(product.color_options)
      ? product.color_options
          .filter((c) => c && c.name)
          .map((c) => ({ name: c.name.trim(), hex: c.hex || '#111827' }))
      : [];

    const payload: Record<string, any> = {
      name: trimmedName,
      slug,
      sku: trimmedSku || ensureUniqueProductSku(`LRGP-${parentCat.slug.slice(0, 3).toUpperCase()}-101`, existingProducts, product.id),
      short_description: (product.short_description || '').trim(),
      description: (product.description || '').trim(),
      brand_name: (product.brand_name || 'Lakshmi R Gold Palace').trim(),
      product_type: (product.product_type || 'Apparel').trim(),
      category_id: parentCat.id,
      subcategory_id: subObj ? subObj.id : null,
      category: parentCat.slug,
      subcategory: subObj ? subObj.name : (product.subcategory || 'General').trim() || 'General',
      collection_id: (product.collection_id || '').trim(),
      collection_name: (product.collection_name || '').trim(),
      tags,
      gender:
        product.gender ||
        (parentCat.gender && parentCat.gender !== 'all' ? parentCat.gender : 'unisex'),
      age_group: (product.age_group || '').trim(),
      age_group_id: (product.age_group_id || '').trim(),
      size: (product.size || '').trim(),
      size_ids: Array.isArray(product.size_ids) ? product.size_ids.filter(Boolean) : [],
      color: (product.color || colorOptions.map((c) => c.name).join(', ')).trim(),
      color_ids: Array.isArray(product.color_ids) ? product.color_ids.filter(Boolean) : [],
      color_options: colorOptions,
      fabric: (product.fabric || '').trim(),
      fabric_id: (product.fabric_id || '').trim(),
      price: regularPrice,
      offer_price: effectiveSalePrice,
      discount: discountAmount,
      discount_percentage: discountPercentage,
      cost_price:
        product.cost_price !== undefined && product.cost_price !== null && String(product.cost_price) !== ''
          ? Number(product.cost_price)
          : null,
      tax_info: (product.tax_info || '').trim(),
      main_image: (product.main_image || '').trim(),
      gallery_images: galleryImages,
      variants,
      stock_quantity: stockQuantity,
      low_stock_threshold: lowStockThreshold,
      track_inventory: trackInventory,
      allow_out_of_stock: product.allow_out_of_stock !== undefined ? Boolean(product.allow_out_of_stock) : true,
      availability,
      is_featured: Boolean(product.is_featured),
      is_best_seller: Boolean(product.is_best_seller),
      is_new_arrival: Boolean(product.is_new_arrival),
      is_active: product.is_active !== undefined ? Boolean(product.is_active) : true,
      sort_order: Number.isFinite(Number(product.sort_order)) ? Number(product.sort_order) : 0,
      seo_title: (product.seo_title || '').trim(),
      seo_description: (product.seo_description || '').trim(),
    };

    let saved: any;
    if (product.id) {
      const { data, error } = await supabase
        .from('fashion_products')
        .update(payload)
        .eq('id', product.id)
        .select();
      if (error) throw new Error(error.message || 'Failed to update product.');
      saved = Array.isArray(data) ? data[0] : data || { id: product.id, ...payload };
    } else {
      const { data, error } = await supabase
        .from('fashion_products')
        .insert([payload])
        .select();
      if (error) throw new Error(error.message || 'Failed to create product.');
      saved = Array.isArray(data) ? data[0] : data;
    }

    notifyFashionCmsUpdated();
    return (saved || { id: product.id || '', ...payload }) as FashionProduct;
  }

  async deleteProduct(id: string): Promise<void> {
    const { error } = await supabase.from('fashion_products').delete().eq('id', id);
    if (error) throw new Error(error.message || 'Failed to delete product.');
    notifyFashionCmsUpdated();
  }

  // === BANNERS ===
  async getBanners(pageSlug?: string): Promise<FashionBanner[]> {
    try {
      let query = supabase.from('fashion_banners').select('*').order('sort_order', { ascending: true });
      if (pageSlug) {
        query = query.eq('page_slug', pageSlug);
      }
      const { data, error } = await query;
      if (error || !data || data.length === 0) {
        return DEFAULT_FASHION_BANNERS.map((b, idx) => ({
          id: `b-${idx + 1}`,
          name: b.title,
          page_slug: b.pageSlug,
          title: b.title,
          subtitle: b.subtitle,
          image_desktop: b.imageDesktop,
          image_mobile: b.imageMobile,
          cta_text: b.ctaText,
          cta_link: b.ctaLink,
          is_active: true,
          sort_order: idx + 1
        }));
      }
      return data as FashionBanner[];
    } catch {
      return DEFAULT_FASHION_BANNERS.map((b, idx) => ({
        id: `b-${idx + 1}`,
        name: b.title,
        page_slug: b.pageSlug,
        title: b.title,
        subtitle: b.subtitle,
        image_desktop: b.imageDesktop,
        image_mobile: b.imageMobile,
        cta_text: b.ctaText,
        cta_link: b.ctaLink,
        is_active: true,
        sort_order: idx + 1
      }));
    }
  }

  async saveBanner(banner: Partial<FashionBanner>): Promise<void> {
    const payload = {
      name: (banner.name || banner.title || 'Fashion Banner').trim(),
      page_slug: (banner.page_slug || 'main').trim().toLowerCase(),
      title: (banner.title || '').trim(),
      subtitle: (banner.subtitle || '').trim(),
      image_desktop: (banner.image_desktop || '').trim(),
      image_mobile: (banner.image_mobile || banner.image_desktop || '').trim(),
      cta_text: (banner.cta_text || 'EXPLORE COLLECTION').trim(),
      cta_link: (banner.cta_link || '/fashion').trim(),
      is_active: banner.is_active !== undefined ? Boolean(banner.is_active) : true,
      sort_order: Number(banner.sort_order ?? 1),
    };
    if (banner.id) {
      const { error } = await supabase.from('fashion_banners').update(payload).eq('id', banner.id);
      if (error) throw new Error(error.message || 'Failed to update banner.');
    } else {
      const { error } = await supabase.from('fashion_banners').insert([payload]);
      if (error) throw new Error(error.message || 'Failed to create banner.');
    }
    notifyFashionCmsUpdated();
  }

  async deleteBanner(id: string): Promise<void> {
    const { error } = await supabase.from('fashion_banners').delete().eq('id', id);
    if (error) throw new Error(error.message || 'Failed to delete banner.');
    notifyFashionCmsUpdated();
  }

  // === ATTRIBUTES (AGE GROUPS, SIZES, COLORS, FABRICS) ===
  async getAgeGroups(): Promise<FashionAgeGroup[]> {
    const normalize = (a: any, idx: number): FashionAgeGroup => ({
      ...a,
      id: a.id,
      name: a.name || '',
      slug: a.slug || generateCategorySlug(a.name || ''),
      is_active: a.is_active !== undefined ? Boolean(a.is_active) : true,
      sort_order: typeof a.sort_order === 'number' ? a.sort_order : Number(a.sort_order ?? idx + 1),
    });
    try {
      const { data, error } = await supabase.from('fashion_age_groups').select('*').order('sort_order', { ascending: true });
      if (error || !data || data.length === 0) return SEED_AGE_GROUPS.map(normalize);
      return (data as any[]).map(normalize);
    } catch {
      return SEED_AGE_GROUPS.map(normalize);
    }
  }

  async saveAgeGroup(ag: Partial<FashionAgeGroup>): Promise<FashionAgeGroup> {
    const trimmedName = (ag.name || '').trim();
    if (!trimmedName) throw new Error('Age group name is required.');
    const slug = (ag.slug || '').trim() || generateCategorySlug(trimmedName);
    if (!slug) throw new Error('A valid age group slug is required.');

    const existing = await this.getAgeGroups();
    const dup = existing.find(
      (item) =>
        item.id !== ag.id &&
        (item.name.trim().toLowerCase() === trimmedName.toLowerCase() ||
          item.slug.trim().toLowerCase() === slug.toLowerCase())
    );
    if (dup) {
      throw new Error(`Age group "${trimmedName}" (or slug "${slug}") already exists.`);
    }

    const payload = {
      name: trimmedName,
      slug,
      is_active: ag.is_active !== undefined ? Boolean(ag.is_active) : true,
      sort_order: Number.isFinite(Number(ag.sort_order)) ? Number(ag.sort_order) : existing.length + 1,
    };

    let saved: any;
    if (ag.id) {
      const { data, error } = await supabase.from('fashion_age_groups').update(payload).eq('id', ag.id).select();
      if (error) throw new Error(error.message || 'Failed to update age group.');
      saved = Array.isArray(data) ? data[0] : data || { id: ag.id, ...payload };
    } else {
      const { data, error } = await supabase.from('fashion_age_groups').insert([payload]).select();
      if (error) throw new Error(error.message || 'Failed to create age group.');
      saved = Array.isArray(data) ? data[0] : data;
    }
    notifyFashionCmsUpdated();
    return (saved || { id: ag.id || '', ...payload }) as FashionAgeGroup;
  }

  async getSizes(): Promise<FashionSize[]> {
    const normalize = (s: any, idx: number): FashionSize => {
      const cat = s.size_category || s.target_audience || 'clothing';
      return {
        ...s,
        id: s.id,
        name: s.name || '',
        code: s.code || String(s.name || '').toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, ''),
        size_category: cat,
        target_audience: s.target_audience || cat,
        is_active: s.is_active !== undefined ? Boolean(s.is_active) : true,
        sort_order: typeof s.sort_order === 'number' ? s.sort_order : Number(s.sort_order ?? idx + 1),
      };
    };
    try {
      const { data, error } = await supabase.from('fashion_sizes').select('*').order('sort_order', { ascending: true });
      if (error || !data || data.length === 0) return SEED_SIZES.map(normalize);
      return (data as any[]).map(normalize);
    } catch {
      return SEED_SIZES.map(normalize);
    }
  }

  async saveSize(s: Partial<FashionSize>): Promise<FashionSize> {
    const trimmedName = (s.name || '').trim();
    if (!trimmedName) throw new Error('Size name is required.');
    const sizeCategory = (s.size_category || s.target_audience || 'clothing').trim().toLowerCase();
    const code =
      (s.code || '').trim().toUpperCase() ||
      trimmedName.toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '');

    const existing = await this.getSizes();
    const dup = existing.find(
      (item) =>
        item.id !== s.id &&
        String(item.size_category || item.target_audience || 'clothing').toLowerCase() === sizeCategory &&
        item.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (dup) {
      throw new Error(`Size "${trimmedName}" already exists under ${sizeCategory.toUpperCase()}.`);
    }

    const payload = {
      name: trimmedName,
      code,
      size_category: sizeCategory,
      target_audience: sizeCategory,
      is_active: s.is_active !== undefined ? Boolean(s.is_active) : true,
      sort_order: Number.isFinite(Number(s.sort_order)) ? Number(s.sort_order) : existing.length + 1,
    };

    let saved: any;
    if (s.id) {
      const { data, error } = await supabase.from('fashion_sizes').update(payload).eq('id', s.id).select();
      if (error) throw new Error(error.message || 'Failed to update size.');
      saved = Array.isArray(data) ? data[0] : data || { id: s.id, ...payload };
    } else {
      const { data, error } = await supabase.from('fashion_sizes').insert([payload]).select();
      if (error) throw new Error(error.message || 'Failed to create size.');
      saved = Array.isArray(data) ? data[0] : data;
    }
    notifyFashionCmsUpdated();
    return (saved || { id: s.id || '', ...payload }) as FashionSize;
  }

  async getColors(): Promise<FashionColor[]> {
    const normalize = (c: any, idx: number): FashionColor => ({
      ...c,
      id: c.id,
      name: c.name || '',
      code: c.code || String(c.name || '').toUpperCase().replace(/[^A-Z0-9]+/g, '').slice(0, 4),
      color_code: c.color_code || '#111827',
      is_active: c.is_active !== undefined ? Boolean(c.is_active) : true,
      sort_order: typeof c.sort_order === 'number' ? c.sort_order : Number(c.sort_order ?? idx + 1),
    });
    try {
      const { data, error } = await supabase.from('fashion_colors').select('*').order('sort_order', { ascending: true });
      if (error || !data || data.length === 0) return SEED_COLORS.map(normalize);
      return (data as any[]).map(normalize);
    } catch {
      return SEED_COLORS.map(normalize);
    }
  }

  async saveColor(c: Partial<FashionColor>): Promise<FashionColor> {
    const trimmedName = (c.name || '').trim();
    if (!trimmedName) throw new Error('Colour name is required.');
    const hex = (c.color_code || '#111827').trim().toUpperCase();
    if (!isValidHexColor(hex)) {
      throw new Error('Please enter a valid HEX colour value (e.g. #1B3B22 or #D4AF37).');
    }
    const code =
      (c.code || '').trim().toUpperCase() ||
      trimmedName.toUpperCase().replace(/[^A-Z0-9]+/g, '').slice(0, 4) ||
      'CLR';

    const existing = await this.getColors();
    const dupName = existing.find(
      (item) => item.id !== c.id && item.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (dupName) {
      throw new Error(`Colour "${trimmedName}" already exists.`);
    }
    const dupCode = existing.find(
      (item) => item.id !== c.id && String(item.code || '').trim().toUpperCase() === code
    );
    if (dupCode) {
      throw new Error(`Colour code "${code}" is already assigned to "${dupCode.name}".`);
    }

    const payload = {
      name: trimmedName,
      code,
      color_code: hex,
      is_active: c.is_active !== undefined ? Boolean(c.is_active) : true,
      sort_order: Number.isFinite(Number(c.sort_order)) ? Number(c.sort_order) : existing.length + 1,
    };

    let saved: any;
    if (c.id) {
      const { data, error } = await supabase.from('fashion_colors').update(payload).eq('id', c.id).select();
      if (error) throw new Error(error.message || 'Failed to update colour.');
      saved = Array.isArray(data) ? data[0] : data || { id: c.id, ...payload };
    } else {
      const { data, error } = await supabase.from('fashion_colors').insert([payload]).select();
      if (error) throw new Error(error.message || 'Failed to create colour.');
      saved = Array.isArray(data) ? data[0] : data;
    }
    notifyFashionCmsUpdated();
    return (saved || { id: c.id || '', ...payload }) as FashionColor;
  }

  async getFabrics(): Promise<FashionFabric[]> {
    const normalize = (f: any, idx: number): FashionFabric => ({
      ...f,
      id: f.id,
      name: f.name || '',
      description: f.description || '',
      is_active: f.is_active !== undefined ? Boolean(f.is_active) : true,
      sort_order: typeof f.sort_order === 'number' ? f.sort_order : Number(f.sort_order ?? idx + 1),
    });
    try {
      const { data, error } = await supabase.from('fashion_fabrics').select('*').order('sort_order', { ascending: true });
      if (error || !data || data.length === 0) return SEED_FABRICS.map(normalize);
      return (data as any[]).map(normalize);
    } catch {
      return SEED_FABRICS.map(normalize);
    }
  }

  async saveFabric(f: Partial<FashionFabric>): Promise<FashionFabric> {
    const trimmedName = (f.name || '').trim();
    if (!trimmedName) throw new Error('Fabric name is required.');

    const existing = await this.getFabrics();
    const dup = existing.find(
      (item) => item.id !== f.id && item.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (dup) {
      throw new Error(`Fabric "${trimmedName}" already exists.`);
    }

    const payload = {
      name: trimmedName,
      description: (f.description || '').trim(),
      is_active: f.is_active !== undefined ? Boolean(f.is_active) : true,
      sort_order: Number.isFinite(Number(f.sort_order)) ? Number(f.sort_order) : existing.length + 1,
    };

    let saved: any;
    if (f.id) {
      const { data, error } = await supabase.from('fashion_fabrics').update(payload).eq('id', f.id).select();
      if (error) throw new Error(error.message || 'Failed to update fabric.');
      saved = Array.isArray(data) ? data[0] : data || { id: f.id, ...payload };
    } else {
      const { data, error } = await supabase.from('fashion_fabrics').insert([payload]).select();
      if (error) throw new Error(error.message || 'Failed to create fabric.');
      saved = Array.isArray(data) ? data[0] : data;
    }
    notifyFashionCmsUpdated();
    return (saved || { id: f.id || '', ...payload }) as FashionFabric;
  }

  async getAttributeDependencies(
    type: 'age' | 'size' | 'color' | 'fabric',
    item: { id: string; name: string; slug?: string }
  ): Promise<{ products: FashionProduct[] }> {
    const allProducts = await this.getProducts();
    const nameLower = String(item.name || '').trim().toLowerCase();
    const slugLower = String(item.slug || '').trim().toLowerCase();

    const products = allProducts.filter((p) => {
      if (type === 'age') {
        if (p.age_group_id && p.age_group_id === item.id) return true;
        const pAge = String(p.age_group || '').trim().toLowerCase();
        return Boolean(pAge) && (pAge === nameLower || (Boolean(slugLower) && pAge === slugLower));
      }
      if (type === 'size') {
        if (Array.isArray(p.size_ids) && p.size_ids.includes(item.id)) return true;
        const sizeTokens = String(p.size || '')
          .split(',')
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean);
        if (sizeTokens.includes(nameLower)) return true;
        return Array.isArray(p.variants) && p.variants.some((v) => String(v.size || '').trim().toLowerCase() === nameLower);
      }
      if (type === 'color') {
        if (Array.isArray(p.color_ids) && p.color_ids.includes(item.id)) return true;
        const colorTokens = String(p.color || '')
          .split(',')
          .map((c) => c.trim().toLowerCase())
          .filter(Boolean);
        if (colorTokens.includes(nameLower)) return true;
        if (Array.isArray(p.color_options) && p.color_options.some((c) => c.name.trim().toLowerCase() === nameLower)) return true;
        return Array.isArray(p.variants) && p.variants.some((v) => String(v.color || '').trim().toLowerCase() === nameLower);
      }
      // fabric
      if (p.fabric_id && p.fabric_id === item.id) return true;
      return String(p.fabric || '').trim().toLowerCase() === nameLower;
    });

    return { products };
  }

  async deleteAttributeSafely(
    type: 'age' | 'size' | 'color' | 'fabric',
    item: { id: string; name: string; slug?: string },
    allowUnlink = false
  ): Promise<void> {
    const deps = await this.getAttributeDependencies(type, item);
    if (deps.products.length > 0 && !allowUnlink) {
      throw new Error(
        `Cannot delete "${item.name}" because ${deps.products.length} product(s) currently use it. Deactivate it or remove it from those products first.`
      );
    }

    if (deps.products.length > 0 && allowUnlink) {
      const nameLower = item.name.trim().toLowerCase();
      for (const p of deps.products) {
        if (type === 'age') {
          await supabase.from('fashion_products').update({ age_group: '', age_group_id: '' }).eq('id', p.id);
        } else if (type === 'fabric') {
          await supabase.from('fashion_products').update({ fabric: '', fabric_id: '' }).eq('id', p.id);
        } else if (type === 'size') {
          const nextSizes = String(p.size || '')
            .split(',')
            .map((s) => s.trim())
            .filter((s) => s && s.toLowerCase() !== nameLower);
          const nextSizeIds = (p.size_ids || []).filter((id) => id !== item.id);
          await supabase.from('fashion_products').update({ size: nextSizes.join(', '), size_ids: nextSizeIds }).eq('id', p.id);
        } else if (type === 'color') {
          const nextColors = String(p.color || '')
            .split(',')
            .map((c) => c.trim())
            .filter((c) => c && c.toLowerCase() !== nameLower);
          const nextColorIds = (p.color_ids || []).filter((id) => id !== item.id);
          const nextColorOpts = (p.color_options || []).filter((c) => c.name.trim().toLowerCase() !== nameLower);
          await supabase
            .from('fashion_products')
            .update({ color: nextColors.join(', '), color_ids: nextColorIds, color_options: nextColorOpts })
            .eq('id', p.id);
        }
      }
    }

    const tableMap = {
      age: 'fashion_age_groups',
      size: 'fashion_sizes',
      color: 'fashion_colors',
      fabric: 'fashion_fabrics',
    } as const;

    const { error } = await supabase.from(tableMap[type]).delete().eq('id', item.id);
    if (error) throw new Error(error.message || `Failed to delete ${type} attribute.`);
    notifyFashionCmsUpdated();
  }

  // === FEATURED COLLECTIONS ===
  async getCollections(): Promise<FashionCollection[]> {
    try {
      const { data, error } = await supabase.from('fashion_collections').select('*').order('sort_order', { ascending: true });
      if (error || !data || data.length === 0) return SEED_COLLECTIONS;
      return data as FashionCollection[];
    } catch {
      return SEED_COLLECTIONS;
    }
  }

  async saveCollection(col: Partial<FashionCollection>): Promise<void> {
    const payload = {
      name: (col.name || '').trim(),
      slug: generateCategorySlug(col.slug || col.name || ''),
      description: (col.description || '').trim(),
      banner_url: (col.banner_url || '').trim(),
      category_id: col.category_id || null,
      is_active: col.is_active !== undefined ? Boolean(col.is_active) : true,
      sort_order: Number(col.sort_order ?? 1),
    };
    if (!payload.name) throw new Error('Collection name is required.');
    if (col.id) {
      const { error } = await supabase.from('fashion_collections').update(payload).eq('id', col.id);
      if (error) throw new Error(error.message || 'Failed to update collection.');
    } else {
      const { error } = await supabase.from('fashion_collections').insert([payload]);
      if (error) throw new Error(error.message || 'Failed to create collection.');
    }
    notifyFashionCmsUpdated();
  }

  async deleteCollection(id: string): Promise<void> {
    const { error } = await supabase.from('fashion_collections').delete().eq('id', id);
    if (error) throw new Error(error.message || 'Failed to delete collection.');
    notifyFashionCmsUpdated();
  }
}

export const fashionCmsService = new FashionCmsService();
