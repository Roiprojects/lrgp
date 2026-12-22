import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { FASHION_MAIN_COLLECTIONS, FashionCategory } from "@/data/fashionData";
import {
  fashionCmsService,
  FashionSubcategory,
  subcategoryBelongsToCategory,
  onFashionCmsUpdated,
} from "@/services/fashionCmsService";

interface HomepageSubcategoryCard {
  sub: FashionSubcategory;
  parentName: string;
  parentSlug: string;
  imageUrl: string;
}

const FashionCollections = () => {
  const navigate = useNavigate();
  const [collections, setCollections] = useState<FashionCategory[]>(FASHION_MAIN_COLLECTIONS);
  const [homepageSubcategories, setHomepageSubcategories] = useState<HomepageSubcategoryCard[]>([]);

  const loadCollections = async () => {
    try {
      const [cats, subs] = await Promise.all([
        fashionCmsService.getCategories(),
        fashionCmsService.getSubcategories(),
      ]);

      const activeCatsAll = (cats || []).filter((c) => c.is_active !== false);
      const activeSubs = (subs || []).filter((s) => s.is_active !== false);
      const homepageCats = activeCatsAll
        .filter((c) => c.show_on_homepage !== false)
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
        .map((c) => {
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

      const homeSubs: HomepageSubcategoryCard[] = activeSubs
        .filter((s) => s.show_on_homepage === true)
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
        .map((sub) => {
          const parentCat = activeCatsAll.find((c) => subcategoryBelongsToCategory(sub, c));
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
        .filter((item): item is HomepageSubcategoryCard => item !== null);

      setCollections(homepageCats);
      setHomepageSubcategories(homeSubs);
    } catch {
      setCollections(FASHION_MAIN_COLLECTIONS);
      setHomepageSubcategories([]);
    }
  };

  useEffect(() => {
    loadCollections();
    return onFashionCmsUpdated(loadCollections);
  }, []);

  if (collections.length === 0) return null;

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-amber-50/40 via-background to-amber-50/20 border-y border-border/50">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-widest mb-4">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            <span>New Department</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-display font-bold text-primary tracking-tight mb-4">
            FASHION & FAMILY
          </h2>
          <p className="text-base md:text-lg text-muted-foreground font-body italic max-w-xl mx-auto">
            "Style for Every Generation"
          </p>
          <div className="w-24 h-1 bg-gradient-to-r from-transparent via-accent to-transparent mx-auto mt-6 rounded-full" />
        </div>

        {/* Dynamic Collection Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {collections.map((col) => (
            <div
              key={col.id}
              onClick={() => navigate(`/fashion/${col.slug}`)}
              className="group relative cursor-pointer overflow-hidden rounded-2xl bg-white border border-amber-200/70 shadow-sm hover:shadow-xl hover:border-primary/50 transition-all duration-500 flex flex-col h-[380px]"
            >
              {/* Image Container */}
              <div className="relative h-2/3 w-full overflow-hidden bg-muted">
                <img
                  src={col.image_url}
                  alt={col.name}
                  className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />
                <span className="absolute top-4 right-4 bg-primary/90 text-accent text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full border border-accent/40 backdrop-blur-sm">
                  {col.is_featured ? "Featured" : col.offer_badge || "Collection"}
                </span>
              </div>

              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col justify-between bg-gradient-to-b from-white to-amber-50/30">
                <div>
                  <h3 className="text-xl font-display font-bold text-primary group-hover:text-accent transition-colors flex items-center justify-between">
                    <span>{col.name}</span>
                    <ArrowRight className="h-5 w-5 text-accent opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                  </h3>
                  <p className="text-xs text-muted-foreground font-body mt-2 line-clamp-2 leading-relaxed">
                    {col.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-amber-100/60 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-primary/80 uppercase tracking-wider truncate mr-2">
                    {col.subcategories.slice(0, 3).join(" • ") || col.name}
                  </span>
                  <span className="text-xs font-bold text-accent group-hover:underline whitespace-nowrap">
                    Explore →
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Homepage Subcategories Spotlight (Dynamic, respects show_on_homepage & is_featured) */}
        {homepageSubcategories.length > 0 && (
          <div className="mt-12 md:mt-16">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-accent">
                  Curated Picks
                </span>
                <h3 className="text-xl md:text-2xl font-display font-bold text-primary">
                  Shop by Fashion Subcategory
                </h3>
              </div>
              <button
                onClick={() => navigate("/fashion")}
                className="text-xs font-bold text-primary hover:text-accent uppercase tracking-wider inline-flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {homepageSubcategories.map(({ sub, parentName, parentSlug, imageUrl }) => (
                <div
                  key={sub.id}
                  onClick={() => navigate(`/fashion/${parentSlug}/${encodeURIComponent(sub.slug)}`)}
                  className="group cursor-pointer overflow-hidden rounded-xl bg-white border border-amber-200/70 shadow-sm hover:shadow-lg hover:border-primary/50 transition-all flex flex-col"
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
                    <span className="absolute top-2.5 left-2.5 bg-white/90 text-primary text-[10px] font-bold uppercase px-2 py-0.5 rounded-full">
                      {parentName}
                    </span>
                    {sub.is_featured && (
                      <span className="absolute top-2.5 right-2.5 bg-primary/90 text-accent text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border border-accent/40">
                        Featured
                      </span>
                    )}
                  </div>
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-display font-bold text-sm text-primary group-hover:text-accent transition-colors truncate">
                        {sub.name}
                      </h4>
                      {sub.description && (
                        <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                          {sub.description}
                        </p>
                      )}
                    </div>
                    <ArrowRight className="h-4 w-4 text-accent flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* View All Button */}
        <div className="text-center mt-12 md:mt-16">
          <Button
            size="lg"
            onClick={() => navigate("/fashion")}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 rounded-full shadow-luxury text-sm font-semibold tracking-wider uppercase group"
          >
            <span>Explore All Fashion & Family</span>
            <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FashionCollections;
