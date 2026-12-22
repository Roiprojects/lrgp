import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Search, Filter, ChevronDown, ChevronLeft, ChevronRight, Heart, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import PageBanner from "@/components/PageBanner";
import MobileLayout from "@/components/mobile/MobileLayout";
import { useIsPhone } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";
import sareeBanner from "@/assets/saree-banner.jpg";
import { DEFAULT_SAREE_CATEGORIES, DEFAULT_SAREE_PRODUCTS } from "@/data/sareeData";
// Product-level unique images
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

interface SareeCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
}

interface SareeProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  short_description: string;
  saree_category_id: string;
  price: number;
  fabric: string;
  color: string;
  pattern: string;
  occasion: string;
  care_instructions: string;
  main_image: string;
  gallery_images: string[];
  is_featured: boolean;
}

const Sarees = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedPriceRange, setSelectedPriceRange] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [products, setProducts] = useState<SareeProduct[]>(DEFAULT_SAREE_PRODUCTS);
  const [categories, setCategories] = useState<SareeCategory[]>(DEFAULT_SAREE_CATEGORIES);
  const [loading, setLoading] = useState(false);
  const itemsPerPage = 12;
  const isPhone = useIsPhone();

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    return onDatabaseUpdated(['saree_products', 'saree_categories'], () => {
      fetchProducts();
      fetchCategories();
    });
  }, []);

  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam && categoryParam !== 'all') {
      const category = categories.find(cat => cat.slug === categoryParam);
      if (category) {
        setSelectedCategory(category.id);
      }
    }
  }, [searchParams, categories]);

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('saree_products')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (!error && data && data.length > 0) {
        setProducts(data);
      }
    } catch (error) {
      console.error('Error fetching saree products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('saree_categories')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (!error && data && data.length > 0) {
        setCategories(data);
      }
    } catch (error) {
      console.error('Error fetching saree categories:', error);
    }
  };

  // Price ranges removed - prices are hidden

  // Price range filter removed

  const getCategoriesWithCounts = () => {
    const categoryCounts = categories.map(cat => ({
      id: cat.id,
      slug: cat.slug,
      name: cat.name,
      count: products.filter(p => p.saree_category_id === cat.id).length
    }));
    
    return [
      { id: "all", slug: "all", name: "All Categories", count: products.length },
      ...categoryCounts
    ];
  };

  const filteredProducts = products.filter(product => {
    const matchesCategory = selectedCategory === "all" || product.saree_category_id === selectedCategory;
    const matchesSearch = searchQuery === "" || 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.fabric?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.color?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesCategory && matchesSearch;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery]);

  const toggleWishlist = (productId: string) => {
    setWishlist(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category?.name || '';
  };

  const getProductImage = (product: SareeProduct) => {
    if (sareeProductImageMap[product.slug]) {
      return sareeProductImageMap[product.slug];
    }
    if (product.main_image && !product.main_image.includes("hjrzowmafdovwraujurj") && !product.main_image.includes("ai-generated")) {
      return product.main_image;
    }
    return sareeProductImageMap["royal-banarasi-bridal"] || '/placeholder.svg';
  };

  if (isPhone) {
    return (
      <MobileLayout>
        <div className="space-y-0">
          {/* Mobile Header */}
          <div className="px-4 py-6 bg-gradient-to-br from-primary/10 to-primary/5 border-b border-border">
            <h1 className="text-2xl font-display font-bold text-primary mb-2">Saree Collection</h1>
            <p className="text-muted-foreground text-sm">Discover our exquisite range of traditional and designer sarees</p>
          </div>

          {/* Mobile Search & Filters */}
          <div className="px-4 py-4 bg-background border-b border-border">
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search sarees..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex gap-2 overflow-x-auto pb-2">
              <div className="relative flex-shrink-0">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-background border border-border rounded-md px-3 py-2 text-sm min-w-[130px] appearance-none pr-8"
                >
                  {getCategoriesWithCounts().map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              </div>
              
            </div>
          </div>

          {/* Mobile Products Grid */}
          <div className="px-4 py-4">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-muted-foreground">
                {filteredProducts.length} sarees found
              </span>
            </div>
            
            {loading ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading...</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 mb-6">
                {currentProducts.map((product) => (
                  <Card key={product.id} className="overflow-hidden border-0 shadow-md">
                    <CardContent className="p-0">
                      <div className="relative aspect-[3/4]">
                        <img
                          src={getProductImage(product)}
                          alt={product.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            e.currentTarget.src = sareeProductImageMap[product.slug] || '/assets/saree-banarasi.jpg';
                          }}
                        />
                        <button
                          onClick={() => toggleWishlist(product.id)}
                          className="absolute top-2 right-2 p-1.5 bg-white/90 rounded-full shadow-sm"
                        >
                          <Heart className={`h-3 w-3 ${wishlist.includes(product.id) ? 'text-red-500 fill-red-500' : 'text-muted-foreground'}`} />
                        </button>
                        <div className="absolute bottom-2 left-2">
                          <Badge className="bg-primary/90 text-primary-foreground text-xs">
                            {getCategoryName(product.saree_category_id)}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="p-3">
                        <h3 className="font-semibold text-sm leading-tight mb-1 line-clamp-2">
                          {product.name}
                        </h3>
                        <p className="text-xs text-muted-foreground mb-2">
                          {product.fabric} • {product.color}
                        </p>
                        <div className="space-y-1">
                          <Button 
                            size="sm" 
                            className="w-full h-8 text-xs"
                            onClick={() => navigate(`/sarees/${product.slug}`)}
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            View Details
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
            
            {/* Mobile Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-6">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                
                <span className="text-sm text-muted-foreground px-3">
                  {currentPage} of {totalPages}
                </span>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
            
            {filteredProducts.length === 0 && !loading && (
              <div className="text-center py-12">
                <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">No Sarees Found</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  Try adjusting your search or filters
                </p>
                <Button 
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedCategory("all");
                    setSearchQuery("");
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </MobileLayout>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="w-full">
        {/* Hero Section */}
        <PageBanner
          pageLocation="sarees"
          fallbackImage={sareeBanner}
          fallbackTitle="Saree Collection"
          fallbackSubtitle="Discover our exquisite collection of traditional and contemporary sarees"
        />


        {/* Search and Filters */}
        <section className="py-8 bg-muted/30 border-b border-border">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-foreground/50 h-4 w-4" />
                  <Input
                    placeholder="Search sarees..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative">
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="appearance-none bg-background border border-border rounded-md px-4 py-2 pr-8 text-sm font-medium min-w-[150px]"
                    >
                      {getCategoriesWithCounts().map(category => (
                        <option key={category.id} value={category.id}>
                          {category.name} ({category.count})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-foreground/50" />
                  </div>

                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Products Grid */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="max-w-7xl mx-auto">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-display font-bold text-primary">
                  Saree Collection
                </h2>
                <p className="text-muted-foreground">
                  {filteredProducts.length} sarees found
                </p>
              </div>

              {loading ? (
                <div className="text-center py-16">
                  <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
                  <p className="text-muted-foreground text-lg">Loading sarees...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
                  {currentProducts.map((product) => (
                    <Card key={product.id} className="group overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                      <CardContent className="p-0">
                        <div className="relative aspect-[3/4] overflow-hidden">
                          <img
                            src={getProductImage(product)}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                            decoding="async"
                            onError={(e) => {
                              e.currentTarget.src = sareeProductImageMap[product.slug] || '/assets/saree-banarasi.jpg';
                            }}
                          />
                          <button
                            onClick={() => toggleWishlist(product.id)}
                            className="absolute top-3 right-3 p-2 bg-white/90 rounded-full shadow-md hover:bg-white transition-colors"
                          >
                            <Heart className={`h-4 w-4 ${wishlist.includes(product.id) ? 'text-red-500 fill-red-500' : 'text-muted-foreground'}`} />
                          </button>
                          <div className="absolute bottom-3 left-3">
                            <Badge className="bg-primary/90 text-primary-foreground">
                              {getCategoryName(product.saree_category_id)}
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="p-4">
                          <h3 className="font-semibold text-lg mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                            {product.name}
                          </h3>
                          <div className="flex flex-wrap gap-2 mb-3">
                            <span className="text-sm text-muted-foreground bg-muted px-2 py-1 rounded">
                              {product.fabric}
                            </span>
                            <span className="text-sm text-muted-foreground bg-muted px-2 py-1 rounded">
                              {product.color}
                            </span>
                          </div>
                          <div className="space-y-2">
                            <Button 
                              className="w-full"
                              onClick={() => navigate(`/sarees/${product.slug}`)}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Previous
                  </Button>
                  
                  <div className="flex items-center gap-2">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const pageNumber = i + 1;
                      return (
                        <Button
                          key={pageNumber}
                          variant={currentPage === pageNumber ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(pageNumber)}
                        >
                          {pageNumber}
                        </Button>
                      );
                    })}
                    {totalPages > 5 && (
                      <>
                        <span className="text-muted-foreground">...</span>
                        <Button
                          variant={currentPage === totalPages ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(totalPages)}
                        >
                          {totalPages}
                        </Button>
                      </>
                    )}
                  </div>
                  
                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              )}

              {filteredProducts.length === 0 && !loading && (
                <div className="text-center py-16">
                  <Search className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
                  <h3 className="font-semibold text-xl mb-2">No Sarees Found</h3>
                  <p className="text-muted-foreground mb-6">
                    Try adjusting your search criteria or browse all categories
                  </p>
                  <Button 
                    onClick={() => {
                    setSelectedCategory("all");
                    setSearchQuery("");
                  }}
                >
                  Clear All Filters
                  </Button>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <WhatsAppFloat />
    </div>
  );
};

export default Sarees;