import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MessageCircle, Share2, ShieldCheck, Truck, RefreshCw, Sparkles, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import MobileLayout from "@/components/mobile/MobileLayout";
import { useIsPhone } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";
import ShoppingEnquiryDialog from "@/components/ShoppingEnquiryDialog";
import { INITIAL_FASHION_PRODUCTS, FashionProduct } from "@/data/fashionData";
import {
  fashionCmsService,
  FashionProductVariant,
  FashionColorOption,
  productBelongsToCategory,
  calculateDiscountPercentage,
  computeStockStatus,
  isProductVisibleOnStorefront,
  onFashionCmsUpdated,
} from "@/services/fashionCmsService";

interface DetailedFashionProduct extends FashionProduct {
  shortDescription?: string;
  brandName?: string;
  productType?: string;
  collectionName?: string;
  tags?: string[];
  taxInfo?: string;
  discountPercentage?: number;
  stockQuantity?: number;
  lowStockThreshold?: number;
  trackInventory?: boolean;
  stockStatus?: "in_stock" | "low_stock" | "out_of_stock";
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  colorOptions?: FashionColorOption[];
  variants?: FashionProductVariant[];
  seoTitle?: string;
  seoDescription?: string;
}

const FashionProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isPhone = useIsPhone();
  const { toast } = useToast();

  const [product, setProduct] = useState<DetailedFashionProduct | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [categorySlug, setCategorySlug] = useState<string>("");
  const [subcategorySlug, setSubcategorySlug] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string>("");

  useEffect(() => {
    let active = true;
    const loadProduct = async () => {
      try {
        const [prods, cats, subs] = await Promise.all([
          fashionCmsService.getProducts(),
          fashionCmsService.getCategories(),
          fashionCmsService.getSubcategories(),
        ]);

        const matchedDb: any = (prods || []).find((p: any) => p.id === id || p.slug === id);
        if (matchedDb && active) {
          if (!isProductVisibleOnStorefront(matchedDb)) {
            setUnavailable(true);
            setProduct(null);
            return;
          }

          setUnavailable(false);
          const catObj = (cats || []).find((c) => productBelongsToCategory(matchedDb, c));
          const subObj = matchedDb.subcategory_id
            ? (subs || []).find((s) => s.id === matchedDb.subcategory_id)
            : undefined;

          const variants: FashionProductVariant[] = Array.isArray(matchedDb.variants)
            ? matchedDb.variants
            : [];
          const baseSizes = matchedDb.size
            ? String(matchedDb.size).split(",").map((s: string) => s.trim()).filter(Boolean)
            : [];
          const variantSizes = variants.map((v) => v.size || "").filter(Boolean);
          const sizesArr = Array.from(new Set([...baseSizes, ...variantSizes]));

          const colorOpts: FashionColorOption[] = Array.isArray(matchedDb.color_options)
            ? matchedDb.color_options
            : [];
          const variantColors: FashionColorOption[] = variants
            .filter((v) => v.color)
            .map((v) => ({ name: v.color!, hex: v.color_hex || "#4B5563" }));
          const mergedColorsMap = new Map<string, FashionColorOption>();
          [...colorOpts, ...variantColors].forEach((c) => {
            if (c.name && !mergedColorsMap.has(c.name.toLowerCase())) {
              mergedColorsMap.set(c.name.toLowerCase(), c);
            }
          });
          const mergedColorOptions = Array.from(mergedColorsMap.values());

          const regPrice = Number(matchedDb.price) || 0;
          const salePrice =
            matchedDb.offer_price && Number(matchedDb.offer_price) > 0 && Number(matchedDb.offer_price) < regPrice
              ? Number(matchedDb.offer_price)
              : matchedDb.discount && Number(matchedDb.discount) > 0 && regPrice - Number(matchedDb.discount) > 0
              ? regPrice - Number(matchedDb.discount)
              : undefined;

          const stockStatus = computeStockStatus(
            matchedDb.stock_quantity ?? 10,
            matchedDb.low_stock_threshold ?? 3,
            matchedDb.track_inventory ?? true,
            matchedDb.availability
          );

          const formatted: DetailedFashionProduct = {
            id: matchedDb.id,
            name: matchedDb.name,
            slug: matchedDb.slug || matchedDb.id,
            shortDescription: matchedDb.short_description || "",
            description: matchedDb.description || "",
            brandName: matchedDb.brand_name || "",
            productType: matchedDb.product_type || "",
            collectionName: matchedDb.collection_name || "",
            tags: Array.isArray(matchedDb.tags) ? matchedDb.tags : [],
            category: (catObj?.slug || matchedDb.category || matchedDb.gender || "men") as any,
            subcategory: subObj?.name || matchedDb.subcategory || "General",
            gender: (matchedDb.gender || "unisex") as any,
            ageGroup: matchedDb.age_group || "",
            sizes: sizesArr,
            sku: matchedDb.sku || "LRGP-FSH",
            price: regPrice,
            discountPrice: salePrice,
            discountPercentage: calculateDiscountPercentage(regPrice, salePrice),
            taxInfo: matchedDb.tax_info || "",
            mainImage:
              matchedDb.main_image ||
              "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=800",
            galleryImages: Array.isArray(matchedDb.gallery_images) ? matchedDb.gallery_images : [],
            isFeatured: Boolean(matchedDb.is_featured),
            isBestSeller: Boolean(matchedDb.is_best_seller),
            isNewArrival: Boolean(matchedDb.is_new_arrival),
            availability: stockStatus === "out_of_stock" ? "out_of_stock" : "in_stock",
            stockStatus,
            stockQuantity: matchedDb.stock_quantity,
            lowStockThreshold: matchedDb.low_stock_threshold,
            trackInventory: matchedDb.track_inventory,
            fabric: matchedDb.fabric || "",
            color: matchedDb.color || "",
            colorOptions: mergedColorOptions,
            variants,
            seoTitle: matchedDb.seo_title || "",
            seoDescription: matchedDb.seo_description || "",
          };

          setProduct(formatted);
          setCategorySlug(catObj?.slug || String(matchedDb.category || matchedDb.gender || ""));
          setSubcategorySlug(subObj?.slug || "");
          setSelectedImage(formatted.mainImage);
          setSelectedSize(formatted.sizes[0] || "");
          setSelectedColor(mergedColorOptions[0]?.name || "");
          return;
        }
      } catch {
        // fallback below
      }

      if (!active) return;
      const found = INITIAL_FASHION_PRODUCTS.find((p) => p.id === id || p.slug === id);
      if (!found) {
        setUnavailable(true);
        setProduct(null);
        return;
      }
      setUnavailable(false);
      setProduct({
        ...found,
        discountPercentage: calculateDiscountPercentage(found.price, found.discountPrice),
        stockStatus: found.availability === "out_of_stock" ? "out_of_stock" : "in_stock",
      });
      setCategorySlug(found.category || "");
      setSubcategorySlug("");
      setSelectedImage(found.mainImage);
      setSelectedSize(found.sizes?.[0] || "");
      setSelectedColor("");
    };

    loadProduct();
    const unsubscribe = onFashionCmsUpdated(loadProduct);
    return () => {
      active = false;
      unsubscribe();
    };
  }, [id]);

  // Apply dynamic SEO metadata
  useEffect(() => {
    if (product && !unavailable) {
      document.title = product.seoTitle || `${product.name} | Lakshmi R Gold Palace`;
      const desc = product.seoDescription || product.shortDescription || product.description;
      if (desc) {
        const meta = document.querySelector('meta[name="description"]');
        if (meta) meta.setAttribute("content", desc);
      }
    }
  }, [product, unavailable]);

  // Resolve currently matched variant based on selected size & colour
  const activeVariant = useMemo(() => {
    if (!product?.variants || product.variants.length === 0) return null;
    const exact = product.variants.find(
      (v) =>
        (!selectedSize || !v.size || v.size.toLowerCase() === selectedSize.toLowerCase()) &&
        (!selectedColor || !v.color || v.color.toLowerCase() === selectedColor.toLowerCase())
    );
    if (exact) return exact;
    return (
      product.variants.find((v) => selectedColor && v.color?.toLowerCase() === selectedColor.toLowerCase()) ||
      product.variants.find((v) => selectedSize && v.size?.toLowerCase() === selectedSize.toLowerCase()) ||
      null
    );
  }, [product, selectedSize, selectedColor]);

  // Switch image automatically if active variant has a dedicated variant image
  useEffect(() => {
    if (activeVariant?.image_url) {
      setSelectedImage(activeVariant.image_url);
    } else if (product?.mainImage) {
      setSelectedImage(product.mainImage);
    }
  }, [activeVariant?.id, activeVariant?.image_url, product?.mainImage]);

  // Combine all unique images for gallery thumbnail strip
  const allGalleryImages = useMemo(() => {
    if (!product) return [];
    const list: string[] = [];
    const addUnique = (url?: string) => {
      if (url && !list.includes(url)) list.push(url);
    };
    addUnique(product.mainImage);
    (product.galleryImages || []).forEach(addUnique);
    (product.variants || []).forEach((v) => addUnique(v.image_url));
    return list;
  }, [product]);

  const unavailableBody = (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-20 text-center">
      <Sparkles className="h-12 w-12 text-amber-500 mb-4" />
      <h1 className="text-2xl md:text-3xl font-display font-bold text-primary mb-2">
        Product Unavailable
      </h1>
      <p className="text-sm text-muted-foreground max-w-md mb-6">
        This fashion product is currently inactive or out of stock. Explore our other active Fashion &amp; Family collections.
      </p>
      <Button onClick={() => navigate("/fashion")} className="bg-primary text-primary-foreground rounded-full px-6">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Fashion &amp; Family
      </Button>
    </div>
  );

  if (unavailable) {
    if (isPhone) return <MobileLayout>{unavailableBody}</MobileLayout>;
    return (
      <div className="min-h-screen bg-background flex flex-col justify-between">
        <div>
          <Header />
          <main>{unavailableBody}</main>
        </div>
        <Footer />
        <WhatsAppFloat />
      </div>
    );
  }

  if (!product) return null;

  const displayedPrice =
    activeVariant?.price && activeVariant.price > 0
      ? activeVariant.price
      : product.discountPrice || product.price;
  const displayedOriginalPrice =
    activeVariant?.price && activeVariant.price > 0
      ? product.price > activeVariant.price
        ? product.price
        : undefined
      : product.discountPrice
      ? product.price
      : undefined;
  const displayedDiscountPct = displayedOriginalPrice
    ? calculateDiscountPercentage(displayedOriginalPrice, displayedPrice)
    : product.discountPercentage || 0;
  const displayedSku = activeVariant?.sku || product.sku;
  const effectiveStockStatus = activeVariant
    ? computeStockStatus(
        activeVariant.stock_quantity,
        product.lowStockThreshold ?? 3,
        product.trackInventory ?? true
      )
    : product.stockStatus || "in_stock";
  const effectiveStockQty = activeVariant ? activeVariant.stock_quantity : product.stockQuantity;

  const handleWhatsAppEnquiry = () => {
    const variantDetails = [
      selectedSize ? `Size: ${selectedSize}` : "",
      selectedColor ? `Colour: ${selectedColor}` : "",
    ]
      .filter(Boolean)
      .join(", ");
    const msg = `Hello Lakshmi R Gold Palace, I wish to enquire about your Fashion Product: ${product.name} (SKU: ${displayedSku})${
      variantDetails ? ` [${variantDetails}]` : ""
    }. Price: ₹${displayedPrice.toLocaleString()}. Please confirm availability.`;
    window.open(`https://wa.me/918105393504?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: product.shortDescription || product.description,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({ title: "Link Copied!", description: "Product link copied to clipboard." });
    }
  };

  const content = (
    <div className="container mx-auto px-4 py-8 md:py-12">
      {/* Back button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() =>
          navigate(
            categorySlug && subcategorySlug
              ? `/fashion/${categorySlug}/${encodeURIComponent(subcategorySlug)}`
              : categorySlug
              ? `/fashion/${categorySlug}`
              : "/fashion"
          )
        }
        className="mb-6 hover:bg-amber-50 text-primary flex items-center gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>
          {categorySlug && subcategorySlug
            ? `Back to ${product.subcategory}`
            : "Back to Fashion & Family"}
        </span>
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Left Column: Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-white border border-amber-200/80 shadow-luxury">
            <img
              src={selectedImage || product.mainImage}
              alt={product.name}
              className="h-full w-full object-cover object-top"
            />
            <div className="absolute top-4 left-4 flex flex-col gap-1.5">
              <Badge className="bg-primary text-accent font-bold uppercase tracking-wider">
                {product.category}
              </Badge>
              {product.isBestSeller && (
                <Badge className="bg-amber-500 text-white font-bold text-[10px]">
                  Best Seller
                </Badge>
              )}
              {product.isNewArrival && (
                <Badge className="bg-emerald-600 text-white font-bold text-[10px]">
                  New Arrival
                </Badge>
              )}
            </div>
            {displayedDiscountPct > 0 && (
              <Badge className="absolute top-4 right-4 bg-emerald-600 text-white font-bold">
                {displayedDiscountPct}% OFF
              </Badge>
            )}
          </div>

          {/* Gallery Thumbnails */}
          {allGalleryImages.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {allGalleryImages.map((img, idx) => (
                <button
                  key={`${img.slice(0, 24)}-${idx}`}
                  onClick={() => setSelectedImage(img)}
                  className={`h-20 w-20 rounded-lg overflow-hidden border-2 flex-shrink-0 transition-all ${
                    selectedImage === img
                      ? "border-primary ring-2 ring-primary/30"
                      : "border-amber-200/70 hover:border-primary/50"
                  }`}
                >
                  <img src={img} alt={`${product.name} view ${idx + 1}`} className="h-full w-full object-cover object-top" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Details & Actions */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-accent uppercase tracking-widest">
                  {product.subcategory} {product.ageGroup ? `• ${product.ageGroup}` : ""}
                </span>
                {product.brandName && (
                  <span className="text-[11px] font-medium text-muted-foreground">
                    by {product.brandName}
                  </span>
                )}
              </div>
              <Button variant="ghost" size="icon" onClick={handleShare} className="text-gray-500">
                <Share2 className="h-4 w-4" />
              </Button>
            </div>
            <h1 className="text-2xl md:text-4xl font-display font-bold text-primary leading-tight mb-2">
              {product.name}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="font-mono">SKU: {displayedSku}</span>
              {product.productType && <span>• {product.productType}</span>}
              {product.collectionName && <span>• {product.collectionName}</span>}
            </div>
          </div>

          {/* Pricing & Stock Status */}
          <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-200/60 space-y-2">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-bold text-primary">
                ₹{displayedPrice.toLocaleString()}
              </span>
              {displayedOriginalPrice && (
                <span className="text-base text-muted-foreground line-through">
                  ₹{displayedOriginalPrice.toLocaleString()}
                </span>
              )}
              {displayedDiscountPct > 0 && (
                <Badge className="bg-emerald-600 text-white text-xs font-bold">
                  Save {displayedDiscountPct}%
                </Badge>
              )}
              <Badge
                variant="outline"
                className={`ml-auto text-xs font-bold ${
                  effectiveStockStatus === "in_stock"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                    : effectiveStockStatus === "low_stock"
                    ? "bg-amber-100 text-amber-900 border-amber-400"
                    : "bg-red-50 text-red-700 border-red-300"
                }`}
              >
                {effectiveStockStatus === "in_stock"
                  ? "In Stock"
                  : effectiveStockStatus === "low_stock"
                  ? typeof effectiveStockQty === "number"
                    ? `Low Stock (${effectiveStockQty} left)`
                    : "Low Stock"
                  : "Out of Stock"}
              </Badge>
            </div>
            {product.taxInfo && (
              <p className="text-[11px] text-muted-foreground">{product.taxInfo}</p>
            )}
          </div>

          {/* Short Description + Full Description */}
          <div className="space-y-2">
            {product.shortDescription && (
              <p className="text-sm font-semibold text-stone-800">{product.shortDescription}</p>
            )}
            <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
              Description &amp; Details:
            </h3>
            <p className="text-sm text-muted-foreground font-body leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>

          {/* Colour Swatches Selector */}
          {product.colorOptions && product.colorOptions.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-primary mb-2">
                Select Colour:{" "}
                <span className="text-stone-600 normal-case font-semibold">
                  {selectedColor || product.colorOptions[0].name}
                </span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {product.colorOptions.map((col) => {
                  const isSelected = selectedColor.toLowerCase() === col.name.toLowerCase();
                  return (
                    <button
                      key={col.name}
                      type="button"
                      onClick={() => setSelectedColor(col.name)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all inline-flex items-center gap-2 ${
                        isSelected
                          ? "bg-primary text-primary-foreground border-primary shadow-sm"
                          : "bg-white text-primary border-amber-200 hover:border-primary"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-stone-400/80 flex-shrink-0"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span>{col.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size / Age selector */}
          {product.sizes && product.sizes.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-primary mb-2">
                Select Size / Age Fit:
              </h3>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all ${
                      selectedSize === size
                        ? "bg-primary text-primary-foreground border-primary shadow-sm"
                        : "bg-white text-primary border-amber-200 hover:border-primary"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Fabric & Color info */}
          {(product.fabric || product.color) && (
            <div className="grid grid-cols-2 gap-4 p-4 bg-white rounded-xl border border-amber-100">
              {product.fabric && (
                <div>
                  <span className="text-xs text-muted-foreground block">Fabric:</span>
                  <span className="text-sm font-semibold text-primary">{product.fabric}</span>
                </div>
              )}
              {(selectedColor || product.color) && (
                <div>
                  <span className="text-xs text-muted-foreground block">Colour:</span>
                  <span className="text-sm font-semibold text-primary">
                    {selectedColor || product.color}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Product Tags */}
          {product.tags && product.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <Tag className="h-3.5 w-3.5 text-muted-foreground" />
              {product.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-[11px] font-medium">
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3 pt-4 border-t border-border">
            <Button
              onClick={() => setEnquiryOpen(true)}
              disabled={effectiveStockStatus === "out_of_stock"}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 text-sm font-bold uppercase tracking-wider rounded-xl shadow-luxury"
            >
              {effectiveStockStatus === "out_of_stock"
                ? "Currently Out of Stock"
                : "Enquire About This Product"}
            </Button>
            <Button
              onClick={handleWhatsAppEnquiry}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-6 text-sm font-bold uppercase tracking-wider rounded-xl shadow-md flex items-center justify-center gap-2"
            >
              <MessageCircle className="h-5 w-5" />
              <span>Instant Enquiry on WhatsApp</span>
            </Button>
          </div>

          {/* Trust Guarantees */}
          <div className="grid grid-cols-3 gap-2 pt-6 border-t border-border text-center">
            <div className="p-3 bg-amber-50/40 rounded-xl">
              <ShieldCheck className="h-5 w-5 text-accent mx-auto mb-1" />
              <span className="text-[11px] font-semibold text-primary block">100% Authentic</span>
            </div>
            <div className="p-3 bg-amber-50/40 rounded-xl">
              <Truck className="h-5 w-5 text-accent mx-auto mb-1" />
              <span className="text-[11px] font-semibold text-primary block">Store Pickup &amp; Delivery</span>
            </div>
            <div className="p-3 bg-amber-50/40 rounded-xl">
              <RefreshCw className="h-5 w-5 text-accent mx-auto mb-1" />
              <span className="text-[11px] font-semibold text-primary block">Lakshmi Trust</span>
            </div>
          </div>
        </div>
      </div>

      {/* Enquiry Modal */}
      <ShoppingEnquiryDialog
        open={enquiryOpen}
        onOpenChange={setEnquiryOpen}
        product={{
          id: product.id,
          name: product.name,
          image: selectedImage || product.mainImage,
          price: displayedPrice,
          category: product.category,
          sku: displayedSku,
        }}
      />
    </div>
  );

  if (isPhone) return <MobileLayout>{content}</MobileLayout>;

  return (
    <div className="min-h-screen bg-background flex flex-col justify-between">
      <div>
        <Header />
        <main>{content}</main>
      </div>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
};

export default FashionProductDetail;
