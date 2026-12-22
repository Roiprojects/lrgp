import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Crown, Heart, Diamond } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";
import collectionNecklace from "@/assets/collection-necklace.jpg";
import collectionEarrings from "@/assets/collection-earrings.jpg";
import collectionBangles from "@/assets/collection-bangles.jpg";
import collectionRings from "@/assets/collection-rings.jpg";
import haaraImage from "@/assets/category-haara-updated.jpg";
import necklaceImage from "@/assets/category-necklace-updated.jpg";
import chokersImage from "@/assets/category-chokers-updated.jpg";
import bridalSetImage from "@/assets/category-bridal-set-updated.jpg";
import studsImage from "@/assets/category-studs-updated.jpg";
import chainImage from "@/assets/category-chain-updated.jpg";
import banglesImage from "@/assets/category-bangles-updated.jpg";
import pendantsImage from "@/assets/category-pendants-updated.jpg";
import braceletsImage from "@/assets/category-bracelets-updated.jpg";
import ringsImage from "@/assets/category-rings-updated.jpg";
import mangalsutraImage from "@/assets/category-mangalsutra-updated.jpg";
import silverImage from "@/assets/category-silver-updated.jpg";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url?: string;
  parent_id: string | null;
}

const DEFAULT_COLLECTIONS_CATEGORIES: Category[] = [
  { id: "cat-haara", name: "Haara", slug: "haara", description: "Traditional gold haara collections with intricate temple designs", parent_id: null },
  { id: "cat-necklace", name: "Necklace", slug: "necklace", description: "Elegant gold necklaces for every occasion", parent_id: null },
  { id: "cat-chokers", name: "Chokers", slug: "chokers", description: "Stunning choker necklaces in gold and diamond", parent_id: null },
  { id: "cat-bridal-set", name: "Bridal Set", slug: "bridal-set", description: "Complete bridal jewelry sets for your special day", parent_id: null },
  { id: "cat-studs", name: "Earrings & Studs", slug: "studs", description: "Beautiful earrings and studs in traditional & modern designs", parent_id: null },
  { id: "cat-chain", name: "Chains", slug: "chain", description: "Classic gold chains in various weights and patterns", parent_id: null },
  { id: "cat-bangles", name: "Bangles", slug: "bangles", description: "Exquisite gold bangles with detailed craftsmanship", parent_id: null },
  { id: "cat-pendants", name: "Pendants", slug: "pendants", description: "Divine and stylish gold pendants", parent_id: null },
  { id: "cat-bracelets", name: "Bracelets", slug: "bracelets", description: "Modern and traditional gold bracelets", parent_id: null },
  { id: "cat-rings", name: "Rings", slug: "rings", description: "Statement gold rings for women and men", parent_id: null },
  { id: "cat-mangalsutra", name: "Mangalsutra", slug: "mangalsutra", description: "Sacred mangalsutras in traditional and lightweight styles", parent_id: null },
  { id: "cat-925-silver", name: "925 Silver", slug: "925-silver", description: "Pure 925 sterling silver jewelry and articles", parent_id: null }
];

