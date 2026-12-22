import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Search, Filter, Sparkles, MessageCircle, Heart, Eye, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import PageBanner from "@/components/PageBanner";
import MobileLayout from "@/components/mobile/MobileLayout";
import { useIsPhone } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import ShoppingEnquiryDialog from "@/components/ShoppingEnquiryDialog";
import {
  FASHION_MAIN_COLLECTIONS,
  INITIAL_FASHION_PRODUCTS,
  BABY_AGE_GROUPS,
  FashionCategory,
  FashionProduct
} from "@/data/fashionData";
import {
  fashionCmsService,
  subcategoryBelongsToCategory,
  onFashionCmsUpdated,
} from "@/services/fashionCmsService";

const FashionFamily = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const isPhone = useIsPhone();
  const [searchParams, setSearchParams] = useSearchParams();

  const currentCategory = searchParams.get("category") || "all";
  const currentSubcategory = searchParams.get("subcategory") || "all";
  const currentAge = searchParams.get("age") || "all";

  const [searchQuery, setSearchQuery] = useState("");
  const [collections, setCollections] = useState<FashionCategory[]>(FASHION_MAIN_COLLECTIONS);
  const [products, setProducts] = useState<FashionProduct[]>(INITIAL_FASHION_PRODUCTS);
  const [loading, setLoading] = useState(false);
  const [enquiryProduct, setEnquiryProduct] = useState<FashionProduct | null>(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);

  useEffect(() => {
    const loadCats = async () => {
      try {
        const [cats, subs] = await Promise.all([
          fashionCmsService.getCategories(),
          fashionCmsService.getSubcategories(),
        ]);
        const activeSubs = (subs || []).filter((s) => s.is_active !== false);
        const activeCats = (cats || [])
          .filter((c) => c.is_active !== false)
          .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
          .map((c) => ({
            ...c,
            gender: c.gender || "all",
            image_url: c.image_url || FASHION_MAIN_COLLECTIONS[0].image_url,
            banner_url: c.banner_url || c.image_url || "",
            description: c.description || "",
            subcategories: activeSubs
              .filter((s) => subcategoryBelongsToCategory(s, c))
              .map((s) => s.name),
          }));
        if (activeCats.length > 0) setCollections(activeCats);
      } catch {
        setCollections(FASHION_MAIN_COLLECTIONS);
      }
    };
    loadCats();
    return onFashionCmsUpdated(loadCats);
  }, []);

  useEffect(() => {
    fetchFashionProducts();
    return onFashionCmsUpdated(fetchFashionProducts);
  }, [currentCategory, currentSubcategory, currentAge]);

  const fetchFashionProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("fashion_products")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (error || !data || data.length === 0) {
        // Fallback to client data if DB query has no custom rows
        setProducts(INITIAL_FASHION_PRODUCTS);
      } else {
        // Merge DB rows into dataset
        const formatted: FashionProduct[] = data.map((item: any) => ({
          id: item.id,
          name: item.name,
          slug: item.slug || item.id,
          description: item.description || "",
          category: item.category || "men",
          subcategory: item.subcategory || "General",
          gender: item.gender || "unisex",
          ageGroup: item.age_group || "",
          sizes: item.size ? item.size.split(",") : ["Free Size"],
          sku: item.sku || "LRGP-FSH",
          price: Number(item.price) || 0,
          discountPrice: item.discount ? Number(item.price) - Number(item.discount) : undefined,
          mainImage: item.main_image || "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=800",
          galleryImages: item.gallery_images || [],
          isFeatured: Boolean(item.is_featured),
          availability: item.availability === "out_of_stock" ? "out_of_stock" : "in_stock",
          fabric: item.fabric || "Premium Cotton",
          color: item.color || "Multi"
        }));
        setProducts(formatted);
      }
    } catch (err) {
      console.warn("Using fallback static fashion products");
      setProducts(INITIAL_FASHION_PRODUCTS);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (catSlug: string) => {
    const params = new URLSearchParams(searchParams);
    if (catSlug === "all") {
      params.delete("category");
    } else {
      params.set("category", catSlug);
    }
    params.delete("subcategory");
    params.delete("age");
    setSearchParams(params);
  };

  const handleSubcategoryChange = (sub: string) => {
    const params = new URLSearchParams(searchParams);
    if (sub === "all") {
      params.delete("subcategory");
    } else {
      params.set("subcategory", sub);
    }
    setSearchParams(params);
  };

  const handleAgeChange = (ageId: string) => {
    const params = new URLSearchParams(searchParams);
    if (ageId === "all") {
      params.delete("age");
    } else {
      params.set("age", ageId);
    }
    setSearchParams(params);
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      toast({
        title: exists ? "Removed from Wishlist" : "Added to Wishlist",
        description: exists ? "Item removed from your favorites" : "Saved to your favorite fashion collection",
      });
      return next;
    });
  };

  const handleOpenEnquiry = (product: FashionProduct) => {
    setEnquiryProduct(product);
    setEnquiryOpen(true);
  };

  const handleWhatsAppEnquiry = (product: FashionProduct) => {
    const msg = `Hello Lakshmi R Gold Palace, I am interested in inquiring about: ${product.name} (SKU: ${product.sku}) priced at ₹${product.price.toLocaleString()}. Could you please share more details?`;
    window.open(`https://wa.me/918105393504?text=${encodeURIComponent(msg)}`, "_blank");
  };

  // Filtering Logic
  const filteredProducts = products.filter((p) => {
    // Category filter
    if (currentCategory !== "all" && p.category.toLowerCase() !== currentCategory.toLowerCase()) {
      return false;
    }
    // Subcategory filter
    if (currentSubcategory !== "all" && p.subcategory.toLowerCase() !== currentSubcategory.toLowerCase()) {
      return false;
    }
    // Age group filter
    if (currentAge !== "all" && p.ageGroup && p.ageGroup.toLowerCase() !== currentAge.toLowerCase()) {
      return false;
    }
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchDesc = p.description.toLowerCase().includes(q);
      const matchCat = p.category.toLowerCase().includes(q);
      const matchSub = p.subcategory.toLowerCase().includes(q);
      return matchName || matchDesc || matchCat || matchSub;
    }
    return true;
  });

  // Active collection metadata
  const activeColObj = collections.find((c) => c.slug === currentCategory);

  const content = (
    <div className="min-h-screen bg-background">
      {/* Page Hero Banner */}
      <div className="relative bg-gradient-to-r from-primary via-primary/95 to-primary text-primary-foreground py-12 md:py-20 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,0.15),transparent_50%)]" />
        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-accent/20 border border-accent/40 text-accent text-xs font-semibold uppercase tracking-widest mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Lakshmi R Gold Palace</span>
          </div>
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-display font-bold tracking-tight mb-4 text-white">
            FASHION & FAMILY
          </h1>
          <p className="text-base md:text-xl text-amber-100/90 font-body italic max-w-2xl mx-auto">
            "Style for Every Generation — Premium Ethnic & Family Apparel"
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 md:py-12">
        {/* Search Bar */}
        <div className="max-w-xl mx-auto mb-8 relative">
          <Input
            type="text"
            placeholder="Search fashion by name, category, or fabric..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-11 pr-4 py-3 bg-white border-amber-200 focus:border-primary rounded-full shadow-sm text-sm"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        </div>

        {/* Top Department Category Tabs */}
        <div className="flex items-center justify-start md:justify-center overflow-x-auto gap-2 pb-4 mb-6 border-b border-border">
          <Button
            variant={currentCategory === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => handleCategoryChange("all")}
            className={`rounded-full px-5 font-medium whitespace-nowrap text-xs md:text-sm ${
              currentCategory === "all"
                ? "bg-primary text-primary-foreground shadow-md"
                : "hover:bg-amber-50 text-foreground border-amber-200"
            }`}
          >
            All Fashion
          </Button>

          {collections.map((col) => {
            const isActive = currentCategory === col.slug;
            return (
              <Button
                key={col.id}
                variant={isActive ? "default" : "outline"}
                size="sm"
                onClick={() => handleCategoryChange(col.slug)}
                className={`rounded-full px-5 font-medium whitespace-nowrap text-xs md:text-sm ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "hover:bg-amber-50 text-foreground border-amber-200"
                }`}
              >
                {col.name}
              </Button>
            );
          })}
        </div>

        {/* Baby Age Group Selector Chips (Shown if BABY or KIDS selected or All) */}
        {(currentCategory === "baby" || currentCategory === "kids" || currentCategory === "all") && (
          <div className="mb-8 p-4 bg-amber-50/50 rounded-2xl border border-amber-200/60 text-center">
            <h4 className="text-xs font-bold uppercase tracking-wider text-primary mb-3">
              Baby Age Collection:
            </h4>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {BABY_AGE_GROUPS.map((group) => {
                const isAgeActive = currentAge === group.id;
                return (
                  <button
                    key={group.id}
                    onClick={() => handleAgeChange(group.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 border ${
                      isAgeActive
                        ? "bg-accent text-primary-foreground border-accent shadow-sm"
                        : "bg-white text-muted-foreground border-amber-200 hover:border-primary hover:text-primary"
                    }`}
                  >
                    {group.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Subcategory Filter Pills */}
        {activeColObj && activeColObj.subcategories.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
            <span className="text-xs font-semibold text-muted-foreground mr-1">Filter by:</span>
            <button
              onClick={() => handleSubcategoryChange("all")}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors border ${
                currentSubcategory === "all"
                  ? "bg-primary/10 text-primary border-primary font-bold"
                  : "bg-white text-muted-foreground border-border hover:border-primary"
              }`}
            >
              All Subcategories
            </button>
            {activeColObj.subcategories.map((sub) => {
              const isSubActive = currentSubcategory.toLowerCase() === sub.toLowerCase();
              return (
                <button
                  key={sub}
                  onClick={() => handleSubcategoryChange(sub)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors border ${
                    isSubActive
                      ? "bg-primary/10 text-primary border-primary font-bold"
                      : "bg-white text-muted-foreground border-border hover:border-primary"
                  }`}
                >
                  {sub}
                </button>
              );
            })}
          </div>
        )}

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-amber-200">
            <Sparkles className="h-10 w-10 text-amber-400 mx-auto mb-3" />
            <h3 className="text-lg font-display font-bold text-primary">No fashion items found</h3>
            <p className="text-xs text-muted-foreground mt-1">Try clearing filters or adjusting your search query.</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchParams({});
                setSearchQuery("");
              }}
              className="mt-4 rounded-full text-xs"
            >
              Clear All Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => {
              const isWishlisted = wishlist.includes(product.id);
              return (
                <Card
                  key={product.id}
                  className="group relative cursor-pointer overflow-hidden rounded-xl bg-white border border-amber-200/60 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    {/* Image Area */}
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-muted">
                      <img
                        src={product.mainImage}
                        alt={product.name}
                        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                      {/* Badges */}
                      <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                        <Badge className="bg-primary/90 text-accent text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 border border-accent/40 backdrop-blur-sm">
                          {product.category}
                        </Badge>
                        {product.discountPrice && (
                          <Badge variant="destructive" className="text-[10px] font-bold px-2 py-0.5">
                            Sale
                          </Badge>
                        )}
                      </div>

                      {/* Wishlist Icon */}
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

                    {/* Details Area */}
                    <CardContent className="p-4">
                      <div className="text-[11px] font-bold text-accent uppercase tracking-wider mb-1">
                        {product.subcategory} {product.ageGroup ? `• ${product.ageGroup}` : ""}
                      </div>
                      <h3
                        onClick={() => navigate(`/fashion-family/product/${product.id}`)}
                        className="font-display text-base font-bold text-primary group-hover:text-accent transition-colors line-clamp-1 mb-1"
                      >
                        {product.name}
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
                        {product.description}
                      </p>

                      {/* Sizes */}
                      {product.sizes && product.sizes.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {product.sizes.map((s) => (
                            <span
                              key={s}
                              className="text-[10px] font-medium bg-amber-50 text-primary border border-amber-200/80 px-2 py-0.5 rounded"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Price */}
                      <div className="flex items-baseline space-x-2">
                        <span className="text-lg font-bold text-primary">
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
                      onClick={() => handleOpenEnquiry(product)}
                      className="w-full text-xs font-semibold border-primary text-primary hover:bg-primary/10 rounded-lg"
                    >
                      Enquire Now
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleWhatsAppEnquiry(product)}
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

  if (isPhone) {
    return <MobileLayout>{content}</MobileLayout>;
  }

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

export default FashionFamily;
