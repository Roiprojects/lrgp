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

interface MobileHomepageSub {
  sub: FashionSubcategory;
  parentName: string;
  parentSlug: string;
  imageUrl: string;
}

const MobileFashionCollections = () => {
  const navigate = useNavigate();
  const [collections, setCollections] = useState<FashionCategory[]>(FASHION_MAIN_COLLECTIONS);
  const [homepageSubcategories, setHomepageSubcategories] = useState<MobileHomepageSub[]>([]);

  const loadCollections = async () => {
    try {
      const [data, subs] = await Promise.all([
        fashionCmsService.getCategories(),
        fashionCmsService.getSubcategories(),
      ]);
      const activeCatsAll = (data || []).filter((c) => c.is_active !== false);
      const activeSubs = (subs || []).filter((s) => s.is_active !== false);

      const homepageCats = activeCatsAll
        .filter((c) => c.show_on_homepage !== false)
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
        .map((c) => ({
          ...c,
          gender: c.gender || "all",
          image_url: c.image_url || FASHION_MAIN_COLLECTIONS[0].image_url,
          banner_url: c.banner_url || c.image_url || "",
          description: c.description || "",
          subcategories: Array.isArray(c.subcategories)
            ? c.subcategories
            : typeof c.subcategories === "string"
            ? c.subcategories.split(",").map((s) => s.trim()).filter(Boolean)
            : [],
        }));

      const homeSubs: MobileHomepageSub[] = activeSubs
        .filter((s) => s.show_on_homepage === true)
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
        .map((sub) => {
          const parentCat = activeCatsAll.find((c) => subcategoryBelongsToCategory(sub, c));
          if (!parentCat) return null;
          return {
            sub,
            parentName: parentCat.name,
            parentSlug: parentCat.slug,
            imageUrl: sub.image_url || parentCat.image_url || FASHION_MAIN_COLLECTIONS[0].image_url,
          };
        })
        .filter((item): item is MobileHomepageSub => item !== null);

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
    <section className="py-10 bg-amber-50/30 border-y border-border/40">
      <div className="px-4">
        {/* Mobile Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="h-3 w-3 text-accent" />
            <span>New Department</span>
          </div>
          <h2 className="text-2xl font-display font-bold text-primary">
            FASHION & FAMILY
          </h2>
          <p className="text-xs text-muted-foreground font-body italic mt-1">
            "Style for Every Generation"
          </p>
        </div>

        {/* 2-Column Mobile Grid */}
        <div className="grid grid-cols-2 gap-3">
          {collections.map((col) => (
            <div
              key={col.id}
              onClick={() => navigate(`/fashion/${col.slug}`)}
              className="group relative cursor-pointer overflow-hidden rounded-xl bg-white border border-amber-200/60 shadow-sm flex flex-col h-48 active:scale-95 transition-transform"
            >
              <div className="relative h-2/3 w-full overflow-hidden bg-muted">
                <img
                  src={col.image_url}
                  alt={col.name}
                  className="h-full w-full object-cover object-top"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                {col.is_featured && (
                  <span className="absolute top-2 right-2 bg-primary/90 text-accent text-[9px] font-bold uppercase px-2 py-0.5 rounded-full">
                    Featured
                  </span>
                )}
              </div>
              <div className="p-3 flex-1 flex items-center justify-between bg-white">
                <span className="text-xs font-display font-bold text-primary truncate">
                  {col.name}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-accent flex-shrink-0" />
              </div>
            </div>
          ))}
        </div>

        {/* Mobile Homepage Subcategories Strip */}
        {homepageSubcategories.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-display font-bold text-primary mb-3">
              Shop by Subcategory
            </h3>
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
              {homepageSubcategories.map(({ sub, parentName, parentSlug, imageUrl }) => (
                <div
                  key={sub.id}
                  onClick={() => navigate(`/fashion/${parentSlug}/${encodeURIComponent(sub.slug)}`)}
                  className="flex-shrink-0 w-36 rounded-xl overflow-hidden bg-white border border-amber-200/60 shadow-sm active:scale-95 transition-transform cursor-pointer"
                >
                  <div className="relative h-24 w-full bg-muted overflow-hidden">
                    <img
                      src={imageUrl}
                      alt={sub.name}
                      className="h-full w-full object-cover object-top"
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="absolute top-1.5 left-1.5 bg-white/90 text-primary text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full">
                      {parentName}
                    </span>
                  </div>
                  <div className="p-2 flex items-center justify-between gap-1">
                    <span className="text-[11px] font-display font-bold text-primary truncate">
                      {sub.name}
                    </span>
                    <ArrowRight className="h-3 w-3 text-accent flex-shrink-0" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mobile View All */}
        <div className="mt-6 text-center">
          <Button
            size="sm"
            onClick={() => navigate("/fashion")}
            className="w-full bg-primary text-primary-foreground text-xs font-semibold py-5 rounded-lg shadow-md"
          >
            <span>Browse Fashion & Family</span>
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default MobileFashionCollections;
