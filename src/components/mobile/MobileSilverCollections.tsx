import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, Sparkles } from "lucide-react";
import { DEFAULT_SILVER_CATEGORIES, DEFAULT_SILVER_PRODUCTS } from "@/data/silverData";

interface SilverCategory {
  id: string;
  name: string;
  slug: string;
}

interface SilverProduct {
  id: string;
  name: string;
  slug: string;
  short_description: string;
  price: number;
  weight: string;
  purity: string;
  main_image: string;
  silver_category_id: string;
  silver_categories?: SilverCategory;
}

const MobileSilverCollections = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<SilverProduct[]>(DEFAULT_SILVER_PRODUCTS as unknown as SilverProduct[]);
  const [categories, setCategories] = useState<SilverCategory[]>(DEFAULT_SILVER_CATEGORIES as unknown as SilverCategory[]);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("all");

  useEffect(() => {
    fetchData();
    return onDatabaseUpdated(['silver_categories', 'silver_products'], fetchData);
  }, []);

  const fetchData = async () => {
    try {
      // Fetch categories
      const { data: categoriesData, error: categoriesError } = await supabase
        .from("silver_categories")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .limit(6);

      if (categoriesError) throw categoriesError;
      if (categoriesData && categoriesData.length > 0) {
        setCategories(categoriesData);
      }

      // Fetch featured products
      const { data: productsData, error: productsError } = await supabase
        .from("silver_products")
        .select(`
          *,
          silver_categories (
            id,
            name,
            slug
          )
        `)
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .limit(12);

      if (productsError) throw productsError;
      if (productsData && productsData.length > 0) {
        setProducts(productsData);
      }
    } catch (error) {
      console.error("Error fetching silver data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredProducts = (categorySlug: string) => {
    if (categorySlug === "all") {
      return products.slice(0, 8);
    }
    return products.filter(product => 
      product.silver_categories?.slug === categorySlug
    ).slice(0, 4);
  };

  const handleProductClick = (product: SilverProduct) => {
    navigate(`/silver/${product.slug}`);
  };

  const handleViewAll = () => {
    navigate("/silver");
  };

  const handleCategoryView = (categorySlug: string) => {
    navigate(`/silver?category=${categorySlug}`);
  };

  return (
    <section className="py-8 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="text-xs font-medium text-primary uppercase tracking-wide">
              Premium Collection
            </span>
          </div>
          <h2 className="text-2xl font-bold mb-2">Silver Jewelry</h2>
          <p className="text-sm text-muted-foreground">
            Exquisite silver jewelry collection
          </p>
        </div>

        {/* Category Tabs */}
        <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 h-auto p-1 mb-6">
            <TabsTrigger value="all" className="px-2 py-1 text-xs">All</TabsTrigger>
            {categories.map((category) => (
              <TabsTrigger 
                key={category.id} 
                value={category.slug}
                className="px-2 py-1 text-xs"
              >
                {category.name}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {getFilteredProducts("all").map((product) => (
                <Card
                  key={product.id}
                  className="cursor-pointer transition-all duration-300 hover:shadow-lg border-0 shadow-sm"
                  onClick={() => handleProductClick(product)}
                >
                  <div className="aspect-square overflow-hidden rounded-t-lg">
                    <img
                      src={product.main_image || (product as any).image_url || "/placeholder.svg"}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.src = "/placeholder.svg";
                      }}
                    />
                  </div>
                  <CardContent className="p-3">
                    <div className="space-y-1">
                      <h3 className="font-semibold text-sm line-clamp-1">
                        {product.name}
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {product.short_description}
                      </p>
                      
                        {product.silver_categories && (
                          <Badge variant="secondary" className="text-xs px-1 py-0">
                            {product.silver_categories.name}
                          </Badge>
                        )}
                      
                      <div className="text-xs text-muted-foreground">
                        {product.weight}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <div className="text-center pt-2">
              <Button onClick={handleViewAll} size="sm" variant="outline" className="gap-2">
                View All Silver
                <ArrowRight className="h-3 w-3" />
              </Button>
            </div>
          </TabsContent>

          {categories.map((category) => (
            <TabsContent key={category.id} value={category.slug} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {getFilteredProducts(category.slug).map((product) => (
                  <Card
                    key={product.id}
                    className="cursor-pointer transition-all duration-300 hover:shadow-lg border-0 shadow-sm"
                    onClick={() => handleProductClick(product)}
                  >
                    <div className="aspect-square overflow-hidden rounded-t-lg">
                      <img
                        src={product.main_image || (product as any).image_url || "/placeholder.svg"}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.src = "/placeholder.svg";
                        }}
                      />
                    </div>
                    <CardContent className="p-3">
                      <div className="space-y-1">
                        <h3 className="font-semibold text-sm line-clamp-1">
                          {product.name}
                        </h3>
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {product.short_description}
                        </p>
                        
                        <Badge variant="secondary" className="text-xs px-1 py-0">
                          {category.name}
                        </Badge>
                        
                        <div className="text-xs text-muted-foreground">
                          {product.weight}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              
              <div className="text-center pt-2">
                <Button 
                  onClick={() => handleCategoryView(category.slug)} 
                  size="sm" 
                  variant="outline"
                  className="gap-2"
                >
                  View All {category.name}
                  <ArrowRight className="h-3 w-3" />
                </Button>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
};

export default MobileSilverCollections;