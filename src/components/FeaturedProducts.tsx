import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, ShoppingBag } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";
import { DEFAULT_JEWELRY_PRODUCTS } from "@/data/jewelryData";

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  price: number | null;
  weight: string | null;
  main_image: string | null;
  image_url?: string | null;
  features: string[] | null;
  is_featured: boolean;
}

const DEFAULT_FEATURED: Product[] = DEFAULT_JEWELRY_PRODUCTS.filter(p => p.is_featured).slice(0, 8).map(p => ({
  id: p.id,
  name: p.name,
  slug: p.slug,
  description: p.description,
  short_description: p.short_description || p.description,
  price: p.price,
  weight: p.weight || null,
  main_image: p.main_image || p.image_url,
  image_url: p.image_url,
  features: p.features || [],
  is_featured: p.is_featured
}));

const FeaturedProducts = () => {
  const [products, setProducts] = useState<Product[]>(DEFAULT_FEATURED);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true })
          .limit(8);

        if (!error && data && data.length > 0) {
          setProducts(data);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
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
    <section className="py-12 md:py-20 bg-background relative overflow-hidden w-full">
      <div className="absolute inset-0 opacity-[0.02]">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, hsl(var(--primary)) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }} />
      </div>

      <div className="container mx-auto px-4 relative z-10 w-full">
        <div className="text-center mb-10 md:mb-14">
          <div className="flex items-center justify-center mb-4">
            <div className="w-10 md:w-16 h-px bg-gradient-gold" />
            <ShoppingBag className="h-5 w-5 md:h-6 md:w-6 text-primary mx-3" />
            <div className="w-10 md:w-16 h-px bg-gradient-gold" />
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold text-primary mb-3">
            Our Exquisite Collection
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            Handcrafted jewelry pieces that blend tradition with modern elegance
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 mb-8 md:mb-12 w-full">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden bg-muted animate-pulse">
                  <div className="aspect-square bg-muted-foreground/10" />
                  <div className="p-3 md:p-4 space-y-2">
                    <div className="h-4 bg-muted-foreground/10 rounded w-3/4" />
                    <div className="h-3 bg-muted-foreground/10 rounded w-1/2" />
                  </div>
                </div>
              ))
            : products.map((product, index) => (
                <div
                  key={product.id}
                  onClick={() => navigate(`/product-detail?id=${product.id}`)}
                  className="group relative bg-card rounded-2xl overflow-hidden shadow-sm hover:shadow-elegant transition-all duration-500 cursor-pointer border border-border/50 hover:border-primary/20 animate-scale-in"
                  style={{ animationDelay: `${index * 0.08}s` }}
                >
                  <div className="relative aspect-square overflow-hidden bg-muted">
                    <img
                      src={product.main_image || product.image_url || 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400&h=400&fit=crop'}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400&h=400&fit=crop';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    {product.is_featured && (
                      <span className="absolute top-2 left-2 bg-primary text-primary-foreground text-[10px] md:text-xs font-semibold px-2 py-0.5 rounded-full">
                        Featured
                      </span>
                    )}
                    <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="bg-primary text-primary-foreground rounded-full p-2">
                        <ArrowRight className="h-3 w-3 md:h-4 md:w-4" />
                      </div>
                    </div>
                  </div>

                  <div className="p-3 md:p-4">
                    <h3 className="text-sm md:text-base font-display font-semibold text-foreground mb-1 line-clamp-1 group-hover:text-primary transition-colors">
                      {product.name}
                    </h3>
                    {product.weight && (
                      <p className="text-[11px] md:text-xs text-muted-foreground mb-1">{product.weight}</p>
                    )}
                    {Number(product.price) > 0 && (
                      <p className="text-sm md:text-base font-bold text-primary">
                        {formatPrice(Number(product.price))}
                      </p>
                    )}
                    {product.features && product.features.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {product.features.slice(0, 2).map((f, i) => (
                          <span key={i} className="text-[10px] md:text-xs bg-secondary text-secondary-foreground px-1.5 py-0.5 rounded">
                            {f}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
        </div>

        <div className="text-center">
          <Button
            size="lg"
            className="bg-gradient-luxury hover:opacity-90 text-white font-semibold px-8 py-4 rounded-full shadow-elegant hover:shadow-gold transition-all duration-300 hover:scale-105 group"
            onClick={() => navigate('/shopping')}
          >
            View All Products
            <ArrowRight className="ml-2 h-4 w-4 md:h-5 md:w-5 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
