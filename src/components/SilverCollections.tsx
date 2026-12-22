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

const SilverCollections = () => {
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
    <section className="py-16 bg-gradient-to-br from-background to-muted/20">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-sm font-medium text-primary uppercase tracking-wide">
              Premium Collection
            </span>
          </div>
          <h2 className="text-4xl font-bold mb-4">Silver Articles Collection</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Discover our exquisite range of silver articles, crafted with precision and elegance. 

            From traditional designs to contemporary styles.
          </p>
        </div>

        {/* Category Tabs */}
        <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
          <TabsList className="grid w-full grid-cols-1 md:grid-cols-4 lg:grid-cols-7 h-auto p-1 mb-8">
            <TabsTrigger value="all" className="px-4 py-2">All Silver</TabsTrigger>
            {categories.map((category) => (
              <TabsTrigger 
                key={category.id} 
                value={category.slug}
                className="px-4 py-2"
              >
                {category.name}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="all" className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {getFilteredProducts("all").map((product) => (
                <Card
                  key={product.id}
                  className="group cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border-0 shadow-md"
                  onClick={() => handleProductClick(product)}
                >
                  <div className="aspect-square overflow-hidden rounded-t-lg relative">
                    <img
                      src={product.main_image || (product as any).image_url || "/assets/category-silver-bright.jpg"}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.src = "/assets/category-silver-bright.jpg";
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="absolute bottom-4 left-4 right-4 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 opacity-0 group-hover:opacity-100">
                      <Button size="sm" className="w-full">
                        View Details
                      </Button>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <div className="space-y-2">
                      <h3 className="font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {product.short_description}
                      </p>
                      
                        {product.silver_categories && (
                          <Badge variant="secondary" className="text-xs">
                            {product.silver_categories.name}
                          </Badge>
                        )}
                      
                      <div className="text-xs text-muted-foreground">
                        {product.weight} • {product.purity}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <div className="text-center">
              <Button onClick={handleViewAll} size="lg" className="gap-2">
                View All Silver Products
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </TabsContent>

          {categories.map((category) => (
            <TabsContent key={category.id} value={category.slug} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {getFilteredProducts(category.slug).map((product) => (
                  <Card
                    key={product.id}
                    className="group cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border-0 shadow-md"
                    onClick={() => handleProductClick(product)}
                  >
                    <div className="aspect-square overflow-hidden rounded-t-lg relative">
                      <img
                        src={product.main_image || (product as any).image_url || "/placeholder.svg"}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        loading="lazy"
                        decoding="async"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div className="absolute bottom-4 left-4 right-4 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 opacity-0 group-hover:opacity-100">
                        <Button size="sm" className="w-full">
                          View Details
                        </Button>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <h3 className="font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                          {product.name}
                        </h3>
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {product.short_description}
                        </p>
                        
                        <Badge variant="secondary" className="text-xs">
                          {category.name}
                        </Badge>
                        
                        <div className="text-xs text-muted-foreground">
                          {product.weight} • {product.purity}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              
              <div className="text-center">
                <Button 
                  onClick={() => handleCategoryView(category.slug)} 
                  size="lg" 
                  className="gap-2"
                >
                  View All {category.name}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
};

export default SilverCollections;