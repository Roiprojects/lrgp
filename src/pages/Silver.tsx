import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import ChatGPTWidget from "@/components/ChatGPTWidget";
import PageBanner from "@/components/PageBanner";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Filter, Grid, X } from "lucide-react";
import silverBanner from "@/assets/silver-banner-bright.jpg";
import { useIsMobile } from "@/hooks/use-mobile";
import MobileSilverCollections from "@/components/mobile/MobileSilverCollections";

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

const INITIAL_SILVER_PRODS: SilverProduct[] = DEFAULT_SILVER_PRODUCTS.map(p => ({
  id: p.id,
  name: p.name,
  slug: p.slug,
  short_description: p.short_description,
  price: p.price,
  weight: `${p.weight_g}g`,
  purity: p.purity,
  main_image: p.main_image,
  silver_category_id: p.category_id,
  silver_categories: DEFAULT_SILVER_CATEGORIES.find(c => c.id === p.category_id)
}));

const Silver = () => {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();
  
  const [products, setProducts] = useState<SilverProduct[]>(INITIAL_SILVER_PRODS);
  const [categories, setCategories] = useState<SilverCategory[]>(DEFAULT_SILVER_CATEGORIES);
  const [loading, setLoading] = useState(false);
  const [filteredProducts, setFilteredProducts] = useState<SilverProduct[]>(INITIAL_SILVER_PRODS);
  
  // Filter states
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 20000]);
  const [maxPrice, setMaxPrice] = useState<number>(20000);

  // Get initial filters from URL
  useEffect(() => {
    const categoryParam = searchParams.get("category");
    if (categoryParam && categoryParam !== "all") {
      setSelectedCategory(categoryParam);
    }
  }, [searchParams]);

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
        .order("sort_order", { ascending: true });

      if (!categoriesError && categoriesData && categoriesData.length > 0) {
        setCategories(categoriesData);
      }

      // Fetch products with categories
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
        .order("sort_order", { ascending: true });

      if (!productsError && productsData && productsData.length > 0) {
        setProducts(productsData);
        const prices = productsData.map((p: any) => p.price || 0);
        const max = Math.max(...prices);
        if (max > 0) {
          setMaxPrice(max);
          setPriceRange([0, max]);
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Apply filters
  useEffect(() => {
    let filtered = products;

    // Category filter
    if (selectedCategory !== "all") {
      filtered = filtered.filter(product => 
        product.silver_categories?.slug === selectedCategory
      );
    }

    // Price filter
    filtered = filtered.filter(product => {
      const price = product.price || 0;
      return price >= priceRange[0] && price <= priceRange[1];
    });

    setFilteredProducts(filtered);
  }, [products, selectedCategory, priceRange]);

  const handleCategoryChange = (categorySlug: string) => {
    setSelectedCategory(categorySlug);
    const newSearchParams = new URLSearchParams(searchParams);
    if (categorySlug === "all") {
      newSearchParams.delete("category");
    } else {
      newSearchParams.set("category", categorySlug);
    }
    setSearchParams(newSearchParams);
  };

  const clearFilters = () => {
    setSelectedCategory("all");
    setPriceRange([0, maxPrice]);
    setSearchParams(new URLSearchParams());
  };

  const handleProductClick = (product: SilverProduct) => {
    navigate(`/silver/${product.slug}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
        <Footer />
      </div>
    );
  }

  // Mobile view
  if (isMobile) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        
        <div 
          className="relative h-48 flex items-center justify-center bg-cover bg-center"
          style={{ backgroundImage: `url(${silverBanner})` }}
        >
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative z-10 text-center text-white px-4">
            <h1 className="text-2xl font-bold mb-1">Silver Collection</h1>
            <p className="text-sm">Discover our exquisite silver jewelry</p>
          </div>
        </div>

        <main className="px-4 py-6">
          {/* Mobile Filters Section */}
          <div className="bg-card rounded-lg p-4 mb-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Filter className="h-4 w-4" />
              <h2 className="text-base font-semibold">Filters</h2>
              {(selectedCategory !== "all" || priceRange[0] !== 0 || priceRange[1] !== maxPrice) && (
                <Button variant="outline" size="sm" onClick={clearFilters} className="ml-auto">
                  <X className="h-3 w-3 mr-1" />
                  Clear
                </Button>
              )}
            </div>
            
            <div className="space-y-4">
              {/* Category Filter */}
              <div>
                <label className="text-sm font-medium mb-2 block">Category</label>
                <Select value={selectedCategory} onValueChange={handleCategoryChange}>
                  <SelectTrigger className="text-sm">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.slug}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

            </div>
          </div>

          {/* Results Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">
              Products ({filteredProducts.length})
            </h2>
          </div>

          {/* Mobile Products Grid */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-muted-foreground mb-4 text-sm">No 925 Silver products available.</div>
              <Button onClick={clearFilters} variant="outline" size="sm">
                Clear Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {filteredProducts.map((product) => (
                <Card
                  key={product.id}
                  className="cursor-pointer transition-all duration-300 hover:shadow-lg border-0 shadow-sm overflow-hidden"
                  onClick={() => handleProductClick(product)}
                >
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={product.main_image || "/placeholder.svg"}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.src = "/assets/category-silver-bright.jpg";
                      }}
                    />
                  </div>
                  <CardContent className="p-3">
                    <div className="space-y-1">
                      <h3 className="font-semibold text-sm line-clamp-1">{product.name}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {product.short_description}
                      </p>
                      
                      {product.silver_categories && (
                        <Badge variant="secondary" className="text-xs px-1 py-0">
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
          )}
        </main>

        <Footer />
        <WhatsAppFloat />
        <ChatGPTWidget />
      </div>
    );
  }

  // Desktop view
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div 
        className="relative h-64 md:h-80 flex items-center justify-center bg-cover bg-center"
        style={{ backgroundImage: `url(${silverBanner})` }}
      >
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 text-center text-white">
          <h1 className="text-4xl md:text-5xl font-bold mb-2">Silver Collection</h1>
          <p className="text-lg md:text-xl">Discover our exquisite range of silver jewelry</p>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8">
        {/* Filters Section */}
        <div className="bg-card rounded-lg p-6 mb-8 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="h-5 w-5" />
            <h2 className="text-lg font-semibold">Filters</h2>
            {(selectedCategory !== "all" || priceRange[0] !== 0 || priceRange[1] !== maxPrice) && (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                <X className="h-4 w-4 mr-1" />
                Clear All
              </Button>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category Filter */}
            <div>
              <label className="text-sm font-medium mb-2 block">Category</label>
              <Select value={selectedCategory} onValueChange={handleCategoryChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.slug}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

          </div>
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Grid className="h-5 w-5" />
            <h2 className="text-xl font-semibold">
              Silver Products ({filteredProducts.length})
            </h2>
          </div>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-muted-foreground mb-4">No 925 Silver products available.</div>
            <Button onClick={clearFilters} variant="outline">
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <Card
                key={product.id}
                className="cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-105"
                onClick={() => handleProductClick(product)}
              >
                <div className="aspect-square overflow-hidden rounded-t-lg">
                  <img
                    src={product.main_image || "/assets/category-silver-bright.jpg"}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.src = "/assets/category-silver-bright.jpg";
                    }}
                  />
                </div>
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <h3 className="font-semibold line-clamp-2">{product.name}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {product.short_description}
                    </p>
                    
                    {product.silver_categories && (
                      <Badge variant="secondary" className="text-xs">
                        {product.silver_categories.name}
                      </Badge>
                    )}
                    
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>Weight: {product.weight}</span>
                      <span>•</span>
                      <span>{product.purity}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Footer />
      <WhatsAppFloat />
      <ChatGPTWidget />
    </div>
  );
};

export default Silver;