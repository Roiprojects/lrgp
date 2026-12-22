import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Package,
  Sparkles,
  Search,
  Filter,
  Upload,
  Image as ImageIcon,
  X,
  RefreshCw,
  Loader2,
  ArrowLeft,
  ArrowRight,
  Star,
  AlertTriangle,
  Layers,
  Palette,
  Wand2,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AdminLayout from "@/components/admin/AdminLayout";
import { useToast } from "@/hooks/use-toast";
import { uploadToB2 } from "@/lib/b2Upload";
import {
  fashionCmsService,
  FashionCategory,
  FashionSubcategory,
  FashionProduct,
  FashionProductVariant,
  FashionColorOption,
  FashionCollection,
  FashionFabric,
  FashionColor,
  FashionAgeGroup,
  FashionSize,
  sizeBelongsToCategory,
  categoryUsesBabyAgeGroups,
  generateCategorySlug,
  ensureUniqueProductSlug,
  ensureUniqueProductSku,
  calculateDiscountPercentage,
  computeStockStatus,
  subcategoryBelongsToCategory,
  productBelongsToCategory,
  productMatchesSubcategory,
  onFashionCmsUpdated,
} from "@/services/fashionCmsService";
import { INITIAL_FASHION_PRODUCTS } from "@/data/fashionData";

interface FashionProductManagementProps {
  embedded?: boolean;
}

const VALID_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

interface ProductFormState {
  name: string;
  slug: string;
  sku: string;
  short_description: string;
  description: string;
  brand_name: string;
  product_type: string;
  category_id: string;
  category_slug: string;
  subcategory_id: string;
  subcategory_name: string;
  collection_id: string;
  collection_name: string;
  tags_str: string;
  gender: string;
  age_group: string;
  selected_sizes: string[];
  custom_sizes_str: string;
  selected_colors: FashionColorOption[];
  fabric: string;
  price: number;
  offer_price: string;
  cost_price: string;
  tax_info: string;
  main_image: string;
  gallery_images: string[];
  variants: FashionProductVariant[];
  stock_quantity: number;
  low_stock_threshold: number;
  track_inventory: boolean;
  allow_out_of_stock: boolean;
  availability: "in_stock" | "low_stock" | "out_of_stock";
  is_active: boolean;
  is_featured: boolean;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  sort_order: number;
  seo_title: string;
  seo_description: string;
}

const DEFAULT_FORM_STATE: ProductFormState = {
  name: "",
  slug: "",
  sku: "",
  short_description: "",
  description: "",
  brand_name: "Lakshmi R Gold Palace",
  product_type: "Apparel",
  category_id: "",
  category_slug: "men",
  subcategory_id: "",
  subcategory_name: "",
  collection_id: "",
  collection_name: "",
  tags_str: "",
  gender: "men",
  age_group: "",
  selected_sizes: [],
  custom_sizes_str: "",
  selected_colors: [],
  fabric: "Pure Silk",
  price: 1999,
  offer_price: "",
  cost_price: "",
  tax_info: "Inclusive of all taxes (GST 5%)",
  main_image: "",
  gallery_images: [],
  variants: [],
  stock_quantity: 15,
  low_stock_threshold: 3,
  track_inventory: true,
  allow_out_of_stock: true,
  availability: "in_stock",
  is_active: true,
  is_featured: false,
  is_best_seller: false,
  is_new_arrival: false,
  sort_order: 0,
  seo_title: "",
  seo_description: "",
};

function parseSizesForForm(
  sizeStr: string | undefined,
  knownSizeNames: string[]
): { standard: string[]; custom: string } {
  if (!sizeStr) return { standard: [], custom: "" };
  const parts = sizeStr
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const knownLowerMap = new Map(knownSizeNames.map((n) => [n.toLowerCase(), n]));
  const standard: string[] = [];
  const custom: string[] = [];
  for (const part of parts) {
    const matched = knownLowerMap.get(part.toLowerCase());
    if (matched) {
      if (!standard.includes(matched)) standard.push(matched);
    } else {
      custom.push(part);
    }
  }
  return { standard, custom: custom.join(", ") };
}

function parseColorsForForm(
  colorOptions: FashionColorOption[] | undefined,
  colorStr: string | undefined,
  knownColors: FashionColor[]
): FashionColorOption[] {
  if (Array.isArray(colorOptions) && colorOptions.length > 0) {
    return colorOptions;
  }
  if (!colorStr) return [];
  return colorStr
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean)
    .map((name) => {
      const preset = knownColors.find(
        (sc) => sc.name.toLowerCase() === name.toLowerCase()
      );
      return { name: preset?.name || name, hex: preset?.color_code || "#4B5563" };
    });
}

