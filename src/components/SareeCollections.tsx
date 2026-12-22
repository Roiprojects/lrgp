import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

// Import saree product images
import sareeBaranasi1 from "@/assets/saree-prod-banarasi-1.jpg";
import sareeBaranasi2 from "@/assets/saree-prod-banarasi-2.jpg";
import sareeKanchi1 from "@/assets/saree-prod-kanchi-1.jpg";
import sareeKanchi2 from "@/assets/saree-prod-kanchi-2.jpg";
import sareeMysore1 from "@/assets/saree-prod-mysore-1.jpg";
import sareeMysore2 from "@/assets/saree-prod-mysore-2.jpg";
import sareePatola1 from "@/assets/saree-prod-patola-1.jpg";
import sareePatola2 from "@/assets/saree-prod-patola-2.jpg";
import sareeCotton1 from "@/assets/saree-prod-cotton-1.jpg";
import sareeCotton2 from "@/assets/saree-prod-cotton-2.jpg";
import sareeDesigner1 from "@/assets/saree-prod-designer-1.jpg";
import sareeDesigner2 from "@/assets/saree-prod-designer-2.jpg";
import sareeFancy1 from "@/assets/saree-prod-fancy-1.jpg";
import sareeFancy2 from "@/assets/saree-prod-fancy-2.jpg";
import sareeSemiKanchi1 from "@/assets/saree-prod-semikanchi-1.jpg";
import sareeSemiKanchi2 from "@/assets/saree-prod-semikanchi-2.jpg";
import sareeSemiMysore1 from "@/assets/saree-prod-semimysore-1.jpg";
import sareeSemiMysore2 from "@/assets/saree-prod-semimysore-2.jpg";
import sareePureSilk1 from "@/assets/saree-prod-puresilk-1.jpg";
import sareePureSilk2 from "@/assets/saree-prod-puresilk-2.jpg";
import sareeGeorgette1 from "@/assets/saree-prod-georgette-1.jpg";
import sareeGeorgette2 from "@/assets/saree-prod-georgette-2.jpg";
import sareeChettinad1 from "@/assets/saree-prod-chettinad-1.jpg";
import sareeChettinad2 from "@/assets/saree-prod-chettinad-2.jpg";

const sareeProductImageMap: Record<string, string> = {
  "royal-banarasi-bridal": sareeBaranasi1,
  "gold-tissue-banarasi": sareeBaranasi2,
  "purple-kanchi-silk": sareeKanchi1,
  "maroon-kanchi-pattu": sareeKanchi2,
  "royal-blue-mysore-silk": sareeMysore1,
  "green-mysore-crepe": sareeMysore2,
  "green-patola-silk": sareePatola1,
  "red-rajkot-patola": sareePatola2,
  "peach-cotton-handloom": sareeCotton1,
  "white-khadi-cotton": sareeCotton2,
  "golden-designer-party": sareeDesigner1,
  "black-sequin-designer": sareeDesigner2,
  "purple-fancy-silk": sareeFancy1,
  "pink-fancy-saree": sareeFancy2,
  "maroon-semi-kanchivaram": sareeSemiKanchi1,
  "green-semi-kanchivaram": sareeSemiKanchi2,
  "pink-semi-mysore-silk": sareeSemiMysore1,
  "yellow-semi-mysore-silk": sareeSemiMysore2,
  "navy-pure-silk": sareePureSilk1,
  "wine-pure-silk": sareePureSilk2,
  "red-georgette-saree": sareeGeorgette1,
  "black-georgette-saree": sareeGeorgette2,
  "blue-chettinad-cotton": sareeChettinad1,
  "brown-chettinad-cotton": sareeChettinad2,
};

import { DEFAULT_SAREE_PRODUCTS } from "@/data/sareeData";

interface SareeProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  short_description: string;
  price: number;
  fabric: string;
  color: string;
  main_image: string;
  is_featured: boolean;
}

const DEFAULT_FEATURED = DEFAULT_SAREE_PRODUCTS.filter(p => p.is_featured).slice(0, 6);

