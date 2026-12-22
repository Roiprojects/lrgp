import { Button } from "@/components/ui/button";
import { ArrowRight, Star } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";
import { DEFAULT_JEWELRY_PRODUCTS } from "@/data/jewelryData";

interface Product {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  price: number | null;
  weight: string | null;
  main_image: string | null;
  image_url?: string | null;
  features: string[] | null;
}

const DEFAULT_NEW_ARRIVALS: Product[] = DEFAULT_JEWELRY_PRODUCTS.slice(3, 9).map(p => ({
  id: p.id,
  name: p.name,
  slug: p.slug,
  short_description: p.short_description || p.description,
  price: p.price,
  weight: p.weight || null,
  main_image: p.main_image || p.image_url,
  image_url: p.image_url,
  features: p.features || []
}));

const NewArrivals = () => {
  const [products, setProducts] = useState<Product[]>(DEFAULT_NEW_ARRIVALS);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('is_active', true)
          .order('created_at', { ascending: false })
          .limit(6);

        if (!error && data && data.length > 0) {
          setProducts(data);
        }
      } catch (error) {
        console.error('Error fetching new arrivals:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
    return onDatabaseUpdated(['products'], fetchProducts);
  }, []);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);
  };

  return (
    <section className="py-12 md:py-20 bg-gradient-to-br from-primary/5 via-background to-accent/5 relative overflow-hidden w-full">
      <div className="container mx-auto px-4 relative z-10 w-full">
        <div className="text-center mb-10 md:mb-14">
          <div className="flex items-center justify-center mb-4">
            <div className="w-10 md:w-16 h-px bg-gradient-gold" />
            <Star className="h-5 w-5 md:h-6 md:w-6 text-accent mx-3" />
            <div className="w-10 md:w-16 h-px bg-gradient-gold" />
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold text-primary mb-3">
            New Arrivals
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            The latest additions to our premium jewelry collection
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-8 mb-8 md:mb-12 w-full">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-3xl overflow-hidden bg-card animate-pulse border border-border/30">
                  <div className="aspect-[3/4] bg-muted" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 bg-muted rounded w-2/3" />
                    <div className="h-4 bg-muted rounded w-1/3" />
                  </div>
                </div>
              ))
            : products.map((product, index) => (
                <div
                  key={product.id}
                  onClick={() => navigate(`/product-detail?id=${product.id}`)}
                  className="group relative bg-card rounded-3xl overflow-hidden shadow-elegant hover:shadow-gold transition-all duration-500 cursor-pointer border border-border/30 hover:border-primary/30 animate-scale-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="relative aspect-square md:aspect-[3/4] overflow-hidden">
                    <img
                      src={product.main_image || (product as any).image_url || 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=500&h=667&fit=crop'}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=500&h=667&fit=crop';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                    
                    <div className="absolute top-2 left-2 md:top-3 md:left-3 bg-accent text-accent-foreground text-[10px] md:text-xs font-bold px-2 md:px-3 py-0.5 md:py-1 rounded-full">
                      NEW
                    </div>

                    <div className="absolute bottom-0 left-0 right-0 p-2 md:p-6">
                      <h3 className="text-sm md:text-xl font-display font-bold text-white mb-0.5 md:mb-1 line-clamp-1">
                        {product.name}
                      </h3>
                      {product.short_description && (
                        <p className="text-[10px] md:text-sm text-white/80 mb-1 md:mb-2 line-clamp-1 md:line-clamp-2 hidden md:block">
                          {product.short_description}
                        </p>
                      )}
                      {Number(product.price) > 0 && (
                        <div className="flex items-center justify-between">
                          <span className="text-xs md:text-lg font-bold text-white">
                            {formatPrice(Number(product.price))}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
                </div>
              ))}
        </div>

        <div className="text-center">
          <Button
            size="lg"
            variant="outline"
            className="border-primary text-primary hover:bg-primary hover:text-primary-foreground font-semibold px-8 py-4 rounded-full transition-all duration-300 hover:scale-105 group"
            onClick={() => navigate('/shopping')}
          >
            Explore All Products
            <ArrowRight className="ml-2 h-4 w-4 md:h-5 md:w-5 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default NewArrivals;