const Collections = () => {
  const [categories, setCategories] = useState<Category[]>(DEFAULT_COLLECTIONS_CATEGORIES);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
    return onDatabaseUpdated(['categories'], fetchCategories);
  }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name, slug, description, image_url, parent_id')
        .eq('is_active', true)
        .is('parent_id', null) // Get main categories only
        .order('sort_order', { ascending: true });

      if (!error && data && data.length > 0) {
        setCategories(data);
      } else {
        setCategories(DEFAULT_COLLECTIONS_CATEGORIES);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategories(DEFAULT_COLLECTIONS_CATEGORIES);
    } finally {
      setLoading(false);
    }
  };

  const getIconForCategory = (slug: string) => {
    const iconMap: { [key: string]: any } = {
      'haara': Crown,
      'necklace': Diamond,
      'bridal-set': Sparkles,
      'bangles': Heart,
      'studs': Diamond,
      'chain': Crown,
      'rings': Heart,
      '925-silver': Sparkles,
      'chokers': Diamond,
      'pendants': Heart,
      'bracelets': Crown,
      'mangalsutra': Sparkles
    };
    return iconMap[slug] || Diamond;
  };

  const getGradientForCategory = (index: number) => {
    const gradients = [
      { gradient: "from-rose-100 to-pink-50", hoverGradient: "hover:from-rose-200 hover:to-pink-100" },
      { gradient: "from-blue-100 to-indigo-50", hoverGradient: "hover:from-blue-200 hover:to-indigo-100" },
      { gradient: "from-amber-100 to-yellow-50", hoverGradient: "hover:from-amber-200 hover:to-yellow-100" },
      { gradient: "from-emerald-100 to-green-50", hoverGradient: "hover:from-emerald-200 hover:to-green-100" },
      { gradient: "from-purple-100 to-violet-50", hoverGradient: "hover:from-purple-200 hover:to-violet-100" },
      { gradient: "from-orange-100 to-amber-50", hoverGradient: "hover:from-orange-200 hover:to-amber-100" },
      { gradient: "from-pink-100 to-rose-50", hoverGradient: "hover:from-pink-200 hover:to-rose-100" },
      { gradient: "from-gray-100 to-slate-50", hoverGradient: "hover:from-gray-200 hover:to-slate-100" }
    ];
    return gradients[index % gradients.length];
  };

  const getImageForCategory = (category: Category) => {
    // Prioritize database image_url (admin-uploaded), then fall back to local images
    if (category.image_url && category.image_url.trim() !== '') {
      return category.image_url;
    }
    const imageMap: { [key: string]: string } = {
      'haara': haaraImage,
      'necklace': necklaceImage,
      'chokers': chokersImage,
      'bridal-set': bridalSetImage,
      'studs': studsImage,
      'chain': chainImage,
      'bangles': banglesImage,
      'pendants': pendantsImage,
      'bracelets': braceletsImage,
      'rings': ringsImage,
      'mangalsutra': mangalsutraImage,
      '925-silver': silverImage
    };
    
    return imageMap[category.slug] || "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=500&h=600&fit=crop";
  };

  return (
    <section className="py-12 md:py-16 lg:py-20 bg-gradient-hero relative overflow-hidden w-full">
      {/* Animated Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="grid grid-cols-6 md:grid-cols-8 gap-2 md:gap-4 transform rotate-12 scale-150">
            {Array.from({ length: 64 }).map((_, i) => (
              <div
                key={i}
                className="w-1 h-1 md:w-2 md:h-2 bg-accent rounded-full animate-pulse"
                style={{ animationDelay: `${i * 0.1}s` }}
              ></div>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 relative z-10 w-full">
        {/* Header Section */}
        <div className="text-center mb-12 md:mb-16 animate-slide-up">
          <div className="flex items-center justify-center mb-4 md:mb-6">
            <div className="w-8 md:w-16 h-px bg-gradient-gold"></div>
            <Sparkles className="h-4 w-4 md:h-6 md:w-6 text-accent mx-2 md:mx-4" />
            <div className="w-8 md:w-16 h-px bg-gradient-gold"></div>
          </div>
          
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-display font-bold text-primary mb-3 md:mb-4">
            Categories
          </h2>
          
          <p className="text-base md:text-lg lg:text-xl xl:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed px-4">
            Discover our curated collections designed to celebrate life's precious moments. 
            Each piece tells a story of craftsmanship, tradition, and timeless beauty.
          </p>
        </div>

        {/* Collections Grid - Fully Responsive */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-8 mb-8 md:mb-12 w-full">
          {loading ? (
            // Loading skeleton
            Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="group relative bg-gradient-to-br from-gray-100 to-gray-50 rounded-2xl md:rounded-3xl overflow-hidden shadow-elegant animate-pulse w-full"
              >
                <div className="relative overflow-hidden h-48 sm:h-56 md:h-64 bg-gray-200"></div>
                <div className="p-4 md:p-6">
                  <div className="h-6 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))
          ) : (
            categories.map((category, index) => {
              const IconComponent = getIconForCategory(category.slug);
              const gradientStyles = getGradientForCategory(index);
              
              return (
                <div
                  key={category.id}
                  className={`group relative bg-gradient-to-br ${gradientStyles.gradient} ${gradientStyles.hoverGradient} rounded-2xl md:rounded-3xl overflow-hidden shadow-elegant hover:shadow-gold transition-all duration-500 hover:scale-105 animate-scale-in w-full`}
                  style={{ animationDelay: `${index * 0.15}s` }}
                >
                  {/* Image Container - Responsive */}
                  <div className="relative overflow-hidden h-48 sm:h-56 md:h-64">
                    <img
                      src={getImageForCategory(category)}
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                    
                    {/* Icon Overlay - Responsive */}
                    <div className="absolute top-3 right-3 md:top-4 md:right-4 w-10 h-10 md:w-12 md:h-12 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg group-hover:bg-white group-hover:scale-110 transition-all duration-300">
                      <IconComponent className="h-4 w-4 md:h-6 md:w-6 text-primary" />
                    </div>
                  </div>

                  {/* Content - Responsive padding */}
                  <div className="p-4 md:p-6">
                    <h3 className="text-lg md:text-xl font-display font-semibold text-primary mb-2 group-hover:text-primary-glow transition-colors duration-300">
                      {category.name}
                    </h3>
                    <p className="text-sm md:text-base text-muted-foreground mb-3 md:mb-4 leading-relaxed">
                      {category.description || `Beautiful ${category.name.toLowerCase()} collection`}
                    </p>
                    
                    <Button 
                      variant="ghost" 
                      className="group-hover:bg-white group-hover:text-primary transition-all duration-300 p-0 h-auto font-semibold text-sm md:text-base"
                      asChild
                    >
                      <a href={`/shopping?category=${category.slug}`}>
                        Explore Collection
                        <ArrowRight className="ml-2 h-3 w-3 md:h-4 md:w-4 group-hover:translate-x-1 transition-transform duration-300" />
                      </a>
                    </Button>
                  </div>

                  {/* Shine Effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>
                </div>
              );
            })
          )}
        </div>

        {/* Call to Action - Responsive */}
        <div className="text-center animate-fade-up w-full">
          <Button 
            size="lg" 
            className="bg-gradient-luxury hover:bg-gradient-to-r hover:from-primary-glow hover:to-primary text-white font-semibold px-6 md:px-8 py-3 md:py-4 rounded-full shadow-elegant hover:shadow-gold transition-all duration-300 hover:scale-105 group text-sm md:text-base w-full sm:w-auto"
            asChild
          >
            <a href="/shopping">
              View All Collections
              <ArrowRight className="ml-2 h-4 w-4 md:h-5 md:w-5 group-hover:translate-x-1 transition-transform duration-300" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default Collections;