const SareeCollections = () => {
  const [sareeProducts, setSareeProducts] = useState<SareeProduct[]>(DEFAULT_FEATURED);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSareeProducts();
    return onDatabaseUpdated(['saree_products', 'saree_categories'], fetchSareeProducts);
  }, []);

  const fetchSareeProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('saree_products')
        .select('*')
        .eq('is_active', true)
        .eq('is_featured', true)
        .order('sort_order', { ascending: true })
        .limit(6);

      if (!error && data && data.length > 0) {
        setSareeProducts(data);
      }
    } catch (error) {
      console.error('Error fetching saree products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProductClick = (productSlug: string) => {
    navigate(`/sarees/${productSlug}`);
  };

  const getGradientForProduct = (index: number) => {
    const gradients = [
      { gradient: "from-rose-100 to-pink-50", hoverGradient: "hover:from-rose-200 hover:to-pink-100" },
      { gradient: "from-purple-100 to-violet-50", hoverGradient: "hover:from-purple-200 hover:to-violet-100" },
      { gradient: "from-emerald-100 to-green-50", hoverGradient: "hover:from-emerald-200 hover:to-green-100" },
      { gradient: "from-amber-100 to-yellow-50", hoverGradient: "hover:from-amber-200 hover:to-yellow-100" },
      { gradient: "from-blue-100 to-indigo-50", hoverGradient: "hover:from-blue-200 hover:to-indigo-100" },
      { gradient: "from-orange-100 to-amber-50", hoverGradient: "hover:from-orange-200 hover:to-amber-100" }
    ];
    return gradients[index % gradients.length];
  };

  if (!sareeProducts.length && !loading) {
    return null;
  }

  return (
    <section className="py-12 md:py-16 lg:py-20 bg-gradient-to-br from-primary/5 to-accent/5 relative overflow-hidden w-full">
      {/* Animated Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="grid grid-cols-6 md:grid-cols-8 gap-2 md:gap-4 transform rotate-12 scale-150">
            {Array.from({ length: 48 }).map((_, i) => (
              <div
                key={i}
                className="w-1 h-1 md:w-2 md:h-2 bg-primary rounded-full animate-pulse"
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
            <Sparkles className="h-4 w-4 md:h-6 md:w-6 text-primary mx-2 md:mx-4" />
            <div className="w-8 md:w-16 h-px bg-gradient-gold"></div>
          </div>
          
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-display font-bold text-primary mb-3 md:mb-4">
            Featured Sarees
          </h2>
          
          <p className="text-base md:text-lg lg:text-xl xl:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed px-4">
            Discover our exquisite collection of traditional and contemporary sarees,
            crafted with the finest fabrics and intricate designs.
          </p>
        </div>

        {/* Saree Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8 mb-8 md:mb-12 w-full">
          {loading ? (
            // Loading skeleton
            Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="group relative bg-gradient-to-br from-gray-100 to-gray-50 rounded-2xl md:rounded-3xl overflow-hidden shadow-elegant animate-pulse w-full"
              >
                <div className="relative overflow-hidden aspect-[3/4] bg-gray-200"></div>
                <div className="p-4 md:p-6">
                  <div className="h-6 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))
          ) : (
            sareeProducts.map((product, index) => {
              const gradientStyles = getGradientForProduct(index);
              
              return (
                <div
                  key={product.id}
                  onClick={() => handleProductClick(product.slug)}
                  className={`group relative bg-gradient-to-br ${gradientStyles.gradient} ${gradientStyles.hoverGradient} rounded-2xl md:rounded-3xl overflow-hidden shadow-elegant hover:shadow-gold transition-all duration-500 hover:scale-105 animate-scale-in cursor-pointer w-full`}
                  style={{ animationDelay: `${index * 0.15}s` }}
                >
                  {/* Image Container */}
                  <div className="relative overflow-hidden aspect-[3/4]">
                    <img
                      src={
                        (!product.main_image || product.main_image.includes('hjrzowmafdovwraujurj'))
                          ? (sareeProductImageMap[product.slug] || sareeBaranasi1)
                          : product.main_image
                      }
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.src = sareeProductImageMap[product.slug] || sareeBaranasi1;
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                  </div>

                  {/* Content */}
                  <div className="p-4 md:p-6">
                    <h3 className="text-lg md:text-xl font-display font-semibold text-primary mb-2 group-hover:text-primary-glow transition-colors duration-300 line-clamp-1">
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-2 mb-2 text-xs md:text-sm text-muted-foreground">
                      <span>{product.fabric}</span>
                      <span>•</span>
                      <span>{product.color}</span>
                    </div>
                    <p className="text-sm md:text-base text-muted-foreground mb-3 md:mb-4 leading-relaxed line-clamp-2">
                      {product.short_description || product.description}
                    </p>
                    
                    <Button 
                      variant="ghost" 
                      className="group-hover:bg-white group-hover:text-primary transition-all duration-300 p-0 h-auto font-semibold text-sm md:text-base"
                    >
                      View Details
                      <ArrowRight className="ml-2 h-3 w-3 md:h-4 md:w-4 group-hover:translate-x-1 transition-transform duration-300" />
                    </Button>
                  </div>

                  {/* Shine Effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>
                </div>
              );
            })
          )}
        </div>

        {/* Call to Action */}
        <div className="text-center animate-fade-up w-full">
          <Button 
            size="lg" 
            className="bg-gradient-luxury hover:bg-gradient-to-r hover:from-primary-glow hover:to-primary text-white font-semibold px-6 md:px-8 py-3 md:py-4 rounded-full shadow-elegant hover:shadow-gold transition-all duration-300 hover:scale-105 group text-sm md:text-base w-full sm:w-auto"
            onClick={() => navigate('/sarees')}
          >
            View All Sarees
            <ArrowRight className="ml-2 h-4 w-4 md:h-5 md:w-5 group-hover:translate-x-1 transition-transform duration-300" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default SareeCollections;