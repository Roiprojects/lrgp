import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowRight, Sparkles, MessageCircle, Heart, ShieldCheck, Truck, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import MobileLayout from "@/components/mobile/MobileLayout";
import { useIsPhone } from "@/hooks/use-mobile";
import ShoppingEnquiryDialog from "@/components/ShoppingEnquiryDialog";
import { FASHION_MAIN_COLLECTIONS, INITIAL_FASHION_PRODUCTS, FashionCategory, FashionProduct } from "@/data/fashionData";
import {
  fashionCmsService,
  FashionBanner,
  FashionSubcategory,
  subcategoryBelongsToCategory,
  calculateDiscountPercentage,
  isProductVisibleOnStorefront,
  onFashionCmsUpdated,
} from "@/services/fashionCmsService";

type LandingProduct = FashionProduct & {
  discountPercentage?: number;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  sortOrder?: number;
};

interface FeaturedSubcategoryCard {
  sub: FashionSubcategory;
  parentName: string;
  parentSlug: string;
  imageUrl: string;
}

const FashionLanding = () => {
  const navigate = useNavigate();
  const isPhone = useIsPhone();
  const [collections, setCollections] = useState<FashionCategory[]>(FASHION_MAIN_COLLECTIONS);
  const [featuredSubcategories, setFeaturedSubcategories] = useState<FeaturedSubcategoryCard[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<LandingProduct[]>(INITIAL_FASHION_PRODUCTS);
  const [mainBanner, setMainBanner] = useState<FashionBanner | null>(null);
  const [enquiryProduct, setEnquiryProduct] = useState<FashionProduct | null>(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const loadData = async () => {
    try {
      const [cats, subs, prods, banners] = await Promise.all([
        fashionCmsService.getCategories(),
        fashionCmsService.getSubcategories(),
        fashionCmsService.getProducts(),
        fashionCmsService.getBanners(),
      ]);

      const activeMainBanner = (banners || []).find(
        (b) => b.is_active !== false && (b.page_slug === "main" || b.page_slug === "fashion")
      );
      setMainBanner(activeMainBanner || null);

      const activeSubs = (subs || []).filter((s) => s.is_active !== false);
      const activeCatsRaw = (cats || [])
        .filter((c) => c.is_active !== false)
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));

      const activeCats = activeCatsRaw.map((c) => {
          const linkedSubs = activeSubs
            .filter((s) => subcategoryBelongsToCategory(s, c))
            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
            .map((s) => s.name);
          const fallbackSubs = Array.isArray(c.subcategories)
            ? c.subcategories
            : typeof c.subcategories === "string"
            ? c.subcategories.split(",").map((s) => s.trim()).filter(Boolean)
            : [];
          return {
            ...c,
            gender: c.gender || "all",
            image_url: c.image_url || FASHION_MAIN_COLLECTIONS[0].image_url,
            banner_url: c.banner_url || c.image_url || "",
            description: c.description || "",
            subcategories: linkedSubs.length > 0 ? linkedSubs : fallbackSubs,
          };
        });
      setCollections(activeCats);

      const featuredSubs: FeaturedSubcategoryCard[] = activeSubs
        .filter((s) => s.is_featured === true)
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
        .map((sub) => {
          const parentCat = activeCatsRaw.find((c) => subcategoryBelongsToCategory(sub, c));
          if (!parentCat) return null;
          return {
            sub,
            parentName: parentCat.name,
            parentSlug: parentCat.slug,
            imageUrl:
              sub.image_url ||
              parentCat.image_url ||
              FASHION_MAIN_COLLECTIONS[0].image_url,
          };
        })
        .filter((item): item is FeaturedSubcategoryCard => item !== null);
      setFeaturedSubcategories(featuredSubs);

      if (prods && prods.length > 0) {
        const formatted: LandingProduct[] = prods
          .filter((p: any) => isProductVisibleOnStorefront(p))
          .sort((a: any, b: any) => (a.sort_order ?? 999) - (b.sort_order ?? 999))
          .map((item: any, idx: number) => {
            const regPrice = Number(item.price) || 0;
            const salePrice =
              item.offer_price && Number(item.offer_price) > 0 && Number(item.offer_price) < regPrice
                ? Number(item.offer_price)
                : item.discount && Number(item.discount) > 0 && regPrice - Number(item.discount) > 0
                ? regPrice - Number(item.discount)
                : undefined;
            return {
              id: item.id,
              name: item.name,
              slug: item.slug || item.id,
              description: item.short_description || item.description || "",
              category: (item.category || item.gender || "men") as any,
              subcategory:
                (item.subcategory_id && (subs || []).find((s) => s.id === item.subcategory_id)?.name) ||
                item.subcategory ||
                "General",
              gender: (item.gender || "unisex") as any,
              ageGroup: item.age_group || "",
              sizes: item.size ? String(item.size).split(",").map((s: string) => s.trim()) : ["Free Size"],
              sku: item.sku || "LRGP-FSH",
              price: regPrice,
              discountPrice: salePrice,
              discountPercentage: calculateDiscountPercentage(regPrice, salePrice),
              mainImage: item.main_image || "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=800",
              galleryImages: item.gallery_images || [],
              isFeatured: Boolean(item.is_featured),
              isBestSeller: Boolean(item.is_best_seller),
              isNewArrival: Boolean(item.is_new_arrival),
              availability: item.availability === "out_of_stock" ? "out_of_stock" : "in_stock",
              fabric: item.fabric || "Cotton",
              color: item.color || "Multi",
              sortOrder: Number(item.sort_order ?? idx + 1),
            };
          });
        setFeaturedProducts(formatted);
      }
    } catch {
      // Keep fallback data on error
    }
  };

  useEffect(() => {
    loadData();
    return onFashionCmsUpdated(loadData);
  }, []);

  const handleOpenEnquiry = (product: FashionProduct) => {
    setEnquiryProduct(product);
    setEnquiryOpen(true);
  };

  const handleWhatsAppEnquiry = (product: FashionProduct) => {
    const msg = `Hello Lakshmi R Gold Palace, I wish to enquire about: ${product.name} (SKU: ${product.sku}) priced at ₹${product.price.toLocaleString()}. Please provide more details.`;
    window.open(`https://wa.me/918105393504?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const content = (
    <div className="min-h-screen bg-background">
      {/* Hero Banner */}
      <div className="relative bg-gradient-to-r from-primary via-primary/95 to-primary text-primary-foreground py-16 md:py-24 overflow-hidden">
        <div
          className="absolute inset-0 opacity-20 bg-cover bg-center"
          style={{
            backgroundImage: `url(${
              mainBanner?.image_desktop ||
              "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=1600"
            })`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/80 to-transparent" />
        
        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-accent/20 border border-accent/40 text-accent text-xs font-semibold uppercase tracking-widest mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Lakshmi R Gold Palace</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-display font-bold tracking-tight mb-4 text-white">
            {mainBanner?.title || "FASHION & FAMILY"}
          </h1>
          <p className="text-lg md:text-2xl text-amber-100/90 font-body italic max-w-2xl mx-auto mb-8">
            "{mainBanner?.subtitle || "Style for Every Generation — Premium Ethnic & Family Apparel"}"
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button
              size="lg"
              onClick={() => navigate("/fashion/women")}
              className="bg-accent hover:bg-accent/90 text-primary-foreground font-bold px-8 py-6 rounded-full shadow-luxury uppercase tracking-wider text-xs"
            >
              Shop Women's Ethnic
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate("/fashion/men")}
              className="bg-transparent border-white text-white hover:bg-white/15 hover:text-white font-bold px-8 py-6 rounded-full uppercase tracking-wider text-xs"
            >
              Shop Men's Kurta & Shirts
            </Button>
          </div>
        </div>
      </div>

      {/* 6 Dedicated Collection Cards Section */}
      <section className="py-16 md:py-20 container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-primary mb-3">
            EXPLORE COLLECTIONS
          </h2>
          <p className="text-sm text-muted-foreground font-body">
            Curated luxury apparel for Men, Women, Kids, Baby, Sarees, and Accessories
          </p>
          <div className="w-16 h-1 bg-accent mx-auto mt-4 rounded-full" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {collections.map((col) => (
            <div
              key={col.id}
              onClick={() => navigate(`/fashion/${col.slug}`)}
              className="group relative cursor-pointer overflow-hidden rounded-2xl bg-white border border-amber-200/70 shadow-sm hover:shadow-2xl hover:border-primary transition-all duration-500 flex flex-col h-[380px]"
            >
              <div className="relative h-2/3 w-full overflow-hidden bg-muted">
                <img
                  src={col.image_url}
                  alt={col.name}
                  className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <span className="absolute top-4 right-4 bg-primary/90 text-accent text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-accent/40 backdrop-blur-sm">
                  {col.is_featured ? "Featured" : col.name}
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between bg-gradient-to-b from-white to-amber-50/20">
                <div>
                  <h3 className="text-xl font-display font-bold text-primary group-hover:text-accent transition-colors flex items-center justify-between">
                    <span>{col.name} COLLECTION</span>
                    <ArrowRight className="h-5 w-5 text-accent opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                  </h3>
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                    {col.description}
                  </p>
                </div>
                <div className="pt-3 border-t border-amber-100 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-primary/80 uppercase tracking-wider">
                    {col.subcategories.slice(0, 3).join(" • ")}
                  </span>
                  <span className="text-xs font-bold text-accent group-hover:underline">
                    View Collection →
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Subcategories Section (Dynamic, respects is_featured) */}
      {featuredSubcategories.length > 0 && (
        <section className="py-12 md:py-16 container mx-auto px-4 border-t border-border/50">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <Badge className="bg-primary/10 text-primary border border-primary/20 mb-3 uppercase tracking-widest text-[10px] px-3 py-1">
              Featured Highlights
            </Badge>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-primary">
              FEATURED SUBCATEGORIES
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredSubcategories.map(({ sub, parentName, parentSlug, imageUrl }) => (
              <div
                key={sub.id}
                onClick={() => navigate(`/fashion/${parentSlug}/${encodeURIComponent(sub.slug)}`)}
                className="group cursor-pointer overflow-hidden rounded-xl bg-white border border-amber-200/70 shadow-sm hover:shadow-xl hover:border-primary/60 transition-all flex flex-col"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                  <img
                    src={imageUrl}
                    alt={sub.name}
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 bg-white/90 text-primary text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full">
                    {parentName}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display font-bold text-base text-primary group-hover:text-accent transition-colors flex items-center justify-between">
                      <span className="truncate">{sub.name}</span>
                      <ArrowRight className="h-4 w-4 text-accent flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
                    </h3>
                    {sub.description && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {sub.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="py-16 bg-amber-50/30 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge className="bg-primary/10 text-primary border border-primary/20 mb-3 uppercase tracking-widest text-[10px] px-3 py-1">
              New Department Arrivals
            </Badge>
            <h2 className="text-3xl font-display font-bold text-primary">FEATURED FASHION ARRIVALS</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.filter(p => p.isFeatured || p.isBestSeller || p.isNewArrival).slice(0, 8).map((product) => (
              <Card key={product.id} className="group overflow-hidden rounded-xl bg-white border border-amber-200/60 shadow-sm hover:shadow-lg transition-all">
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-muted cursor-pointer" onClick={() => navigate(`/fashion/product/${product.id}`)}>
                  <img src={product.mainImage} alt={product.name} className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105" loading="lazy" decoding="async" />
                  <div className="absolute top-3 left-3 flex flex-col gap-1">
                    <Badge className="bg-primary text-accent text-[10px] font-bold uppercase">{product.category}</Badge>
                    {product.isBestSeller && <Badge className="bg-amber-500 text-white text-[10px] font-bold">Best Seller</Badge>}
                    {product.isNewArrival && <Badge className="bg-emerald-600 text-white text-[10px] font-bold">New Arrival</Badge>}
                    {product.availability === "out_of_stock" && <Badge variant="destructive" className="text-[10px] font-bold">Out of Stock</Badge>}
                  </div>
                  {product.discountPercentage && product.discountPercentage > 0 ? (
                    <Badge className="absolute top-3 right-3 bg-emerald-600 text-white text-[10px] font-bold">
                      {product.discountPercentage}% OFF
                    </Badge>
                  ) : null}
                </div>
                <CardContent className="p-4">
                  <span className="text-[10px] font-bold text-accent uppercase tracking-wider block mb-1">{product.subcategory}</span>
                  <h3 onClick={() => navigate(`/fashion/product/${product.id}`)} className="font-display text-sm font-bold text-primary group-hover:text-accent line-clamp-1 cursor-pointer">{product.name}</h3>
                  <div className="mt-2 flex items-baseline space-x-2">
                    <span className="text-base font-bold text-primary">₹{(product.discountPrice || product.price).toLocaleString()}</span>
                    {product.discountPrice && <span className="text-xs text-muted-foreground line-through">₹{product.price.toLocaleString()}</span>}
                  </div>
                </CardContent>
                <div className="p-4 pt-0 grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleOpenEnquiry(product)} className="w-full text-xs font-semibold border-primary text-primary">Enquire</Button>
                  <Button size="sm" onClick={() => handleWhatsAppEnquiry(product)} className="w-full text-xs font-semibold bg-emerald-600 text-white flex items-center justify-center gap-1"><MessageCircle className="h-3.5 w-3.5" /><span>WhatsApp</span></Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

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

export default FashionLanding;
