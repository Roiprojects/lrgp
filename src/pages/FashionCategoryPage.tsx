import { useState, useEffect } from "react";
import { useParams, useSearchParams, useNavigate, Link } from "react-router-dom";
import { Search, Filter, Sparkles, MessageCircle, Heart, Eye, ChevronDown, X, ArrowLeft, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import MobileLayout from "@/components/mobile/MobileLayout";
import { useIsPhone } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import ShoppingEnquiryDialog from "@/components/ShoppingEnquiryDialog";
import {
  FASHION_MAIN_COLLECTIONS,
  DEFAULT_FASHION_BANNERS,
  INITIAL_FASHION_PRODUCTS,
  BABY_AGE_GROUPS,
  FashionProduct
} from "@/data/fashionData";
import {
  fashionCmsService,
  FashionCategory as CmsFashionCategory,
  FashionSubcategory as CmsFashionSubcategory,
  FashionAgeGroup,
  FashionSize,
  FashionColor,
  FashionFabric,
  FashionBanner,
  FashionProductVariant,
  FashionColorOption,
  subcategoryBelongsToCategory,
  productBelongsToCategory,
  productMatchesSubcategory,
  sizeBelongsToCategory,
  categoryUsesBabyAgeGroups,
  generateCategorySlug,
  calculateDiscountPercentage,
  computeStockStatus,
  isProductVisibleOnStorefront,
  onFashionCmsUpdated,
} from "@/services/fashionCmsService";

type StorefrontFashionProduct = FashionProduct & {
  category_id?: string;
  subcategory_id?: string;
  age_group_id?: string;
  size_ids?: string[];
  color_ids?: string[];
  fabric_id?: string;
  shortDescription?: string;
  brandName?: string;
  discountPercentage?: number;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  stockStatus?: "in_stock" | "low_stock" | "out_of_stock";
  stockQuantity?: number;
  colorOptions?: FashionColorOption[];
  variants?: FashionProductVariant[];
  sortOrder?: number;
};

interface Props {
  categorySlugOverride?: string;
}

const FashionCategoryPage = ({ categorySlugOverride }: Props) => {
  const { sectionSlug, categorySlug, subcategorySlug } = useParams();
  const activeSlug = (categorySlugOverride || sectionSlug || categorySlug || "men").toLowerCase();
  
  const { toast } = useToast();
  const navigate = useNavigate();
  const isPhone = useIsPhone();
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters State (supports multi-select comma-separated values + /fashion/:sectionSlug/:subcategorySlug)
  const parseMultiParam = (paramVal: string | null): string[] => {
    if (!paramVal || paramVal === "all") return [];
    return paramVal
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  };

  const selectedSubcategory = subcategorySlug
    ? decodeURIComponent(subcategorySlug)
    : searchParams.get("subcategory") || "all";
  const selectedAges = parseMultiParam(searchParams.get("age"));
  const selectedSizes = parseMultiParam(searchParams.get("size"));
  const selectedColors = parseMultiParam(searchParams.get("color"));
  const selectedFabrics = parseMultiParam(searchParams.get("fabric"));
  const selectedPriceRange = searchParams.get("price") || "all";
  const selectedSort = searchParams.get("sort") || "featured";
  const searchQuery = searchParams.get("q") || "";

  const [allCategories, setAllCategories] = useState<CmsFashionCategory[]>([]);
  const [allSubcategoriesRaw, setAllSubcategoriesRaw] = useState<CmsFashionSubcategory[]>([]);
  const [allSubcategories, setAllSubcategories] = useState<CmsFashionSubcategory[]>([]);
  const [dbAgeGroups, setDbAgeGroups] = useState<FashionAgeGroup[]>([]);
  const [dbSizes, setDbSizes] = useState<FashionSize[]>([]);
  const [dbColors, setDbColors] = useState<FashionColor[]>([]);
  const [dbFabrics, setDbFabrics] = useState<FashionFabric[]>([]);
  const [dbBanners, setDbBanners] = useState<FashionBanner[]>([]);
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);
  const [products, setProducts] = useState<StorefrontFashionProduct[]>(INITIAL_FASHION_PRODUCTS);
  const [loading, setLoading] = useState(false);
  const [enquiryProduct, setEnquiryProduct] = useState<FashionProduct | null>(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const loadCategoryData = async () => {
    try {
      setLoading(true);
      const [cats, subs, prods, ageList, sizeList, colorList, fabricList, bannerList] = await Promise.all([
        fashionCmsService.getCategories(),
        fashionCmsService.getSubcategories(),
        fashionCmsService.getProducts(),
        fashionCmsService.getAgeGroups(),
        fashionCmsService.getSizes(),
        fashionCmsService.getColors(),
        fashionCmsService.getFabrics(),
        fashionCmsService.getBanners(),
      ]);

      setAllCategories(cats || []);
      setAllSubcategoriesRaw(subs || []);
      setAllSubcategories((subs || []).filter((s) => s.is_active !== false));
      setDbAgeGroups((ageList || []).filter((a) => a.is_active !== false).sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)));
      setDbSizes((sizeList || []).filter((s) => s.is_active !== false).sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)));
      setDbColors((colorList || []).filter((c) => c.is_active !== false).sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)));
      setDbFabrics((fabricList || []).filter((f) => f.is_active !== false).sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)));
      setDbBanners((bannerList || []).filter((b) => b.is_active !== false));
      setCategoriesLoaded(true);

      if (prods && prods.length > 0) {
        const formatted: StorefrontFashionProduct[] = prods
          .filter((item: any) => isProductVisibleOnStorefront(item))
          .map((item: any, idx: number) => {
            const regPrice = Number(item.price) || 0;
            const salePrice =
              item.offer_price && Number(item.offer_price) > 0 && Number(item.offer_price) < regPrice
                ? Number(item.offer_price)
                : item.discount && Number(item.discount) > 0 && regPrice - Number(item.discount) > 0
                ? regPrice - Number(item.discount)
                : undefined;
            const stockStatus = computeStockStatus(
              item.stock_quantity ?? 10,
              item.low_stock_threshold ?? 3,
              item.track_inventory ?? true,
              item.availability
            );
            const variantSizes = Array.isArray(item.variants)
              ? item.variants.map((v: any) => v.size).filter(Boolean)
              : [];
            const baseSizes = item.size
              ? String(item.size).split(",").map((s: string) => s.trim()).filter(Boolean)
              : [];
            const mergedSizes = Array.from(new Set([...baseSizes, ...variantSizes]));

            return {
              id: item.id,
              name: item.name,
              slug: item.slug || item.id,
              shortDescription: item.short_description || "",
              description: item.description || "",
              brandName: item.brand_name || "",
              category_id: item.category_id,
              subcategory_id: item.subcategory_id,
              age_group_id: item.age_group_id || "",
              size_ids: Array.isArray(item.size_ids) ? item.size_ids : [],
              color_ids: Array.isArray(item.color_ids) ? item.color_ids : [],
              fabric_id: item.fabric_id || "",
              category: (item.category || item.gender || "men") as any,
              subcategory:
                (item.subcategory_id && (subs || []).find((s) => s.id === item.subcategory_id)?.name) ||
                item.subcategory ||
                "General",
              gender: (item.gender || "unisex") as any,
              ageGroup: item.age_group || "",
              sizes: mergedSizes.length > 0 ? mergedSizes : ["Free Size"],
              sku: item.sku || "LRGP-FSH",
              price: regPrice,
              discountPrice: salePrice,
              discountPercentage: calculateDiscountPercentage(regPrice, salePrice),
              mainImage: item.main_image || "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=800",
              galleryImages: item.gallery_images || [],
              isFeatured: Boolean(item.is_featured),
              isBestSeller: Boolean(item.is_best_seller),
              isNewArrival: Boolean(item.is_new_arrival),
              availability: (stockStatus === "out_of_stock" ? "out_of_stock" : "in_stock") as "in_stock" | "out_of_stock",
              stockStatus,
              stockQuantity: item.stock_quantity,
              fabric: item.fabric || "Cotton",
              color: item.color || "Multi",
              colorOptions: Array.isArray(item.color_options) ? item.color_options : [],
              variants: Array.isArray(item.variants) ? item.variants : [],
              sortOrder: Number(item.sort_order ?? idx + 1),
            };
          });
        setProducts(formatted);
      } else {
        setProducts(INITIAL_FASHION_PRODUCTS);
      }
    } catch {
      setProducts(INITIAL_FASHION_PRODUCTS);
      setCategoriesLoaded(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategoryData();
    return onFashionCmsUpdated(loadCategoryData);
  }, [activeSlug]);

  // Resolve active category dynamically from DB (strictly respecting is_active)
  const matchedDbCategory = allCategories.find(
    (c) => c.slug.toLowerCase() === activeSlug.toLowerCase()
  );
  const seedCategory = FASHION_MAIN_COLLECTIONS.find((c) => c.slug === activeSlug);
  const isCategoryInactiveOrMissing =
    categoriesLoaded && (!matchedDbCategory || matchedDbCategory.is_active === false);

  const activeCategory: CmsFashionCategory = matchedDbCategory || {
    id: seedCategory?.id || `cat-${activeSlug}`,
    name: seedCategory?.name || activeSlug.replace(/-/g, " ").toUpperCase(),
    slug: activeSlug,
    gender: seedCategory?.gender || "all",
    image_url: seedCategory?.image_url || "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=800",
    banner_url: seedCategory?.banner_url || seedCategory?.image_url || "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=1600",
    description: seedCategory?.description || `Explore our ${activeSlug.replace(/-/g, " ")} collection.`,
    is_active: true,
    subcategories: seedCategory?.subcategories || [],
  };

  const fallbackBanner = DEFAULT_FASHION_BANNERS.find((b) => b.section === activeSlug);

  // Active subcategories belonging to this category
  const linkedSubcategoryObjs = allSubcategories
    .filter((s) => subcategoryBelongsToCategory(s, activeCategory))
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));

  const activeSubcategoryObj =
    selectedSubcategory !== "all"
      ? linkedSubcategoryObjs.find(
          (s) =>
            s.id === selectedSubcategory ||
            s.slug.toLowerCase() === selectedSubcategory.toLowerCase() ||
            s.name.toLowerCase() === selectedSubcategory.toLowerCase() ||
            generateCategorySlug(s.name) === generateCategorySlug(selectedSubcategory)
        )
      : undefined;

  const inactiveRequestedSubObj =
    categoriesLoaded && selectedSubcategory !== "all" && !activeSubcategoryObj
      ? allSubcategoriesRaw.find(
          (s) =>
            s.is_active === false &&
            subcategoryBelongsToCategory(s, activeCategory) &&
            (s.id === selectedSubcategory ||
              s.slug.toLowerCase() === selectedSubcategory.toLowerCase() ||
              s.name.toLowerCase() === selectedSubcategory.toLowerCase() ||
              generateCategorySlug(s.name) === generateCategorySlug(selectedSubcategory))
        )
      : undefined;

  const dynamicSectionBanner = dbBanners.find(
    (b) => b.page_slug?.toLowerCase() === activeCategory.slug.toLowerCase()
  );

  const activeBanner = {
    title: activeSubcategoryObj
      ? activeSubcategoryObj.name.toUpperCase()
      : dynamicSectionBanner?.title || `${activeCategory.name.toUpperCase()} COLLECTION`,
    subtitle:
      activeSubcategoryObj?.description ||
      dynamicSectionBanner?.subtitle ||
      activeCategory.description ||
      fallbackBanner?.subtitle ||
      "Premium Ethnic & Family Apparel",
    imageUrl:
      activeSubcategoryObj?.image_url ||
      dynamicSectionBanner?.image_desktop ||
      activeCategory.banner_url ||
      activeCategory.image_url ||
      fallbackBanner?.imageUrl ||
      DEFAULT_FASHION_BANNERS[0].imageUrl,
  };

  // Apply category / subcategory SEO metadata when loaded
  useEffect(() => {
    if (!isCategoryInactiveOrMissing && !inactiveRequestedSubObj && activeCategory?.name) {
      if (activeSubcategoryObj) {
        document.title =
          activeSubcategoryObj.seo_title ||
          `${activeSubcategoryObj.name} — ${activeCategory.name} | Lakshmi R Gold Palace`;
        const desc =
          activeSubcategoryObj.seo_description ||
          activeSubcategoryObj.description ||
          activeCategory.seo_description;
        if (desc) {
          const meta = document.querySelector('meta[name="description"]');
          if (meta) meta.setAttribute("content", desc);
        }
      } else {
        document.title =
          activeCategory.seo_title || `${activeCategory.name} Collection | Lakshmi R Gold Palace`;
        if (activeCategory.seo_description) {
          const meta = document.querySelector('meta[name="description"]');
          if (meta) meta.setAttribute("content", activeCategory.seo_description);
        }
      }
    }
  }, [
    activeCategory?.name,
    activeCategory?.seo_title,
    activeCategory?.seo_description,
    activeSubcategoryObj?.name,
    activeSubcategoryObj?.description,
    activeSubcategoryObj?.seo_title,
    activeSubcategoryObj?.seo_description,
    isCategoryInactiveOrMissing,
    inactiveRequestedSubObj,
  ]);

  const updateParam = (key: string, val: string) => {
    const params = new URLSearchParams(searchParams);
    if (val === "all" || !val) {
      params.delete(key);
    } else {
      params.set(key, val);
    }
    setSearchParams(params);
  };

  const toggleMultiParam = (key: string, val: string) => {
    const params = new URLSearchParams(searchParams);
    const current = parseMultiParam(params.get(key));
    const exists = current.some((item) => item.toLowerCase() === val.toLowerCase());
    const next = exists
      ? current.filter((item) => item.toLowerCase() !== val.toLowerCase())
      : [...current, val];
    if (next.length === 0) {
      params.delete(key);
    } else {
      params.set(key, next.join(","));
    }
    setSearchParams(params);
  };

  const selectSubcategory = (sub?: CmsFashionSubcategory | string | null) => {
    const params = new URLSearchParams(searchParams);
    params.delete("subcategory");
    const qs = params.toString();
    const suffix = qs ? `?${qs}` : "";

    if (!sub || sub === "all") {
      navigate(`/fashion/${activeCategory.slug}${suffix}`);
      return;
    }

    const targetSlug =
      typeof sub === "string" ? generateCategorySlug(sub) : sub.slug || generateCategorySlug(sub.name);
    navigate(`/fashion/${activeCategory.slug}/${encodeURIComponent(targetSlug)}${suffix}`);
  };

  const clearAllFilters = () => {
    navigate(`/fashion/${activeCategory.slug}`);
  };

  const toggleWishlist = (id: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(id);
      toast({
        title: exists ? "Removed from Wishlist" : "Added to Wishlist",
      });
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const fallbackSubNames = Array.isArray(activeCategory.subcategories)
    ? activeCategory.subcategories
    : typeof activeCategory.subcategories === "string"
    ? activeCategory.subcategories.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  const displaySubcategories: Array<{
    key: string;
    name: string;
    slug: string;
    image_url?: string;
    is_featured?: boolean;
    obj?: CmsFashionSubcategory;
  }> =
    linkedSubcategoryObjs.length > 0
      ? linkedSubcategoryObjs.map((s) => ({
          key: s.id,
          name: s.name,
          slug: s.slug,
          image_url: s.image_url,
          is_featured: s.is_featured,
          obj: s,
        }))
      : fallbackSubNames.map((name) => ({
          key: name,
          name,
          slug: generateCategorySlug(name),
        }));

  let processed = products.filter(
    (p) =>
      productBelongsToCategory(p as any, activeCategory) ||
      (activeSubcategoryObj && p.subcategory_id === activeSubcategoryObj.id)
  );

  if (selectedSubcategory !== "all") {
    processed = processed.filter((p) =>
      productMatchesSubcategory(p as any, activeSubcategoryObj || selectedSubcategory)
    );
  }
  if (selectedAges.length > 0) {
    processed = processed.filter((p) => {
      const pAgeLower = String(p.ageGroup || "").toLowerCase();
      return selectedAges.some((sel) => {
        const selLower = sel.toLowerCase();
        const ageObj = dbAgeGroups.find(
          (a) => a.slug.toLowerCase() === selLower || a.name.toLowerCase() === selLower || a.id === sel
        );
        if (ageObj && p.age_group_id && p.age_group_id === ageObj.id) return true;
        return (
          pAgeLower === selLower ||
          (ageObj && (pAgeLower === ageObj.slug.toLowerCase() || pAgeLower === ageObj.name.toLowerCase()))
        );
      });
    });
  }
  if (selectedSizes.length > 0) {
    processed = processed.filter((p) =>
      selectedSizes.some((sel) => {
        const selLower = sel.toLowerCase();
        const sizeObj = dbSizes.find(
          (s) => s.name.toLowerCase() === selLower || (s.code && s.code.toLowerCase() === selLower)
        );
        if (sizeObj && p.size_ids?.includes(sizeObj.id)) return true;
        return (
          p.sizes?.some((s) => s.toLowerCase() === selLower || s.toLowerCase().includes(`(${selLower})`)) ||
          p.variants?.some((v) => v.size && v.size.toLowerCase() === selLower)
        );
      })
    );
  }
  if (selectedColors.length > 0) {
    processed = processed.filter((p) =>
      selectedColors.some((sel) => {
        const selLower = sel.toLowerCase();
        const colObj = dbColors.find((c) => c.name.toLowerCase() === selLower);
        if (colObj && p.color_ids?.includes(colObj.id)) return true;
        return (
          (p.color && p.color.toLowerCase().includes(selLower)) ||
          p.colorOptions?.some((c) => c.name.toLowerCase() === selLower) ||
          p.variants?.some((v) => v.color && v.color.toLowerCase() === selLower)
        );
      })
    );
  }
  if (selectedFabrics.length > 0) {
    processed = processed.filter((p) =>
      selectedFabrics.some((sel) => {
        const selLower = sel.toLowerCase();
        const fabObj = dbFabrics.find((f) => f.name.toLowerCase() === selLower);
        if (fabObj && p.fabric_id && p.fabric_id === fabObj.id) return true;
        return Boolean(p.fabric && p.fabric.toLowerCase().includes(selLower));
      })
    );
  }
  if (selectedPriceRange !== "all") {
    if (selectedPriceRange === "under-1000") processed = processed.filter((p) => (p.discountPrice || p.price) < 1000);
    else if (selectedPriceRange === "1000-3000") processed = processed.filter((p) => (p.discountPrice || p.price) >= 1000 && (p.discountPrice || p.price) <= 3000);
    else if (selectedPriceRange === "3000-5000") processed = processed.filter((p) => (p.discountPrice || p.price) >= 3000 && (p.discountPrice || p.price) <= 5000);
    else if (selectedPriceRange === "above-5000") processed = processed.filter((p) => (p.discountPrice || p.price) > 5000);
  }
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    processed = processed.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.shortDescription && p.shortDescription.toLowerCase().includes(q)) ||
        p.description.toLowerCase().includes(q)
    );
  }

  // Sort
  if (selectedSort === "price-low") {
    processed.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
  } else if (selectedSort === "price-high") {
    processed.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
  } else if (selectedSort === "newest") {
    processed.sort((a, b) => Number(b.isNewArrival ? 1 : 0) - Number(a.isNewArrival ? 1 : 0) || b.id.localeCompare(a.id));
  } else {
    processed.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
  }

  // Dynamic, active-only, category-relevant filter lists from DB attributes
  const showBabyAgeFilters = categoryUsesBabyAgeGroups(activeCategory.slug) && dbAgeGroups.length > 0;
  const availableSizes = dbSizes
    .filter((s) => sizeBelongsToCategory(s, activeCategory.slug))
    .map((s) => s.name);

  const availableColors = dbColors.map((c) => ({
    id: c.id,
    name: c.name,
    hex: c.color_code || "#4B5563",
  }));

  const availableFabrics = dbFabrics.map((f) => ({
    id: f.id,
    name: f.name,
  }));

  const FilterPanelContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-amber-200">
        <h3 className="font-display font-bold text-primary text-base flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-accent" />
          <span>FILTERS</span>
        </h3>
        <Button variant="ghost" size="sm" onClick={clearAllFilters} className="text-xs text-accent hover:text-primary">
          Clear All
        </Button>
      </div>

      <Accordion type="multiple" defaultValue={["sub", "age", "size", "color", "fabric", "price"]} className="w-full">
        {/* Subcategories */}
        <AccordionItem value="sub" className="border-amber-100">
          <AccordionTrigger className="text-xs font-bold uppercase tracking-wider text-primary py-3">
            Subcategory
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-1.5 pt-1">
              <button
                onClick={() => selectSubcategory("all")}
                className={`w-full text-left text-xs py-1.5 px-2.5 rounded-lg transition-colors ${
                  selectedSubcategory === "all" ? "bg-primary text-primary-foreground font-bold" : "hover:bg-amber-50 text-gray-700"
                }`}
              >
                All Subcategories
              </button>
              {displaySubcategories.map((sub) => {
                const isSubActive = activeSubcategoryObj
                  ? activeSubcategoryObj.id === sub.obj?.id
                  : selectedSubcategory.toLowerCase() === sub.name.toLowerCase() ||
                    selectedSubcategory.toLowerCase() === sub.slug.toLowerCase();
                return (
                  <button
                    key={sub.key}
                    onClick={() => selectSubcategory(sub.obj || sub.name)}
                    className={`w-full text-left text-xs py-1.5 px-2.5 rounded-lg transition-colors flex items-center gap-2 ${
                      isSubActive ? "bg-primary text-primary-foreground font-bold" : "hover:bg-amber-50 text-gray-700"
                    }`}
                  >
                    {sub.image_url && (
                      <img
                        src={sub.image_url}
                        alt={sub.name}
                        className="h-5 w-5 rounded-full object-cover border border-amber-200/80 flex-shrink-0"
                      />
                    )}
                    <span className="truncate">{sub.name}</span>
                  </button>
                );
              })}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Baby Age Group Filter (Relevant to Baby only, dynamic active DB options) */}
        {showBabyAgeFilters && (
          <AccordionItem value="age" className="border-amber-100">
            <AccordionTrigger className="text-xs font-bold uppercase tracking-wider text-primary py-3">
              Baby Age Group
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {dbAgeGroups.map((g) => {
                  const isActive = selectedAges.some(
                    (a) => a.toLowerCase() === g.slug.toLowerCase() || a.toLowerCase() === g.name.toLowerCase()
                  );
                  return (
                    <button
                      key={g.id}
                      onClick={() => toggleMultiParam("age", g.slug)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                        isActive
                          ? "bg-accent text-primary-foreground border-accent shadow-sm"
                          : "bg-white text-gray-700 border-amber-200 hover:border-primary"
                      }`}
                    >
                      {g.name}
                    </button>
                  );
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Dynamic Size Filter (Multi-select, category-relevant) */}
        {availableSizes.length > 0 && (
          <AccordionItem value="size" className="border-amber-100">
            <AccordionTrigger className="text-xs font-bold uppercase tracking-wider text-primary py-3">
              Size {selectedSizes.length > 0 ? `(${selectedSizes.length})` : ""}
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {availableSizes.map((sz) => {
                  const isActive = selectedSizes.some((s) => s.toLowerCase() === sz.toLowerCase());
                  return (
                    <button
                      key={sz}
                      onClick={() => toggleMultiParam("size", sz)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-all ${
                        isActive
                          ? "bg-primary text-primary-foreground border-primary shadow-sm"
                          : "bg-white text-gray-700 border-amber-200 hover:border-primary"
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Dynamic Colour Filter with Swatches (Multi-select) */}
        {availableColors.length > 0 && (
          <AccordionItem value="color" className="border-amber-100">
            <AccordionTrigger className="text-xs font-bold uppercase tracking-wider text-primary py-3">
              Colour {selectedColors.length > 0 ? `(${selectedColors.length})` : ""}
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {availableColors.map((col) => {
                  const isActive = selectedColors.some((c) => c.toLowerCase() === col.name.toLowerCase());
                  return (
                    <button
                      key={col.id}
                      onClick={() => toggleMultiParam("color", col.name)}
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-all inline-flex items-center gap-1.5 ${
                        isActive
                          ? "bg-primary text-primary-foreground border-primary shadow-sm"
                          : "bg-white text-gray-700 border-amber-200 hover:border-primary"
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-stone-400/80 flex-shrink-0"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span>{col.name}</span>
                    </button>
                  );
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Dynamic Fabric Filter (Multi-select) */}
        {availableFabrics.length > 0 && (
          <AccordionItem value="fabric" className="border-amber-100">
            <AccordionTrigger className="text-xs font-bold uppercase tracking-wider text-primary py-3">
              Fabric {selectedFabrics.length > 0 ? `(${selectedFabrics.length})` : ""}
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {availableFabrics.map((fab) => {
                  const isActive = selectedFabrics.some((f) => f.toLowerCase() === fab.name.toLowerCase());
                  return (
                    <button
                      key={fab.id}
                      onClick={() => toggleMultiParam("fabric", fab.name)}
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
                        isActive
                          ? "bg-primary text-primary-foreground border-primary shadow-sm"
                          : "bg-white text-gray-700 border-amber-200 hover:border-primary"
                      }`}
                    >
                      {fab.name}
                    </button>
                  );
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Price Range */}
        <AccordionItem value="price" className="border-amber-100">
          <AccordionTrigger className="text-xs font-bold uppercase tracking-wider text-primary py-3">
            Price Range
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-1.5 pt-1">
              {[
                { id: "all", label: "All Prices" },
                { id: "under-1000", label: "Under ₹1,000" },
                { id: "1000-3000", label: "₹1,000 – ₹3,000" },
                { id: "3000-5000", label: "₹3,000 – ₹5,000" },
                { id: "above-5000", label: "Above ₹5,000" },
              ].map((range) => (
                <button
                  key={range.id}
                  onClick={() => updateParam("price", range.id)}
                  className={`w-full text-left text-xs py-1 px-2.5 rounded-lg transition-colors ${
                    selectedPriceRange === range.id ? "bg-primary text-primary-foreground font-bold" : "hover:bg-amber-50 text-gray-700"
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );

  const content = (
    <div className="min-h-screen bg-background">
      {/* Category Hero Banner */}
      <div className="relative bg-gradient-to-r from-primary via-primary/95 to-primary text-primary-foreground py-14 md:py-20 overflow-hidden">
        <div
          className="absolute inset-0 opacity-25 bg-cover bg-center"
          style={{ backgroundImage: `url(${activeBanner.imageUrl})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/80 to-transparent" />

        <div className="container mx-auto px-4 relative z-10 text-center">
          {/* Breadcrumb */}
          <div className="flex items-center justify-center flex-wrap gap-2 text-xs text-amber-200/80 mb-3">
            <Link to="/" className="hover:underline">Home</Link>
            <span>/</span>
            <Link to="/fashion" className="hover:underline">Fashion</Link>
            <span>/</span>
            {activeSubcategoryObj ? (
              <>
                <Link to={`/fashion/${activeCategory.slug}`} className="hover:underline uppercase">
                  {activeCategory.name}
                </Link>
                <span>/</span>
                <span className="font-bold text-white uppercase">{activeSubcategoryObj.name}</span>
              </>
            ) : (
              <span className="font-bold text-white uppercase">{activeCategory.name}</span>
            )}
          </div>

          <h1 className="text-3xl md:text-5xl font-display font-bold tracking-tight text-white mb-2">
            {activeBanner.title}
          </h1>
          <p className="text-sm md:text-base text-amber-100/90 font-body italic max-w-xl mx-auto">
            "{activeBanner.subtitle}"
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 md:py-12">
        {/* Prominent Baby Age Group Selector (Dynamic active DB options, Baby category only) */}
        {showBabyAgeFilters && (
          <div className="mb-8 p-5 bg-amber-50/60 rounded-2xl border border-amber-200/80 text-center shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-widest text-primary mb-3">
              SELECT BABY AGE GROUP:
            </h3>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {dbAgeGroups.map((g) => {
                const isActive = selectedAges.some(
                  (a) => a.toLowerCase() === g.slug.toLowerCase() || a.toLowerCase() === g.name.toLowerCase()
                );
                return (
                  <button
                    key={g.id}
                    onClick={() => toggleMultiParam("age", g.slug)}
                    className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${
                      isActive
                        ? "bg-accent text-primary-foreground border-accent shadow-md scale-105"
                        : "bg-white text-primary border-amber-200 hover:border-primary hover:bg-amber-100/50"
                    }`}
                  >
                    {g.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Horizontal Subcategory Filter Chips */}
        <div className="flex items-center justify-start overflow-x-auto gap-2 pb-3 mb-6 border-b border-border">
          <button
            onClick={() => selectSubcategory("all")}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${
              selectedSubcategory === "all"
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-white text-gray-700 border-amber-200 hover:border-primary"
            }`}
          >
            All {activeCategory.name}
          </button>
          {displaySubcategories.map((sub) => {
            const isSubActive = activeSubcategoryObj
              ? activeSubcategoryObj.id === sub.obj?.id
              : selectedSubcategory.toLowerCase() === sub.name.toLowerCase() ||
                selectedSubcategory.toLowerCase() === sub.slug.toLowerCase();
            return (
              <button
                key={sub.key}
                onClick={() => selectSubcategory(sub.obj || sub.name)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all inline-flex items-center gap-1.5 ${
                  isSubActive
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "bg-white text-gray-700 border-amber-200 hover:border-primary"
                }`}
              >
                {sub.image_url && (
                  <img
                    src={sub.image_url}
                    alt={sub.name}
                    className="h-5 w-5 rounded-full object-cover border border-amber-200/80 flex-shrink-0"
                  />
                )}
                <span>{sub.name}</span>
              </button>
            );
          })}
        </div>

        {/* Controls Bar: Results count & Sort dropdown */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-amber-100">
          <span className="text-xs font-bold text-muted-foreground">
            Showing <strong className="text-primary">{processed.length}</strong> items in{" "}
            {activeSubcategoryObj
              ? `${activeCategory.name} › ${activeSubcategoryObj.name}`
              : activeCategory.name}
          </span>

          <div className="flex items-center space-x-3">
            <span className="text-xs font-semibold text-muted-foreground hidden sm:inline">Sort By:</span>
            <Select value={selectedSort} onValueChange={(v) => updateParam("sort", v)}>
              <SelectTrigger className="w-[180px] h-9 text-xs bg-white border-amber-200">
                <SelectValue placeholder="Sort order" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Main Section: Left Sidebar Filter + Right Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Desktop Left Sidebar Filter */}
          <div className="hidden lg:block lg:col-span-1 bg-white p-5 rounded-2xl border border-amber-200/60 shadow-sm h-fit sticky top-24">
            {FilterPanelContent}
          </div>

          {/* Product Grid */}
          <div className="lg:col-span-3">
            {processed.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-amber-200">
                <Sparkles className="h-10 w-10 text-amber-400 mx-auto mb-3" />
                <h3 className="text-lg font-display font-bold text-primary">No items found</h3>
                <p className="text-xs text-muted-foreground mt-1">Try clearing filters or selecting another subcategory.</p>
                <Button variant="outline" size="sm" onClick={clearAllFilters} className="mt-4 rounded-full text-xs">
                  Clear All Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {processed.map((product) => {
                  const isWishlisted = wishlist.includes(product.id);
                  return (
                    <Card
                      key={product.id}
                      className="group relative cursor-pointer overflow-hidden rounded-xl bg-white border border-amber-200/60 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                    >
                      <div>
                        {/* Image */}
                        <div
                          className="relative aspect-[3/4] w-full overflow-hidden bg-muted"
                          onClick={() => navigate(`/fashion/product/${product.id}`)}
                        >
                          <img
                            src={product.mainImage}
                            alt={product.name}
                            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                            decoding="async"
                          />
                          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                            <Badge className="bg-primary/90 text-accent text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 border border-accent/40 backdrop-blur-sm">
                              {product.subcategory}
                            </Badge>
                            {product.stockStatus === "out_of_stock" && (
                              <Badge variant="destructive" className="text-[10px] font-bold px-2 py-0.5">
                                Out of Stock
                              </Badge>
                            )}
                            {product.isBestSeller && (
                              <Badge className="bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5">
                                Best Seller
                              </Badge>
                            )}
                            {product.isNewArrival && (
                              <Badge className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5">
                                New Arrival
                              </Badge>
                            )}
                            {product.ageGroup && (
                              <Badge variant="secondary" className="text-[10px] font-bold px-2 py-0.5">
                                {product.ageGroup}
                              </Badge>
                            )}
                          </div>
                          {product.discountPercentage && product.discountPercentage > 0 ? (
                            <Badge className="absolute bottom-3 left-3 bg-emerald-600/95 text-white text-[10px] font-bold px-2 py-0.5">
                              {product.discountPercentage}% OFF
                            </Badge>
                          ) : null}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWishlist(product.id);
                            }}
                            className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-gray-700 hover:text-red-500 transition-colors shadow-sm"
                          >
                            <Heart className={`h-4 w-4 ${isWishlisted ? "fill-red-500 text-red-500" : ""}`} />
                          </button>
                        </div>

                        {/* Details */}
                        <CardContent className="p-4">
                          <h3
                            onClick={() => navigate(`/fashion/product/${product.id}`)}
                            className="font-display text-sm font-bold text-primary group-hover:text-accent transition-colors line-clamp-1 mb-1"
                          >
                            {product.name}
                          </h3>
                          <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
                            {product.shortDescription || product.description}
                          </p>
                          <div className="flex items-baseline space-x-2">
                            <span className="text-base font-bold text-primary">
                              ₹{(product.discountPrice || product.price).toLocaleString()}
                            </span>
                            {product.discountPrice && (
                              <span className="text-xs text-muted-foreground line-through">
                                ₹{product.price.toLocaleString()}
                              </span>
                            )}
                          </div>
                        </CardContent>
                      </div>

                      {/* Actions */}
                      <div className="p-4 pt-0 grid grid-cols-2 gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEnquiryProduct(product);
                            setEnquiryOpen(true);
                          }}
                          className="w-full text-xs font-semibold border-primary text-primary hover:bg-primary/10 rounded-lg"
                        >
                          Enquire
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => {
                            const msg = `Hello Lakshmi R Gold Palace, I wish to enquire about: ${product.name} (SKU: ${product.sku}) priced at ₹${(product.discountPrice || product.price).toLocaleString()}.`;
                            window.open(`https://wa.me/918105393504?text=${encodeURIComponent(msg)}`, "_blank");
                          }}
                          className="w-full text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg flex items-center justify-center gap-1"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>WhatsApp</span>
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom "FILTER & SORT" Button */}
      <div className="lg:hidden fixed bottom-16 left-0 right-0 p-3 bg-white/95 backdrop-blur-md border-t border-amber-200 z-40 shadow-lg flex justify-center">
        <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
          <SheetTrigger asChild>
            <Button size="lg" className="w-11/12 bg-primary text-primary-foreground font-bold rounded-full shadow-luxury text-xs tracking-wider uppercase flex items-center justify-center gap-2 py-5">
              <SlidersHorizontal className="h-4 w-4 text-accent" />
              <span>FILTER & SORT ({processed.length} ITEMS)</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="h-[80vh] overflow-y-auto rounded-t-2xl p-6">
            <SheetHeader>
              <SheetTitle className="font-display text-primary text-lg font-bold">Filters & Sorting</SheetTitle>
            </SheetHeader>
            <div className="py-4">{FilterPanelContent}</div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Shopping Enquiry Dialog */}
      {enquiryProduct && (
        <ShoppingEnquiryDialog
          open={enquiryOpen}
          onOpenChange={setEnquiryOpen}
          product={{
            id: enquiryProduct.id,
            name: enquiryProduct.name,
            image: enquiryProduct.mainImage,
            price: enquiryProduct.discountPrice || enquiryProduct.price,
            category: enquiryProduct.category,
            sku: enquiryProduct.sku
          }}
        />
      )}
    </div>
  );

  const unavailableContent = (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-20 text-center">
      <Sparkles className="h-12 w-12 text-amber-500 mb-4" />
      <h1 className="text-2xl md:text-3xl font-display font-bold text-primary mb-2">
        Category Unavailable
      </h1>
      <p className="text-sm text-muted-foreground max-w-md mb-6">
        This fashion category is currently inactive or does not exist. Explore our active Fashion & Family collections instead.
      </p>
      <Button onClick={() => navigate("/fashion")} className="bg-primary text-primary-foreground rounded-full px-6">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Explore All Fashion Categories
      </Button>
    </div>
  );

  const unavailableSubcategoryContent = (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-20 text-center">
      <Sparkles className="h-12 w-12 text-amber-500 mb-4" />
      <h1 className="text-2xl md:text-3xl font-display font-bold text-primary mb-2">
        Subcategory Unavailable
      </h1>
      <p className="text-sm text-muted-foreground max-w-md mb-6">
        This subcategory is currently inactive. Browse all active collections in{" "}
        <span className="font-semibold text-primary">{activeCategory.name}</span> instead.
      </p>
      <Button
        onClick={() => navigate(`/fashion/${activeCategory.slug}`)}
        className="bg-primary text-primary-foreground rounded-full px-6"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to {activeCategory.name} Collection
      </Button>
    </div>
  );

  const pageBody = isCategoryInactiveOrMissing
    ? unavailableContent
    : inactiveRequestedSubObj
    ? unavailableSubcategoryContent
    : content;

  if (isPhone) return <MobileLayout>{pageBody}</MobileLayout>;

  return (
    <div className="min-h-screen bg-background flex flex-col justify-between">
      <div>
        <Header />
        <main>{pageBody}</main>
      </div>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
};

export default FashionCategoryPage;