export const FashionProductManagement: React.FC<FashionProductManagementProps> = ({ embedded = false }) => {
  const { toast } = useToast();
  const [products, setProducts] = useState<FashionProduct[]>([]);
  const [categories, setCategories] = useState<FashionCategory[]>([]);
  const [subcategories, setSubcategories] = useState<FashionSubcategory[]>([]);
  const [collections, setCollections] = useState<FashionCollection[]>([]);
  const [fabrics, setFabrics] = useState<FashionFabric[]>([]);
  const [colors, setColors] = useState<FashionColor[]>([]);
  const [ageGroups, setAgeGroups] = useState<FashionAgeGroup[]>([]);
  const [sizes, setSizes] = useState<FashionSize[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingMainImage, setUploadingMainImage] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadingVariantId, setUploadingVariantId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<FashionProduct | null>(null);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [formError, setFormError] = useState("");

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<FashionProduct | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Filters & Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("all");
  const [selectedStockFilter, setSelectedStockFilter] = useState("all");

  // Form State
  const [formTab, setFormTab] = useState("basic");
  const [formData, setFormData] = useState<ProductFormState>(DEFAULT_FORM_STATE);
  const [galleryUrlInput, setGalleryUrlInput] = useState("");
  const [customColorName, setCustomColorName] = useState("");
  const [customColorHex, setCustomColorHex] = useState("#1b3b22");

  useEffect(() => {
    loadAllData();
    const unsubscribe = onFashionCmsUpdated(() => {
      loadAllData();
    });
    return unsubscribe;
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [prodsData, catsData, subsData, colsData, fabData, colData, ageData, szData] = await Promise.all([
        fashionCmsService.getProducts(),
        fashionCmsService.getCategories(),
        fashionCmsService.getSubcategories(),
        fashionCmsService.getCollections(),
        fashionCmsService.getFabrics(),
        fashionCmsService.getColors(),
        fashionCmsService.getAgeGroups(),
        fashionCmsService.getSizes(),
      ]);

      setProducts(prodsData && prodsData.length > 0 ? prodsData : (INITIAL_FASHION_PRODUCTS as any));
      setCategories(catsData || []);
      setSubcategories(subsData || []);
      setCollections(colsData || []);
      setFabrics(fabData || []);
      setColors(colData || []);
      setAgeGroups(ageData || []);
      setSizes(szData || []);
    } catch (error) {
      console.error("Error loading CMS product data:", error);
      setProducts(INITIAL_FASHION_PRODUCTS as any);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (prod?: FashionProduct) => {
    setFormTab("basic");
    setFormError("");
    setGalleryUrlInput("");
    setCustomColorName("");
    setCustomColorHex("#1b3b22");

    if (prod) {
      setEditingProduct(prod);
      setSlugManuallyEdited(true);

      const catObj =
        categories.find((c) => productBelongsToCategory(prod as any, c)) ||
        categories.find((c) => c.id === prod.category_id || c.slug === prod.gender);
      const catSubs = catObj
        ? subcategories.filter((s) => subcategoryBelongsToCategory(s, catObj))
        : subcategories;
      const subObj =
        (prod.subcategory_id && subcategories.find((s) => s.id === prod.subcategory_id)) ||
        catSubs.find((s) => productMatchesSubcategory(prod as any, s));

      const rawSizeStr =
        prod.size || (Array.isArray((prod as any).sizes) ? (prod as any).sizes.join(", ") : "");
      const parsedSizes = parseSizesForForm(
        rawSizeStr,
        sizes.map((s) => s.name)
      );
      const parsedColors = parseColorsForForm(prod.color_options, prod.color, colors);

      const rawOffer = prod.offer_price || (prod as any).discountPrice || 0;
      const effectiveOffer = rawOffer > 0 && rawOffer < (prod.price || 0) ? String(rawOffer) : "";
      const trackInv = prod.track_inventory !== undefined ? Boolean(prod.track_inventory) : true;
      const stockQty =
        prod.stock_quantity !== undefined && prod.stock_quantity !== null
          ? Number(prod.stock_quantity)
          : prod.availability === "out_of_stock"
          ? 0
          : 15;
      const lowThreshold =
        prod.low_stock_threshold !== undefined && prod.low_stock_threshold !== null
          ? Number(prod.low_stock_threshold)
          : 3;

      setFormData({
        name: prod.name || "",
        slug: prod.slug || generateCategorySlug(prod.name || ""),
        sku: prod.sku || `LRGP-FSH-${Math.floor(100 + Math.random() * 900)}`,
        short_description: prod.short_description || "",
        description: prod.description || "",
        brand_name: prod.brand_name || "Lakshmi R Gold Palace",
        product_type: prod.product_type || "Apparel",
        category_id: catObj?.id || prod.category_id || "",
        category_slug: catObj?.slug || (prod as any).category || prod.gender || "men",
        subcategory_id: subObj?.id || prod.subcategory_id || "",
        subcategory_name: subObj?.name || (prod as any).subcategory || "",
        collection_id: prod.collection_id || "",
        collection_name: prod.collection_name || "",
        tags_str: Array.isArray(prod.tags) ? prod.tags.join(", ") : "",
        gender: prod.gender || catObj?.gender || "men",
        age_group: prod.age_group || (prod as any).ageGroup || "",
        selected_sizes: parsedSizes.standard,
        custom_sizes_str: parsedSizes.custom,
        selected_colors: parsedColors,
        fabric: prod.fabric || "Pure Silk Blend",
        price: Number(prod.price) || 0,
        offer_price: effectiveOffer,
        cost_price:
          prod.cost_price !== undefined && prod.cost_price !== null ? String(prod.cost_price) : "",
        tax_info: prod.tax_info || "",
        main_image: prod.main_image || (prod as any).mainImage || "",
        gallery_images: Array.isArray(prod.gallery_images)
          ? prod.gallery_images.filter(Boolean)
          : Array.isArray((prod as any).galleryImages)
          ? (prod as any).galleryImages.filter(Boolean)
          : [],
        variants: Array.isArray(prod.variants) ? prod.variants.map((v) => ({ ...v })) : [],
        stock_quantity: stockQty,
        low_stock_threshold: lowThreshold,
        track_inventory: trackInv,
        allow_out_of_stock: prod.allow_out_of_stock !== undefined ? Boolean(prod.allow_out_of_stock) : true,
        availability: computeStockStatus(stockQty, lowThreshold, trackInv, prod.availability),
        is_active: prod.is_active !== undefined ? Boolean(prod.is_active) : true,
        is_featured: Boolean(prod.is_featured ?? (prod as any).isFeatured),
        is_best_seller: Boolean(prod.is_best_seller),
        is_new_arrival: Boolean(prod.is_new_arrival),
        sort_order: Number(prod.sort_order ?? 0),
        seo_title: prod.seo_title || "",
        seo_description: prod.seo_description || "",
      });
    } else {
      setEditingProduct(null);
      setSlugManuallyEdited(false);
      const activeCats = categories.filter((c) => c.is_active !== false);
      const defaultCat = activeCats[0] || categories[0] || { id: "cat-men", slug: "men", gender: "men" };
      const defaultGender =
        defaultCat.gender && defaultCat.gender !== "all"
          ? defaultCat.gender
          : ["men", "women", "kids", "baby"].includes(defaultCat.slug)
          ? defaultCat.slug
          : "unisex";
      const nextSku = ensureUniqueProductSku(
        `LRGP-${defaultCat.slug.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
        products
      );

      setFormData({
        ...DEFAULT_FORM_STATE,
        sku: nextSku,
        category_id: defaultCat.id,
        category_slug: defaultCat.slug,
        gender: defaultGender,
        fabric: fabrics.find((f) => f.is_active !== false)?.name || fabrics[0]?.name || "Cotton",
        price: 2499,
        offer_price: "1999",
        sort_order: products.length + 1,
        is_active: true,
        is_featured: false,
      });
    }
    setIsDialogOpen(true);
  };

  const handleNameChange = (name: string) => {
    setFormData((prev) => ({
      ...prev,
      name,
      slug: slugManuallyEdited
        ? prev.slug
        : ensureUniqueProductSlug(name, products, editingProduct?.id),
    }));
  };

  const handleCategorySelectChange = (catIdOrSlug: string) => {
    const selectedCat = categories.find((c) => c.id === catIdOrSlug || c.slug === catIdOrSlug);
    if (selectedCat) {
      setFormData((prev) => {
        const currentSub = subcategories.find((s) => s.id === prev.subcategory_id);
        const subStillValid = currentSub ? subcategoryBelongsToCategory(currentSub, selectedCat) : false;
        const allowAgeGroup = categoryUsesBabyAgeGroups(selectedCat.slug);
        return {
          ...prev,
          category_id: selectedCat.id,
          category_slug: selectedCat.slug,
          subcategory_id: subStillValid ? prev.subcategory_id : "",
          subcategory_name: subStillValid ? prev.subcategory_name : "",
          age_group: allowAgeGroup ? prev.age_group : "",
          gender:
            selectedCat.gender && selectedCat.gender !== "all"
              ? selectedCat.gender
              : ["men", "women", "kids", "baby"].includes(selectedCat.slug)
              ? selectedCat.slug
              : "unisex",
        };
      });
    }
  };

  const selectedParentCategory = categories.find(
    (c) => c.id === formData.category_id || c.slug === formData.category_slug
  );
  const filteredFormSubcategories = selectedParentCategory
    ? subcategories
        .filter(
          (sub) =>
            (sub.is_active !== false || sub.id === formData.subcategory_id) &&
            subcategoryBelongsToCategory(sub, selectedParentCategory)
        )
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    : [];

  // Category-aware dynamic attributes (strictly showing only relevant active attributes)
  const showBabyAgeGroup = categoryUsesBabyAgeGroups(selectedParentCategory?.slug);
  const dynamicActiveAgeGroups = ageGroups
    .filter((ag) => ag.is_active !== false || ag.slug === formData.age_group || ag.name === formData.age_group)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  const dynamicRelevantSizes = sizes
    .filter(
      (sz) =>
        (sz.is_active !== false || formData.selected_sizes.includes(sz.name)) &&
        sizeBelongsToCategory(sz, selectedParentCategory?.slug)
    )
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  const dynamicActiveColors = colors
    .filter(
      (c) =>
        c.is_active !== false ||
        formData.selected_colors.some((sc) => sc.name.toLowerCase() === c.name.toLowerCase())
    )
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  const dynamicActiveFabrics = fabrics
    .filter((f) => f.is_active !== false || f.name.toLowerCase() === formData.fabric.toLowerCase())
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));

  // Computed live pricing & stock status
  const salePriceNum = formData.offer_price.trim() ? Number(formData.offer_price) : 0;
  const costPriceNum = formData.cost_price.trim() ? Number(formData.cost_price) : null;
  const liveDiscountPercent = calculateDiscountPercentage(formData.price, salePriceNum);
  const liveSavings =
    salePriceNum > 0 && salePriceNum < formData.price ? formData.price - salePriceNum : 0;
  const effectiveSellingPrice = salePriceNum > 0 && salePriceNum < formData.price ? salePriceNum : formData.price;
  const liveStockStatus = computeStockStatus(
    formData.stock_quantity,
    formData.low_stock_threshold,
    formData.track_inventory,
    formData.availability
  );
  const totalVariantStock = formData.variants.reduce(
    (sum, v) => sum + (Number(v.stock_quantity) || 0),
    0
  );

  const validateImageFile = (file: File): string | null => {
    if (!VALID_IMAGE_TYPES.includes(file.type)) {
      return `Unsupported file type for "${file.name}". Please upload JPG, PNG, WEBP, or GIF.`;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return `"${file.name}" exceeds the 5 MB limit.`;
    }
    return null;
  };

  // Main Product Image Upload
  const handleMainImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const errMsg = validateImageFile(file);
    if (errMsg) {
      toast({ variant: "destructive", title: "Invalid Image", description: errMsg });
      e.target.value = "";
      return;
    }

    setUploadingMainImage(true);
    try {
      const publicUrl = await uploadToB2(file, "fashion-products");
      setFormData((prev) => ({ ...prev, main_image: publicUrl }));
      toast({ title: "Main Image Uploaded", description: "Main product image ready to save." });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Upload Failed",
        description: err?.message || "Could not upload image.",
      });
    } finally {
      setUploadingMainImage(false);
      e.target.value = "";
    }
  };

  // Multi-Image Gallery Upload
  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    for (const file of files) {
      const errMsg = validateImageFile(file);
      if (errMsg) {
        toast({ variant: "destructive", title: "Invalid Image", description: errMsg });
        e.target.value = "";
        return;
      }
    }

    setUploadingGallery(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const url = await uploadToB2(file, "fashion-products");
        uploadedUrls.push(url);
      }
      setFormData((prev) => ({
        ...prev,
        main_image: prev.main_image || uploadedUrls[0] || "",
        gallery_images: [...prev.gallery_images, ...uploadedUrls],
      }));
      toast({
        title: "Gallery Updated",
        description: `Uploaded ${uploadedUrls.length} image(s) to product gallery.`,
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Gallery Upload Failed",
        description: err?.message || "Could not upload gallery images.",
      });
    } finally {
      setUploadingGallery(false);
      e.target.value = "";
    }
  };

  const handleReplaceGalleryImage = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const errMsg = validateImageFile(file);
    if (errMsg) {
      toast({ variant: "destructive", title: "Invalid Image", description: errMsg });
      e.target.value = "";
      return;
    }
    setUploadingGallery(true);
    try {
      const url = await uploadToB2(file, "fashion-products");
      setFormData((prev) => {
        const next = [...prev.gallery_images];
        next[index] = url;
        return { ...prev, gallery_images: next };
      });
      toast({ title: "Image Replaced", description: `Updated gallery image #${index + 1}.` });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Replace Failed",
        description: err?.message || "Could not replace image.",
      });
    } finally {
      setUploadingGallery(false);
      e.target.value = "";
    }
  };

  const moveGalleryImage = (index: number, direction: -1 | 1) => {
    setFormData((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.gallery_images.length) return prev;
      const next = [...prev.gallery_images];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, gallery_images: next };
    });
  };

  const removeGalleryImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      gallery_images: prev.gallery_images.filter((_, i) => i !== index),
    }));
  };

  const setGalleryImageAsMain = (index: number) => {
    setFormData((prev) => {
      const chosen = prev.gallery_images[index];
      if (!chosen) return prev;
      const nextGallery = [...prev.gallery_images];
      if (prev.main_image) {
        nextGallery[index] = prev.main_image;
      } else {
        nextGallery.splice(index, 1);
      }
      return {
        ...prev,
        main_image: chosen,
        gallery_images: nextGallery,
      };
    });
    toast({ title: "Main Image Updated" });
  };

  const handleAddGalleryUrl = () => {
    const trimmed = galleryUrlInput.trim();
    if (!trimmed) return;
    setFormData((prev) => ({
      ...prev,
      gallery_images: [...prev.gallery_images, trimmed],
    }));
    setGalleryUrlInput("");
  };

  // Size & Color toggles
  const toggleSizeOption = (sz: string) => {
    setFormData((prev) => {
      const exists = prev.selected_sizes.includes(sz);
      return {
        ...prev,
        selected_sizes: exists
          ? prev.selected_sizes.filter((s) => s !== sz)
          : [...prev.selected_sizes, sz],
      };
    });
  };

  const toggleColorOption = (colorOpt: FashionColorOption) => {
    setFormData((prev) => {
      const exists = prev.selected_colors.some(
        (c) => c.name.toLowerCase() === colorOpt.name.toLowerCase()
      );
      return {
        ...prev,
        selected_colors: exists
          ? prev.selected_colors.filter((c) => c.name.toLowerCase() !== colorOpt.name.toLowerCase())
          : [...prev.selected_colors, colorOpt],
      };
    });
  };

  const handleAddCustomColor = () => {
    const trimmed = customColorName.trim();
    if (!trimmed) return;
    setFormData((prev) => {
      if (prev.selected_colors.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
        return prev;
      }
      return {
        ...prev,
        selected_colors: [...prev.selected_colors, { name: trimmed, hex: customColorHex }],
      };
    });
    setCustomColorName("");
  };

  // Variant Builder
  const getAllSelectedSizes = (): string[] => {
    const customList = formData.custom_sizes_str
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return Array.from(new Set([...formData.selected_sizes, ...customList]));
  };

  const handleGenerateVariants = () => {
    const chosenSizes = getAllSelectedSizes();
    const chosenColors = formData.selected_colors;

    if (chosenSizes.length === 0 && chosenColors.length === 0) {
      toast({
        variant: "destructive",
        title: "Select Size or Colour First",
        description: "Pick at least one size or colour option above to generate variants.",
      });
      return;
    }

    const baseSku = (formData.sku || "LRGP-VAR").trim().toUpperCase();
    const sizeList = chosenSizes.length > 0 ? chosenSizes : [""];
    const colorList: Array<FashionColorOption | null> =
      chosenColors.length > 0 ? chosenColors : [null];

    setFormData((prev) => {
      const nextVariants = [...prev.variants];
      let added = 0;

      for (const sz of sizeList) {
        for (const col of colorList) {
          const colName = col?.name || "";
          const exists = nextVariants.some(
            (v) =>
              (v.size || "").toLowerCase() === sz.toLowerCase() &&
              (v.color || "").toLowerCase() === colName.toLowerCase()
          );
          if (!exists) {
            const skuParts = [baseSku];
            if (sz) skuParts.push(sz.replace(/[^a-z0-9]/gi, "").toUpperCase());
            if (colName) skuParts.push(colName.replace(/[^a-z0-9]/gi, "").slice(0, 3).toUpperCase());
            nextVariants.push({
              id: `var-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              sku: skuParts.join("-"),
              size: sz,
              color: colName,
              color_hex: col?.hex || "",
              price: null,
              stock_quantity: 5,
              image_url: "",
            });
            added += 1;
          }
        }
      }

      if (added > 0) {
        toast({
          title: "Variants Generated",
          description: `Added ${added} new variant combination(s).`,
        });
      } else {
        toast({
          title: "Already Up to Date",
          description: "All selected size/colour combinations already exist in the variants table.",
        });
      }

      const nextTotal = nextVariants.reduce((sum, v) => sum + (Number(v.stock_quantity) || 0), 0);
      return {
        ...prev,
        variants: nextVariants,
        stock_quantity: nextVariants.length > 0 ? nextTotal : prev.stock_quantity,
      };
    });
  };

  const handleAddEmptyVariant = () => {
    const baseSku = (formData.sku || "LRGP-VAR").trim().toUpperCase();
    setFormData((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          id: `var-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sku: `${baseSku}-V${prev.variants.length + 1}`,
          size: "",
          color: "",
          color_hex: "#1b3b22",
          price: null,
          stock_quantity: 5,
          image_url: "",
        },
      ],
    }));
  };

  const updateVariantField = (
    variantId: string,
    field: keyof FashionProductVariant,
    value: any
  ) => {
    setFormData((prev) => {
      const nextVariants = prev.variants.map((v) =>
        v.id === variantId ? { ...v, [field]: value } : v
      );
      return { ...prev, variants: nextVariants };
    });
  };

  const removeVariant = (variantId: string) => {
    setFormData((prev) => ({
      ...prev,
      variants: prev.variants.filter((v) => v.id !== variantId),
    }));
  };

  const handleVariantImageUpload = async (
    variantId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const errMsg = validateImageFile(file);
    if (errMsg) {
      toast({ variant: "destructive", title: "Invalid Image", description: errMsg });
      e.target.value = "";
      return;
    }
    setUploadingVariantId(variantId);
    try {
      const url = await uploadToB2(file, "fashion-products");
      updateVariantField(variantId, "image_url", url);
      toast({ title: "Variant Image Uploaded" });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Variant Upload Failed",
        description: err?.message || "Could not upload variant image.",
      });
    } finally {
      setUploadingVariantId(null);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const trimmedName = formData.name.trim();
    if (!trimmedName) {
      setFormError("Product name is required.");
      setFormTab("basic");
      return;
    }

    const trimmedSku = formData.sku.trim();
    if (!trimmedSku) {
      setFormError("Product SKU is required.");
      setFormTab("basic");
      return;
    }

    const selectedCatObj = categories.find(
      (c) => c.id === formData.category_id || c.slug === formData.category_slug
    );
    if (!selectedCatObj) {
      setFormError("Please select a main fashion category.");
      setFormTab("basic");
      return;
    }

    const selectedSubObj = formData.subcategory_id
      ? subcategories.find((s) => s.id === formData.subcategory_id)
      : undefined;

    if (
      formData.subcategory_id &&
      (!selectedSubObj || !subcategoryBelongsToCategory(selectedSubObj, selectedCatObj))
    ) {
      setFormError(`The selected subcategory does not belong to ${selectedCatObj.name}.`);
      setFormTab("basic");
      return;
    }

    const regularPrice = Number(formData.price);
    if (!Number.isFinite(regularPrice) || regularPrice <= 0) {
      setFormError("Regular price must be greater than ₹0.");
      setFormTab("pricing");
      return;
    }

    const parsedSalePrice = formData.offer_price.trim() ? Number(formData.offer_price) : 0;
    if (parsedSalePrice < 0 || (parsedSalePrice > 0 && parsedSalePrice > regularPrice)) {
      setFormError("Sale price must be between ₹0 and the Regular Price.");
      setFormTab("pricing");
      return;
    }

    const cleanSlug = generateCategorySlug(formData.slug || trimmedName);
    if (!cleanSlug) {
      setFormError("Please enter a valid URL slug.");
      setFormTab("basic");
      return;
    }

    // Client-side unique SKU & Slug validation
    const dupSlug = products.find(
      (p) => p.id !== editingProduct?.id && String(p.slug || "").toLowerCase() === cleanSlug.toLowerCase()
    );
    if (dupSlug) {
      setFormError(`Slug "${cleanSlug}" is already in use by "${dupSlug.name}".`);
      setFormTab("basic");
      return;
    }

    const dupSku = products.find(
      (p) =>
        p.id !== editingProduct?.id &&
        String(p.sku || "").trim().toLowerCase() === trimmedSku.toLowerCase()
    );
    if (dupSku) {
      setFormError(`SKU "${trimmedSku}" is already assigned to "${dupSku.name}".`);
      setFormTab("basic");
      return;
    }

    const combinedSizes = getAllSelectedSizes();
    const combinedColors = formData.selected_colors.map((c) => c.name);
    const matchedSizeIds = combinedSizes
      .map((szName) => sizes.find((s) => s.name.toLowerCase() === szName.toLowerCase())?.id)
      .filter((id): id is string => Boolean(id));
    const matchedColorIds = combinedColors
      .map((colName) => colors.find((c) => c.name.toLowerCase() === colName.toLowerCase())?.id)
      .filter((id): id is string => Boolean(id));
    const matchedFabricId =
      fabrics.find((f) => f.name.toLowerCase() === formData.fabric.trim().toLowerCase())?.id || "";
    const effectiveAgeGroup = showBabyAgeGroup ? formData.age_group : "";
    const matchedAgeGroupId = effectiveAgeGroup
      ? ageGroups.find(
          (ag) =>
            ag.slug.toLowerCase() === effectiveAgeGroup.toLowerCase() ||
            ag.name.toLowerCase() === effectiveAgeGroup.toLowerCase()
        )?.id || ""
      : "";
    const parsedTags = formData.tags_str
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const collectionObj = collections.find((c) => c.id === formData.collection_id);

    const payload: Partial<FashionProduct> & { category?: string; subcategory?: string } = {
      name: trimmedName,
      slug: cleanSlug,
      sku: trimmedSku,
      short_description: formData.short_description.trim(),
      description: formData.description.trim(),
      brand_name: formData.brand_name.trim() || "Lakshmi R Gold Palace",
      product_type: formData.product_type.trim() || "Apparel",
      category_id: selectedCatObj.id,
      subcategory_id: selectedSubObj ? selectedSubObj.id : (null as any),
      category: selectedCatObj.slug,
      subcategory: selectedSubObj?.name || "General",
      collection_id: collectionObj?.id || formData.collection_id || "",
      collection_name: collectionObj?.name || formData.collection_name || "",
      tags: parsedTags,
      gender: formData.gender,
      age_group: effectiveAgeGroup,
      age_group_id: matchedAgeGroupId,
      size: combinedSizes.join(", "),
      size_ids: matchedSizeIds,
      color: combinedColors.join(", "),
      color_ids: matchedColorIds,
      color_options: formData.selected_colors,
      fabric: formData.fabric,
      fabric_id: matchedFabricId,
      price: regularPrice,
      offer_price: parsedSalePrice > 0 && parsedSalePrice < regularPrice ? parsedSalePrice : 0,
      discount:
        parsedSalePrice > 0 && parsedSalePrice < regularPrice ? regularPrice - parsedSalePrice : 0,
      discount_percentage: calculateDiscountPercentage(regularPrice, parsedSalePrice),
      cost_price: formData.cost_price.trim() ? Number(formData.cost_price) : null,
      tax_info: formData.tax_info.trim(),
      main_image: formData.main_image.trim(),
      gallery_images: formData.gallery_images,
      variants: formData.variants,
      stock_quantity: Math.max(0, Number(formData.stock_quantity) || 0),
      low_stock_threshold: Math.max(0, Number(formData.low_stock_threshold) || 0),
      track_inventory: formData.track_inventory,
      allow_out_of_stock: formData.allow_out_of_stock,
      availability: liveStockStatus,
      is_active: formData.is_active,
      is_featured: formData.is_featured,
      is_best_seller: formData.is_best_seller,
      is_new_arrival: formData.is_new_arrival,
      sort_order: Number(formData.sort_order) || 0,
      seo_title: formData.seo_title.trim(),
      seo_description: formData.seo_description.trim(),
    };

    setSaving(true);
    try {
      if (editingProduct) {
        payload.id = editingProduct.id;
      }
      await fashionCmsService.saveProduct(payload);
      toast({
        title: editingProduct ? "Product Updated" : "Product Created",
        description: `Successfully saved "${trimmedName}" (${trimmedSku}).`,
      });
      setIsDialogOpen(false);
      await loadAllData();
    } catch (err: any) {
      const msg = err?.message || "Could not save product.";
      setFormError(msg);
      toast({ variant: "destructive", title: "Save Failed", description: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await fashionCmsService.deleteProduct(deleteTarget.id);
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast({
        title: "Product Deleted",
        description: `"${deleteTarget.name}" has been permanently removed.`,
      });
      setDeleteTarget(null);
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Delete Error",
        description: err?.message || "Failed to delete product.",
      });
    } finally {
      setDeleting(false);
    }
  };

  // Filter products for display
  const filteredProducts = products.filter((p) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      (p.sku && p.sku.toLowerCase().includes(q)) ||
      (p.brand_name && p.brand_name.toLowerCase().includes(q)) ||
      (p.fabric && p.fabric.toLowerCase().includes(q)) ||
      (Array.isArray(p.tags) && p.tags.some((t) => t.toLowerCase().includes(q)));

    const filterCatObj = categories.find(
      (c) => c.id === selectedCategoryFilter || c.slug === selectedCategoryFilter
    );
    const matchesCategory =
      selectedCategoryFilter === "all" ||
      (filterCatObj
        ? productBelongsToCategory(p as any, filterCatObj)
        : p.gender === selectedCategoryFilter || p.category_id === selectedCategoryFilter);

    const status = computeStockStatus(
      p.stock_quantity ?? 10,
      p.low_stock_threshold ?? 3,
      p.track_inventory ?? true,
      p.availability
    );

    const matchesStock =
      selectedStockFilter === "all" ||
      (selectedStockFilter === "inactive" ? p.is_active === false : status === selectedStockFilter);

    return matchesSearch && matchesCategory && matchesStock;
  });

  const content = (
    <div className="space-y-6">
      {/* Top Header Card (Exact Approved Design) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#1b3b22] text-white p-6 rounded-2xl shadow-md border border-amber-400/30">
        <div>
          <div className="flex items-center space-x-2 text-amber-300 mb-1">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-widest font-display">
              Dynamic Fashion CMS
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-bold">
            Fashion &amp; Apparel Products
          </h1>
          <p className="text-xs md:text-sm text-stone-200 mt-1 font-body">
            Manage men, women, kids, baby, sarees &amp; accessories product catalog with full dynamic attributes.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button
            onClick={loadAllData}
            variant="outline"
            size="sm"
            className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </Button>

          <Button
            onClick={() => handleOpenDialog()}
            className="bg-amber-400 hover:bg-amber-500 text-[#1b3b22] font-bold text-xs sm:text-sm shadow-md"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Add New Product
          </Button>
        </div>
      </div>

      {/* Filter & Search Toolbar (Exact Approved Design) */}
      <Card className="border-amber-200/60 shadow-sm">
        <CardContent className="p-4 flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search name, SKU, brand, tag, fabric..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 text-xs"
            />
          </div>

          {/* Filter Controls */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
            <div className="flex items-center space-x-1.5">
              <Filter className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground font-medium">Department:</span>
            </div>
            <Select value={selectedCategoryFilter} onValueChange={setSelectedCategoryFilter}>
              <SelectTrigger className="w-36 text-xs h-9">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedStockFilter} onValueChange={setSelectedStockFilter}>
              <SelectTrigger className="w-36 text-xs h-9">
                <SelectValue placeholder="Stock Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stock</SelectItem>
                <SelectItem value="in_stock">In Stock</SelectItem>
                <SelectItem value="low_stock">Low Stock</SelectItem>
                <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Product Catalog Table (Exact 7-Column Layout) */}
      <Card className="border-amber-200/60 shadow-sm">
        <CardHeader className="pb-3 flex flex-row items-center justify-between border-b">
          <div>
            <CardTitle className="text-lg font-display text-[#1b3b22]">
              Product Inventory ({filteredProducts.length} Items)
            </CardTitle>
            <CardDescription className="text-xs">
              Showing catalog entries from database. Click edit to manage variants, inventory, pricing, or SEO.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader className="bg-amber-50/50">
              <TableRow>
                <TableHead className="w-16">Preview</TableHead>
                <TableHead>Product Name &amp; SKU</TableHead>
                <TableHead>Department &amp; Subcategory</TableHead>
                <TableHead>Pricing &amp; Discount</TableHead>
                <TableHead>Attributes (Sizes &amp; Fabric)</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground text-sm">
                    <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-primary" />
                    Loading fashion products...
                  </TableCell>
                </TableRow>
              ) : filteredProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground text-sm">
                    No matching products found. Click <strong>Add New Product</strong> to add one.
                  </TableCell>
                </TableRow>
              ) : (
                filteredProducts.map((p) => {
                  const mainImg =
                    p.main_image ||
                    (p as any).mainImage ||
                    "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=800";
                  const offerVal = p.offer_price || (p as any).discountPrice || 0;
                  const hasDiscount = offerVal > 0 && offerVal < p.price;
                  const discountPct = calculateDiscountPercentage(p.price, offerVal);
                  const stockStatus = computeStockStatus(
                    p.stock_quantity ?? 10,
                    p.low_stock_threshold ?? 3,
                    p.track_inventory ?? true,
                    p.availability
                  );
                  const variantCount = Array.isArray(p.variants) ? p.variants.length : 0;

                  return (
                    <TableRow key={p.id} className="hover:bg-amber-50/20 transition-colors">
                      {/* Image Thumbnail */}
                      <TableCell>
                        <div className="h-12 w-12 rounded-lg border border-amber-200 overflow-hidden bg-white shadow-sm flex items-center justify-center">
                          <img src={mainImg} alt={p.name} className="h-full w-full object-cover" />
                        </div>
                      </TableCell>

                      {/* Name & SKU */}
                      <TableCell>
                        <div className="flex flex-col space-y-0.5">
                          <span className="font-bold text-sm text-[#1b3b22] line-clamp-1">{p.name}</span>
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="text-[11px] font-mono bg-stone-100 px-1.5 py-0.5 rounded text-stone-600 border">
                              {p.sku || "LRGP-FSH"}
                            </span>
                            {p.is_featured && (
                              <Badge className="bg-amber-500 text-white text-[9px] px-1.5 py-0 h-4">
                                Featured
                              </Badge>
                            )}
                            {p.is_best_seller && (
                              <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4 border-primary/40 text-primary">
                                Best Seller
                              </Badge>
                            )}
                            {p.is_new_arrival && (
                              <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4 border-emerald-400 text-emerald-700">
                                New
                              </Badge>
                            )}
                            {p.is_active === false && (
                              <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4 border-stone-400 text-stone-500">
                                Inactive
                              </Badge>
                            )}
                          </div>
                        </div>
                      </TableCell>

                      {/* Department & Subcategory */}
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-bold text-xs uppercase text-primary tracking-wide">
                            {categories.find((c) => productBelongsToCategory(p as any, c))?.name ||
                              (p as any).category ||
                              p.gender ||
                              "General"}
                          </span>
                          <span className="text-[11px] text-stone-500 font-medium">
                            {p.subcategory_id
                              ? subcategories.find((s) => s.id === p.subcategory_id)?.name ||
                                (p as any).subcategory ||
                                "General"
                              : (p as any).subcategory || "General"}
                          </span>
                        </div>
                      </TableCell>

                      {/* Pricing */}
                      <TableCell>
                        <div className="flex flex-col">
                          <div className="flex items-center space-x-1.5">
                            <span className="font-bold text-sm text-[#1b3b22]">
                              ₹{(hasDiscount ? offerVal : p.price).toLocaleString()}
                            </span>
                            {hasDiscount && (
                              <span className="text-xs text-stone-400 line-through">
                                ₹{p.price.toLocaleString()}
                              </span>
                            )}
                          </div>
                          {discountPct > 0 && (
                            <span className="text-[10px] font-bold text-emerald-600">
                              Save {discountPct}% OFF
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* Attributes */}
                      <TableCell>
                        <div className="flex flex-col space-y-1 max-w-xs">
                          <div className="flex items-center space-x-1 text-xs text-stone-700">
                            <span className="font-semibold text-[11px]">Fabric:</span>
                            <span className="truncate">{p.fabric || "Cotton"}</span>
                          </div>
                          <div className="flex items-center space-x-1 text-xs text-stone-500">
                            <span className="font-semibold text-[11px]">Sizes:</span>
                            <span className="truncate">
                              {p.size ||
                                (Array.isArray((p as any).sizes)
                                  ? (p as any).sizes.join(", ")
                                  : "Standard")}
                            </span>
                          </div>
                          {variantCount > 0 && (
                            <span className="text-[10px] font-semibold text-primary">
                              {variantCount} variant{variantCount === 1 ? "" : "s"}
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* Stock Status */}
                      <TableCell>
                        <div className="flex flex-col items-start gap-1">
                          <Badge
                            variant="outline"
                            className={
                              stockStatus === "in_stock"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-300 font-semibold"
                                : stockStatus === "low_stock"
                                ? "bg-amber-50 text-amber-800 border-amber-300 font-semibold"
                                : "bg-red-50 text-red-700 border-red-300 font-semibold"
                            }
                          >
                            {stockStatus === "in_stock"
                              ? "In Stock"
                              : stockStatus === "low_stock"
                              ? "Low Stock"
                              : "Out of Stock"}
                          </Badge>
                          {p.track_inventory !== false && typeof p.stock_quantity === "number" && (
                            <span className="text-[10px] text-stone-500">
                              Qty: {p.stock_quantity}
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenDialog(p)}
                            className="h-8 w-8 p-0 text-stone-600 hover:text-primary hover:bg-amber-100/50"
                            title="Edit Product"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteTarget(p)}
                            className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                            title="Delete Product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Product Create / Edit Modal (Exact Olive-Green Luxury Tabbed Design) */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto p-0 rounded-2xl border-amber-300/60 shadow-2xl">
          {/* Modal Header */}
          <div className="px-6 py-4 bg-gradient-to-r from-[#1b3b22] via-[#2a5231] to-[#1b3b22] text-white flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Package className="h-5 w-5 text-amber-300" />
              <div>
                <DialogTitle className="text-lg font-display font-bold text-amber-100">
                  {editingProduct ? `Edit: ${editingProduct.name}` : "Add New Fashion Product"}
                </DialogTitle>
                <DialogDescription className="text-[11px] text-stone-200/80">
                  Configure product details, categories, pricing, variants, media gallery, inventory &amp; SEO.
                </DialogDescription>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {formError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <Tabs value={formTab} onValueChange={setFormTab} className="w-full">
              <TabsList className="grid grid-cols-2 sm:grid-cols-5 bg-amber-50 p-1 border border-amber-200 rounded-xl mb-5 h-auto gap-1">
                <TabsTrigger
                  value="basic"
                  className="text-xs font-semibold py-2 data-[state=active]:bg-[#1b3b22] data-[state=active]:text-amber-300"
                >
                  1. Basic &amp; Category
                </TabsTrigger>
                <TabsTrigger
                  value="pricing"
                  className="text-xs font-semibold py-2 data-[state=active]:bg-[#1b3b22] data-[state=active]:text-amber-300"
                >
                  2. Price &amp; Stock
                </TabsTrigger>
                <TabsTrigger
                  value="variants"
                  className="text-xs font-semibold py-2 data-[state=active]:bg-[#1b3b22] data-[state=active]:text-amber-300"
                >
                  3. Variants ({formData.variants.length})
                </TabsTrigger>
                <TabsTrigger
                  value="media"
                  className="text-xs font-semibold py-2 data-[state=active]:bg-[#1b3b22] data-[state=active]:text-amber-300"
                >
                  4. Images &amp; Gallery
                </TabsTrigger>
                <TabsTrigger
                  value="settings"
                  className="text-xs font-semibold py-2 data-[state=active]:bg-[#1b3b22] data-[state=active]:text-amber-300"
                >
                  5. Settings &amp; SEO
                </TabsTrigger>
              </TabsList>

              {/* ==================== TAB 1: BASIC INFO & CATEGORY ==================== */}
              <TabsContent value="basic" className="space-y-4 pt-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="fp-name" className="text-xs font-bold text-stone-700">
                      Product Name *
                    </Label>
                    <Input
                      id="fp-name"
                      required
                      value={formData.name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="e.g. Royal Silk Kurta Set with Dupatta"
                      className="text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="fp-slug" className="text-xs font-bold text-stone-700">
                      Product Slug (auto-generated, editable) *
                    </Label>
                    <Input
                      id="fp-slug"
                      value={formData.slug}
                      onChange={(e) => {
                        setSlugManuallyEdited(true);
                        setFormData({ ...formData, slug: e.target.value });
                      }}
                      placeholder="e.g. royal-silk-kurta-set"
                      className="text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="fp-sku" className="text-xs font-bold text-stone-700">
                      Product SKU (Unique) *
                    </Label>
                    <Input
                      id="fp-sku"
                      required
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                      placeholder="e.g. LRGP-MEN-101"
                      className="text-xs font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="fp-brand" className="text-xs font-bold text-stone-700">
                      Brand Name
                    </Label>
                    <Input
                      id="fp-brand"
                      value={formData.brand_name}
                      onChange={(e) => setFormData({ ...formData, brand_name: e.target.value })}
                      placeholder="Lakshmi R Gold Palace"
                      className="text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="fp-type" className="text-xs font-bold text-stone-700">
                      Product Type
                    </Label>
                    <Input
                      id="fp-type"
                      list="fashion-product-types"
                      value={formData.product_type}
                      onChange={(e) => setFormData({ ...formData, product_type: e.target.value })}
                      placeholder="e.g. Ethnic Wear, Shirt, Saree"
                      className="text-xs"
                    />
                    <datalist id="fashion-product-types">
                      <option value="Apparel" />
                      <option value="Ethnic Wear" />
                      <option value="Casual Wear" />
                      <option value="Formal Wear" />
                      <option value="Saree" />
                      <option value="Kids Wear" />
                      <option value="Baby Wear" />
                      <option value="Accessories" />
                      <option value="Gift Set" />
                    </datalist>
                  </div>
                </div>

                {/* Category & Collection Information */}
                <div className="p-4 rounded-xl bg-amber-50/40 border border-amber-200/70 space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1b3b22] flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-amber-600" />
                    Category &amp; Collection Mapping
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-stone-700">
                        Main Category *
                      </Label>
                      <Select
                        value={formData.category_id || formData.category_slug}
                        onValueChange={handleCategorySelectChange}
                      >
                        <SelectTrigger className="text-xs bg-white">
                          <SelectValue placeholder="Select Main Category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.name}
                              {cat.is_active === false ? " (Inactive)" : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-stone-700">Subcategory</Label>
                      <Select
                        value={formData.subcategory_id || "none"}
                        disabled={!selectedParentCategory}
                        onValueChange={(val) => {
                          const subObj = filteredFormSubcategories.find((s) => s.id === val);
                          setFormData((prev) => ({
                            ...prev,
                            subcategory_id: val === "none" ? "" : val,
                            subcategory_name: subObj?.name || "",
                          }));
                        }}
                      >
                        <SelectTrigger className="text-xs bg-white">
                          <SelectValue
                            placeholder={
                              selectedParentCategory
                                ? "Select Subcategory"
                                : "Select main category first"
                            }
                          />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">General / Unspecified</SelectItem>
                          {filteredFormSubcategories.map((sub) => (
                            <SelectItem key={sub.id} value={sub.id}>
                              {sub.name}
                              {sub.is_active === false ? " (Inactive)" : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-stone-700">Product Collection</Label>
                      <Select
                        value={formData.collection_id || "none"}
                        onValueChange={(val) => {
                          const colObj = collections.find((c) => c.id === val);
                          setFormData((prev) => ({
                            ...prev,
                            collection_id: val === "none" ? "" : val,
                            collection_name: colObj?.name || "",
                          }));
                        }}
                      >
                        <SelectTrigger className="text-xs bg-white">
                          <SelectValue placeholder="Optional Collection" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">None</SelectItem>
                          {collections.map((col) => (
                            <SelectItem key={col.id} value={col.id}>
                              {col.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-stone-700">Target Gender</Label>
                      <Select
                        value={formData.gender}
                        onValueChange={(v) => setFormData({ ...formData, gender: v })}
                      >
                        <SelectTrigger className="text-xs bg-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="men">Men</SelectItem>
                          <SelectItem value="women">Women</SelectItem>
                          <SelectItem value="kids">Kids</SelectItem>
                          <SelectItem value="baby">Baby</SelectItem>
                          <SelectItem value="unisex">Unisex</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {showBabyAgeGroup && (
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-stone-700">
                          Baby Age Group
                        </Label>
                        <Select
                          value={formData.age_group || "none"}
                          onValueChange={(v) =>
                            setFormData({ ...formData, age_group: v === "none" ? "" : v })
                          }
                        >
                          <SelectTrigger className="text-xs bg-white">
                            <SelectValue placeholder="Select Baby Age Group" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">Unspecified</SelectItem>
                            {dynamicActiveAgeGroups.map((ag) => (
                              <SelectItem key={ag.id} value={ag.slug || ag.name}>
                                {ag.name}
                                {ag.is_active === false ? " (Inactive)" : ""}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <Label htmlFor="fp-tags" className="text-xs font-bold text-stone-700">
                        Product Tags (comma separated)
                      </Label>
                      <Input
                        id="fp-tags"
                        value={formData.tags_str}
                        onChange={(e) => setFormData({ ...formData, tags_str: e.target.value })}
                        placeholder="e.g. Festive, Handloom, Summer"
                        className="text-xs bg-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Descriptions */}
                <div className="space-y-1.5">
                  <Label htmlFor="fp-short-desc" className="text-xs font-bold text-stone-700">
                    Short Description
                  </Label>
                  <Input
                    id="fp-short-desc"
                    value={formData.short_description}
                    onChange={(e) =>
                      setFormData({ ...formData, short_description: e.target.value })
                    }
                    placeholder="Concise one-line product summary shown on cards and highlights..."
                    className="text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="fp-desc" className="text-xs font-bold text-stone-700">
                    Full Product Description
                  </Label>
                  <Textarea
                    id="fp-desc"
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Detailed product information, fabric weave, fit guide, and care instructions..."
                    className="text-xs"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <Button
                    type="button"
                    onClick={() => setFormTab("pricing")}
                    className="bg-[#1b3b22] text-amber-300 text-xs font-bold"
                  >
                    Next: Price &amp; Inventory →
                  </Button>
                </div>
              </TabsContent>

              {/* ==================== TAB 2: PRICING & INVENTORY ==================== */}
              <TabsContent value="pricing" className="space-y-5 pt-1">
                {/* Pricing Information */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1b3b22]">
                    Pricing Information
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="fp-regular-price" className="text-xs font-bold text-stone-700">
                        Regular Price (₹) *
                      </Label>
                      <Input
                        id="fp-regular-price"
                        type="number"
                        min={1}
                        required
                        value={formData.price}
                        onChange={(e) =>
                          setFormData({ ...formData, price: Number(e.target.value) })
                        }
                        className="text-xs"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="fp-sale-price" className="text-xs font-bold text-stone-700">
                        Sale Price (₹)
                      </Label>
                      <Input
                        id="fp-sale-price"
                        type="number"
                        min={0}
                        value={formData.offer_price}
                        onChange={(e) =>
                          setFormData({ ...formData, offer_price: e.target.value })
                        }
                        placeholder="Leave blank if no discount"
                        className="text-xs"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-stone-700">
                        Discount Percentage (Auto)
                      </Label>
                      <div className="h-9 px-3 rounded-md border bg-stone-50 flex items-center justify-between text-xs font-bold">
                        <span className={liveDiscountPercent > 0 ? "text-emerald-700" : "text-stone-400"}>
                          {liveDiscountPercent}% OFF
                        </span>
                        {liveSavings > 0 && (
                          <span className="text-[11px] font-medium text-emerald-600">
                            Save ₹{liveSavings.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="fp-cost-price" className="text-xs font-bold text-stone-700">
                          Cost Price (₹)
                        </Label>
                        <Badge variant="outline" className="text-[10px] border-stone-300 text-stone-600">
                          Admin Only
                        </Badge>
                      </div>
                      <Input
                        id="fp-cost-price"
                        type="number"
                        min={0}
                        value={formData.cost_price}
                        onChange={(e) =>
                          setFormData({ ...formData, cost_price: e.target.value })
                        }
                        placeholder="Internal purchase/making cost (never shown to customers)"
                        className="text-xs"
                      />
                      {costPriceNum !== null && costPriceNum > 0 && effectiveSellingPrice > 0 && (
                        <p className="text-[11px] text-stone-500">
                          Est. Margin:{" "}
                          <strong className="text-[#1b3b22]">
                            ₹{(effectiveSellingPrice - costPriceNum).toLocaleString()} (
                            {Math.round(((effectiveSellingPrice - costPriceNum) / effectiveSellingPrice) * 100)}%)
                          </strong>
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="fp-tax" className="text-xs font-bold text-stone-700">
                        Tax Information
                      </Label>
                      <Input
                        id="fp-tax"
                        value={formData.tax_info}
                        onChange={(e) => setFormData({ ...formData, tax_info: e.target.value })}
                        placeholder="e.g. Inclusive of all taxes (GST 5%)"
                        className="text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Inventory Management */}
                <div className="p-4 rounded-xl bg-amber-50/40 border border-amber-200/70 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#1b3b22]">
                      Inventory Management
                    </h4>
                    <Badge
                      variant="outline"
                      className={
                        liveStockStatus === "in_stock"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-300 font-semibold"
                          : liveStockStatus === "low_stock"
                          ? "bg-amber-100 text-amber-900 border-amber-400 font-semibold"
                          : "bg-red-50 text-red-700 border-red-300 font-semibold"
                      }
                    >
                      Computed Status:{" "}
                      {liveStockStatus === "in_stock"
                        ? "In Stock"
                        : liveStockStatus === "low_stock"
                        ? "Low Stock"
                        : "Out of Stock"}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="fp-stock-qty" className="text-xs font-bold text-stone-700">
                          Available Stock
                        </Label>
                        {formData.variants.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                stock_quantity: totalVariantStock,
                              }))
                            }
                            className="text-[10px] font-semibold text-primary underline hover:text-amber-700"
                          >
                            Sync from Variants ({totalVariantStock})
                          </button>
                        )}
                      </div>
                      <Input
                        id="fp-stock-qty"
                        type="number"
                        min={0}
                        value={formData.stock_quantity}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            stock_quantity: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="fp-low-stock" className="text-xs font-bold text-stone-700">
                        Low Stock Threshold
                      </Label>
                      <Input
                        id="fp-low-stock"
                        type="number"
                        min={0}
                        value={formData.low_stock_threshold}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            low_stock_threshold: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="text-xs bg-white"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-stone-700">Stock Status</Label>
                      <Select
                        value={liveStockStatus}
                        disabled={formData.track_inventory}
                        onValueChange={(v: "in_stock" | "low_stock" | "out_of_stock") =>
                          setFormData({ ...formData, availability: v })
                        }
                      >
                        <SelectTrigger className="text-xs bg-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="in_stock">In Stock</SelectItem>
                          <SelectItem value="low_stock">Low Stock</SelectItem>
                          <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                        </SelectContent>
                      </Select>
                      {formData.track_inventory && (
                        <p className="text-[10px] text-stone-500">
                          Auto-updated from stock quantity &amp; threshold.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3 border rounded-xl bg-white">
                      <div>
                        <Label htmlFor="fp-track-inv" className="text-xs font-bold text-stone-800">
                          Track Inventory
                        </Label>
                        <p className="text-[11px] text-muted-foreground">
                          Automatically update stock status based on available quantity
                        </p>
                      </div>
                      <Switch
                        id="fp-track-inv"
                        checked={formData.track_inventory}
                        onCheckedChange={(v) => setFormData({ ...formData, track_inventory: v })}
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 border rounded-xl bg-white">
                      <div>
                        <Label htmlFor="fp-allow-oos" className="text-xs font-bold text-stone-800">
                          Allow Out of Stock Products
                        </Label>
                        <p className="text-[11px] text-muted-foreground">
                          Keep visible with &quot;Out of Stock&quot; badge (off = hide when stock is 0)
                        </p>
                      </div>
                      <Switch
                        id="fp-allow-oos"
                        checked={formData.allow_out_of_stock}
                        onCheckedChange={(v) => setFormData({ ...formData, allow_out_of_stock: v })}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setFormTab("basic")}
                    className="text-xs"
                  >
                    ← Back
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setFormTab("variants")}
                    className="bg-[#1b3b22] text-amber-300 text-xs font-bold"
                  >
                    Next: Variants &amp; Specs →
                  </Button>
                </div>
              </TabsContent>

              {/* ==================== TAB 3: VARIANTS & SPECS ==================== */}
              <TabsContent value="variants" className="space-y-5 pt-1">
                {/* Fabric Type */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-stone-700">Fabric Type</Label>
                    <Select
                      value={formData.fabric}
                      onValueChange={(v) => setFormData({ ...formData, fabric: v })}
                    >
                      <SelectTrigger className="text-xs">
                        <SelectValue placeholder="Select Fabric" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from(
                          new Set([
                            ...dynamicActiveFabrics.map((f) => f.name),
                            ...(formData.fabric ? [formData.fabric] : []),
                          ])
                        ).map((fabricName) => (
                          <SelectItem key={fabricName} value={fabricName}>
                            {fabricName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="fp-custom-sizes" className="text-xs font-bold text-stone-700">
                      Additional / Custom Sizes (Optional, comma separated)
                    </Label>
                    <Input
                      id="fp-custom-sizes"
                      value={formData.custom_sizes_str}
                      onChange={(e) =>
                        setFormData({ ...formData, custom_sizes_str: e.target.value })
                      }
                      placeholder="e.g. 38, 40, 42 or 2-3Y, 4-5Y"
                      className="text-xs"
                    />
                  </div>
                </div>

                {/* Multi-select Dynamic Category-Relevant Sizes */}
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-stone-700">
                    Size Options for {selectedParentCategory?.name || "Category"} (Optional — fetched dynamically)
                  </Label>
                  <div className="flex flex-wrap gap-2">
                    {dynamicRelevantSizes.map((szObj) => {
                      const active = formData.selected_sizes.includes(szObj.name);
                      return (
                        <button
                          key={szObj.id}
                          type="button"
                          onClick={() => toggleSizeOption(szObj.name)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all inline-flex items-center gap-1.5 ${
                            active
                              ? "bg-[#1b3b22] text-amber-300 border-[#1b3b22] shadow-sm"
                              : "bg-white text-stone-700 border-stone-300 hover:border-[#1b3b22]"
                          }`}
                        >
                          {active && <Check className="h-3 w-3" />}
                          <span>{szObj.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Multi-select Dynamic Colour Options with Swatches + Custom Colour */}
                <div className="space-y-2.5 p-4 rounded-xl bg-amber-50/40 border border-amber-200/70">
                  <Label className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
                    <Palette className="h-3.5 w-3.5 text-amber-600" />
                    Colour Options &amp; Swatches (Optional — fetched dynamically from Attributes)
                  </Label>

                  <div className="flex flex-wrap gap-2">
                    {dynamicActiveColors.map((col) => {
                      const colOpt: FashionColorOption = { name: col.name, hex: col.color_code };
                      const active = formData.selected_colors.some(
                        (c) => c.name.toLowerCase() === col.name.toLowerCase()
                      );
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() => toggleColorOption(colOpt)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all inline-flex items-center gap-1.5 ${
                            active
                              ? "bg-[#1b3b22] text-amber-200 border-[#1b3b22] shadow-sm"
                              : "bg-white text-stone-700 border-stone-300 hover:border-[#1b3b22]"
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-stone-400/70 flex-shrink-0"
                            style={{ backgroundColor: col.color_code }}
                          />
                          <span>{col.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Add Custom Colour */}
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    <Input
                      value={customColorName}
                      onChange={(e) => setCustomColorName(e.target.value)}
                      placeholder="Custom colour name (e.g. Royal Olive, Maroon Gold)"
                      className="text-xs bg-white max-w-xs"
                    />
                    <input
                      type="color"
                      value={customColorHex}
                      onChange={(e) => setCustomColorHex(e.target.value)}
                      title="Pick colour swatch"
                      className="h-9 w-11 rounded border border-stone-300 cursor-pointer p-0.5 bg-white"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddCustomColor}
                      className="text-xs bg-white"
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" /> Add Colour
                    </Button>
                  </div>

                  {/* Active Selected Colours Summary */}
                  {formData.selected_colors.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {formData.selected_colors.map((c) => (
                        <span
                          key={c.name}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-amber-300 text-xs font-medium text-stone-800"
                        >
                          <span
                            className="h-3 w-3 rounded-full border border-stone-400"
                            style={{ backgroundColor: c.hex }}
                          />
                          <span>{c.name}</span>
                          <button
                            type="button"
                            onClick={() => toggleColorOption(c)}
                            className="text-stone-400 hover:text-red-500 ml-0.5"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Dynamic Product Variants Table */}
                <div className="space-y-3 border rounded-xl p-4 bg-white">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#1b3b22]">
                        Dynamic Product Variants (Optional)
                      </h4>
                      <p className="text-[11px] text-muted-foreground">
                        Configure per-variant SKU, size, colour swatch, price override, stock quantity &amp; variant image. Leave empty for single-SKU items.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleGenerateVariants}
                        className="text-xs border-[#1b3b22]/40 text-[#1b3b22] hover:bg-amber-50"
                      >
                        <Wand2 className="h-3.5 w-3.5 mr-1" /> Generate Variants
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleAddEmptyVariant}
                        className="text-xs"
                      >
                        <Plus className="h-3.5 w-3.5 mr-1" /> Add Row
                      </Button>
                    </div>
                  </div>

                  {formData.variants.length === 0 ? (
                    <div className="text-center py-6 border border-dashed border-stone-200 rounded-lg text-xs text-muted-foreground">
                      No product variants added. Click <strong>Generate Variants</strong> after selecting sizes/colours above, or <strong>Add Row</strong> to create one manually.
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                      {formData.variants.map((variant, idx) => (
                        <div
                          key={variant.id}
                          className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center p-2.5 rounded-lg border border-amber-200/80 bg-amber-50/20"
                        >
                          <div className="md:col-span-3 space-y-1">
                            <Label className="text-[10px] text-stone-500">Variant SKU</Label>
                            <Input
                              value={variant.sku}
                              onChange={(e) =>
                                updateVariantField(variant.id, "sku", e.target.value)
                              }
                              placeholder={`SKU-V${idx + 1}`}
                              className="h-8 text-xs font-mono bg-white"
                            />
                          </div>

                          <div className="md:col-span-2 space-y-1">
                            <Label className="text-[10px] text-stone-500">Size</Label>
                            <Input
                              value={variant.size || ""}
                              onChange={(e) =>
                                updateVariantField(variant.id, "size", e.target.value)
                              }
                              placeholder="M / Free Size"
                              className="h-8 text-xs bg-white"
                            />
                          </div>

                          <div className="md:col-span-2 space-y-1">
                            <Label className="text-[10px] text-stone-500">Colour &amp; Swatch</Label>
                            <div className="flex items-center gap-1">
                              <input
                                type="color"
                                value={variant.color_hex || "#1b3b22"}
                                onChange={(e) =>
                                  updateVariantField(variant.id, "color_hex", e.target.value)
                                }
                                className="h-8 w-8 rounded border border-stone-300 p-0.5 bg-white cursor-pointer flex-shrink-0"
                              />
                              <Input
                                value={variant.color || ""}
                                onChange={(e) =>
                                  updateVariantField(variant.id, "color", e.target.value)
                                }
                                placeholder="Colour"
                                className="h-8 text-xs bg-white"
                              />
                            </div>
                          </div>

                          <div className="md:col-span-2 space-y-1">
                            <Label className="text-[10px] text-stone-500">Price (₹ opt)</Label>
                            <Input
                              type="number"
                              min={0}
                              value={variant.price ?? ""}
                              onChange={(e) =>
                                updateVariantField(
                                  variant.id,
                                  "price",
                                  e.target.value ? Number(e.target.value) : null
                                )
                              }
                              placeholder={`${effectiveSellingPrice}`}
                              className="h-8 text-xs bg-white"
                            />
                          </div>

                          <div className="md:col-span-1 space-y-1">
                            <Label className="text-[10px] text-stone-500">Stock</Label>
                            <Input
                              type="number"
                              min={0}
                              value={variant.stock_quantity}
                              onChange={(e) =>
                                updateVariantField(
                                  variant.id,
                                  "stock_quantity",
                                  Math.max(0, Number(e.target.value) || 0)
                                )
                              }
                              className="h-8 text-xs bg-white px-2"
                            />
                          </div>

                          <div className="md:col-span-2 flex items-end justify-end gap-1.5 pt-4 md:pt-0">
                            {variant.image_url ? (
                              <div className="relative h-8 w-8 rounded border overflow-hidden flex-shrink-0">
                                <img
                                  src={variant.image_url}
                                  alt={variant.sku}
                                  className="h-full w-full object-cover"
                                />
                                <button
                                  type="button"
                                  onClick={() => updateVariantField(variant.id, "image_url", "")}
                                  className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 text-white flex items-center justify-center"
                                  title="Remove variant image"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </div>
                            ) : null}

                            <label
                              className="cursor-pointer h-8 px-2 rounded border bg-white hover:bg-stone-100 text-[11px] font-medium flex items-center gap-1 text-stone-700"
                              title="Upload Variant Image"
                            >
                              {uploadingVariantId === variant.id ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Upload className="h-3 w-3" />
                              )}
                              <span>Img</span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                onChange={(e) => handleVariantImageUpload(variant.id, e)}
                                className="hidden"
                              />
                            </label>

                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeVariant(variant.id)}
                              className="h-8 w-8 p-0 text-red-500 hover:bg-red-50"
                              title="Remove Variant"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-2 flex justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setFormTab("pricing")}
                    className="text-xs"
                  >
                    ← Back
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setFormTab("media")}
                    className="bg-[#1b3b22] text-amber-300 text-xs font-bold"
                  >
                    Next: Images &amp; Gallery →
                  </Button>
                </div>
              </TabsContent>

              {/* ==================== TAB 4: IMAGES & GALLERY ==================== */}
              <TabsContent value="media" className="space-y-5 pt-1">
                {/* Main Product Image */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-amber-50/40 border border-amber-200/70">
                  <div className="md:col-span-2 space-y-3">
                    <Label className="text-xs font-bold text-stone-700">
                      Main Product Image (Upload or URL)
                    </Label>
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        htmlFor="fashion-prod-main-image-upload"
                        className="cursor-pointer px-3.5 py-2 bg-[#1b3b22] hover:bg-[#265430] text-amber-300 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
                      >
                        {uploadingMainImage ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {uploadingMainImage
                            ? "Uploading..."
                            : formData.main_image
                            ? "Replace Main Image"
                            : "Upload Main Image"}
                        </span>
                        <input
                          id="fashion-prod-main-image-upload"
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          onChange={handleMainImageUpload}
                          disabled={uploadingMainImage}
                          className="hidden"
                        />
                      </label>

                      {formData.main_image && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setFormData((prev) => ({ ...prev, main_image: "" }))}
                          className="text-xs text-red-600 border-red-200 hover:bg-red-50"
                        >
                          <X className="h-3.5 w-3.5 mr-1" /> Remove Image
                        </Button>
                      )}
                    </div>

                    <Input
                      value={formData.main_image}
                      onChange={(e) => setFormData({ ...formData, main_image: e.target.value })}
                      placeholder="https://... or /lovable-uploads/fashion-products/..."
                      className="text-xs bg-white"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      Supported formats: JPG, PNG, WEBP, GIF (max 5 MB).
                    </p>
                  </div>

                  {/* Main Image Preview */}
                  <div className="flex flex-col items-center justify-center p-2 bg-white border border-amber-200 rounded-xl">
                    <span className="text-[10px] font-bold uppercase text-stone-500 mb-1.5">
                      Main Image Preview
                    </span>
                    {formData.main_image ? (
                      <div className="h-36 w-full rounded-lg overflow-hidden border bg-stone-50">
                        <img
                          src={formData.main_image}
                          alt="Main Preview"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    ) : (
                      <div className="h-36 w-full rounded-lg border-2 border-dashed border-stone-300 flex flex-col items-center justify-center text-stone-400">
                        <ImageIcon className="h-7 w-7 mb-1" />
                        <span className="text-[10px]">No main image set</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Additional Product Images / Product Gallery */}
                <div className="space-y-3 border rounded-xl p-4 bg-white">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#1b3b22]">
                        Additional Product Images &amp; Gallery ({formData.gallery_images.length})
                      </h4>
                      <p className="text-[11px] text-muted-foreground">
                        Upload multiple gallery images, reorder them, replace any photo, or promote one to Main Image.
                      </p>
                    </div>

                    <label
                      htmlFor="fashion-prod-gallery-upload"
                      className="cursor-pointer px-3.5 py-2 bg-amber-100 hover:bg-amber-200 border border-amber-300 text-[#1b3b22] rounded-lg text-xs font-bold inline-flex items-center gap-1.5 flex-shrink-0"
                    >
                      {uploadingGallery ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      <span>{uploadingGallery ? "Uploading..." : "Upload Multiple Images"}</span>
                      <input
                        id="fashion-prod-gallery-upload"
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleGalleryUpload}
                        disabled={uploadingGallery}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Add Gallery Image by URL */}
                  <div className="flex items-center gap-2">
                    <Input
                      value={galleryUrlInput}
                      onChange={(e) => setGalleryUrlInput(e.target.value)}
                      placeholder="Or paste an additional image URL and click Add..."
                      className="text-xs flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddGalleryUrl}
                      className="text-xs"
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" /> Add URL
                    </Button>
                  </div>

                  {/* Gallery Grid with Reordering, Replace, Set as Main, Remove */}
                  {formData.gallery_images.length === 0 ? (
                    <div className="text-center py-6 border border-dashed border-stone-200 rounded-lg text-xs text-muted-foreground">
                      No additional gallery images yet. Use <strong>Upload Multiple Images</strong> above to build the product gallery.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {formData.gallery_images.map((imgUrl, idx) => (
                        <div
                          key={`${imgUrl.slice(0, 32)}-${idx}`}
                          className="rounded-xl border border-amber-200 overflow-hidden bg-stone-50 flex flex-col"
                        >
                          <div className="relative h-28 w-full bg-white overflow-hidden">
                            <img
                              src={imgUrl}
                              alt={`Gallery ${idx + 1}`}
                              className="h-full w-full object-cover object-top"
                            />
                            <span className="absolute top-1.5 left-1.5 bg-black/70 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                              #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeGalleryImage(idx)}
                              className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-red-600 text-white flex items-center justify-center hover:bg-red-700 shadow"
                              title="Remove image"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="p-1.5 bg-white border-t flex items-center justify-between gap-1">
                            <div className="flex items-center gap-0.5">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={idx === 0}
                                onClick={() => moveGalleryImage(idx, -1)}
                                className="h-6 w-6 p-0"
                                title="Move Left"
                              >
                                <ArrowLeft className="h-3 w-3" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={idx === formData.gallery_images.length - 1}
                                onClick={() => moveGalleryImage(idx, 1)}
                                className="h-6 w-6 p-0"
                                title="Move Right"
                              >
                                <ArrowRight className="h-3 w-3" />
                              </Button>
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setGalleryImageAsMain(idx)}
                                className="text-[10px] font-semibold text-primary hover:underline flex items-center gap-0.5"
                                title="Set as Main Image"
                              >
                                <Star className="h-3 w-3" /> Main
                              </button>
                              <label
                                className="cursor-pointer text-[10px] font-semibold text-stone-600 hover:text-primary px-1"
                                title="Replace image"
                              >
                                Replace
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp,image/gif"
                                  onChange={(e) => handleReplaceGalleryImage(idx, e)}
                                  className="hidden"
                                />
                              </label>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-2 flex justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setFormTab("variants")}
                    className="text-xs"
                  >
                    ← Back
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setFormTab("settings")}
                    className="bg-[#1b3b22] text-amber-300 text-xs font-bold"
                  >
                    Next: Settings &amp; SEO →
                  </Button>
                </div>
              </TabsContent>

              {/* ==================== TAB 5: SETTINGS & SEO ==================== */}
              <TabsContent value="settings" className="space-y-5 pt-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="flex items-center justify-between p-3.5 border rounded-xl bg-white">
                    <div>
                      <Label htmlFor="fp-active" className="text-xs font-bold text-stone-800">
                        Product Status ({formData.is_active ? "Active" : "Inactive"})
                      </Label>
                      <p className="text-[11px] text-muted-foreground">
                        Inactive products are hidden from customer storefront
                      </p>
                    </div>
                    <Switch
                      id="fp-active"
                      checked={formData.is_active}
                      onCheckedChange={(v) => setFormData({ ...formData, is_active: v })}
                    />
                  </div>

                  <div className="flex items-center justify-between p-3.5 border rounded-xl bg-amber-50/40">
                    <div>
                      <Label htmlFor="fp-featured" className="text-xs font-bold text-stone-800">
                        Featured Product
                      </Label>
                      <p className="text-[11px] text-muted-foreground">
                        Highlight in Featured Fashion Arrivals
                      </p>
                    </div>
                    <Switch
                      id="fp-featured"
                      checked={formData.is_featured}
                      onCheckedChange={(v) => setFormData({ ...formData, is_featured: v })}
                    />
                  </div>

                  <div className="flex items-center justify-between p-3.5 border rounded-xl bg-white">
                    <div>
                      <Label htmlFor="fp-bestseller" className="text-xs font-bold text-stone-800">
                        Best Seller
                      </Label>
                      <p className="text-[11px] text-muted-foreground">
                        Display Best Seller badge and section highlight
                      </p>
                    </div>
                    <Switch
                      id="fp-bestseller"
                      checked={formData.is_best_seller}
                      onCheckedChange={(v) => setFormData({ ...formData, is_best_seller: v })}
                    />
                  </div>

                  <div className="flex items-center justify-between p-3.5 border rounded-xl bg-white">
                    <div>
                      <Label htmlFor="fp-newarrival" className="text-xs font-bold text-stone-800">
                        New Arrival
                      </Label>
                      <p className="text-[11px] text-muted-foreground">
                        Showcase in New Arrivals strip with badge
                      </p>
                    </div>
                    <Switch
                      id="fp-newarrival"
                      checked={formData.is_new_arrival}
                      onCheckedChange={(v) => setFormData({ ...formData, is_new_arrival: v })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="fp-order" className="text-xs font-bold text-stone-700">
                      Display Order
                    </Label>
                    <Input
                      id="fp-order"
                      type="number"
                      min={0}
                      value={formData.sort_order}
                      onChange={(e) =>
                        setFormData({ ...formData, sort_order: Number(e.target.value) || 0 })
                      }
                      className="text-xs"
                    />
                  </div>
                </div>

                {/* SEO Details */}
                <div className="p-4 rounded-xl bg-stone-50 border space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1b3b22]">
                    SEO Metadata
                  </h4>
                  <div className="space-y-1.5">
                    <Label htmlFor="fp-seo-title" className="text-xs font-bold text-stone-700">
                      SEO Meta Title
                    </Label>
                    <Input
                      id="fp-seo-title"
                      value={formData.seo_title}
                      onChange={(e) => setFormData({ ...formData, seo_title: e.target.value })}
                      placeholder="e.g. Royal Silk Kurta Set | Lakshmi R Gold Palace"
                      className="text-xs bg-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="fp-seo-desc" className="text-xs font-bold text-stone-700">
                      SEO Meta Description
                    </Label>
                    <Textarea
                      id="fp-seo-desc"
                      rows={2}
                      value={formData.seo_description}
                      onChange={(e) =>
                        setFormData({ ...formData, seo_description: e.target.value })
                      }
                      placeholder="Search engine summary for this product page..."
                      className="text-xs bg-white"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-start">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setFormTab("media")}
                    className="text-xs"
                  >
                    ← Back to Images
                  </Button>
                </div>
              </TabsContent>
            </Tabs>

            {/* Persistent Modal Footer */}
            <div className="pt-4 flex flex-wrap items-center justify-between gap-2 border-t">
              <span className="text-[11px] text-muted-foreground">
                {selectedParentCategory ? `Category: ${selectedParentCategory.name}` : "No category selected"}
                {formData.subcategory_name ? ` › ${formData.subcategory_name}` : ""}
              </span>
              <div className="flex items-center space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  className="text-xs"
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving || uploadingMainImage || uploadingGallery}
                  className="bg-[#1b3b22] hover:bg-[#265430] text-amber-300 font-bold text-xs px-6"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> Saving...
                    </>
                  ) : editingProduct ? (
                    "Update Fashion Product"
                  ) : (
                    "Save Fashion Product"
                  )}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-700 font-display">
              <AlertTriangle className="h-5 w-5" />
              Delete Fashion Product
            </DialogTitle>
            <DialogDescription className="text-xs">
              This action permanently removes the product and its variants from the catalog and storefront.
            </DialogDescription>
          </DialogHeader>

          {deleteTarget && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-stone-50 border my-2">
              {deleteTarget.main_image && (
                <img
                  src={deleteTarget.main_image}
                  alt={deleteTarget.name}
                  className="h-12 w-12 rounded-lg object-cover border"
                />
              )}
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#1b3b22] truncate">{deleteTarget.name}</p>
                <p className="text-xs font-mono text-stone-500">SKU: {deleteTarget.sku}</p>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleting}
              className="text-xs"
            >
              {deleting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> Deleting...
                </>
              ) : (
                "Delete Product"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );

  return embedded ? content : <AdminLayout>{content}</AdminLayout>;
};

export default FashionProductManagement;
