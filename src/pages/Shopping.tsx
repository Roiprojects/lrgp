import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import ShoppingEnquiryDialog from "@/components/ShoppingEnquiryDialog";
import CategoryBanner from "@/components/CategoryBanner";
import MobileLayout from "@/components/mobile/MobileLayout";
import { useIsPhone } from "@/hooks/use-mobile";
import { Search, Filter, Heart, MessageSquare, Star, ChevronDown, ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useSearchParams, useNavigate } from "react-router-dom";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";
import shoppingImage from "@/assets/new-shopping-banner.jpg";
import banglesImage from "@/assets/category-bangles-bright.jpg";
import bridalImage from "@/assets/category-bridal-bright.jpg";
import haaraImage from "@/assets/category-haara-bright.jpg";
import necklaceImage from "@/assets/category-necklace-bright.jpg";
import chokersImage from "@/assets/category-chokers-bright.jpg";
import studsImage from "@/assets/category-studs-bright.jpg";
import ringsImage from "@/assets/category-rings-bright.jpg";
import pendantsImage from "@/assets/category-pendants-bright.jpg";
import silverImage from "@/assets/category-silver-bright.jpg";
import braceletsImage from "@/assets/category-bracelets-updated.jpg";
import chainImage from "@/assets/category-chain-updated.jpg";
import mangalsutraImage from "@/assets/category-mangalsutra-updated.jpg";
import categoryFallback from "@/assets/category-fallback.png";

const categoryCollectionImageMap: Record<string, string> = {
  bangles: banglesImage,
  "bridal-set": bridalImage,
  haara: haaraImage,
  necklace: necklaceImage,
  chokers: chokersImage,
  studs: studsImage,
  rings: ringsImage,
  pendants: pendantsImage,
  bracelets: braceletsImage,
  chain: chainImage,
  mangalsutra: mangalsutraImage,
  "925-silver": silverImage,
};

const DEFAULT_JEWELRY_CATEGORIES = [
  { id: "cat-haara", name: "Haara", slug: "haara", parent_id: null },
  { id: "cat-necklace", name: "Necklace", slug: "necklace", parent_id: null },
  { id: "cat-chokers", name: "Chokers", slug: "chokers", parent_id: null },
  { id: "cat-bridal-set", name: "Bridal Set", slug: "bridal-set", parent_id: null },
  { id: "cat-studs", name: "Earrings & Studs", slug: "studs", parent_id: null },
  { id: "cat-chain", name: "Chains", slug: "chain", parent_id: null },
  { id: "cat-bangles", name: "Bangles", slug: "bangles", parent_id: null },
  { id: "cat-pendants", name: "Pendants", slug: "pendants", parent_id: null },
  { id: "cat-bracelets", name: "Bracelets", slug: "bracelets", parent_id: null },
  { id: "cat-rings", name: "Rings", slug: "rings", parent_id: null },
  { id: "cat-mangalsutra", name: "Mangalsutra", slug: "mangalsutra", parent_id: null },
  { id: "cat-925-silver", name: "925 Silver", slug: "925-silver", parent_id: null }
];

const DEFAULT_JEWELRY_PRODUCTS = [
  {
    id: "prod-1",
    name: "Royal Antique Gold Haara",
    slug: "royal-antique-gold-haara",
    category_id: "cat-haara",
    category_slug: "haara",
    price: 185000,
    image_url: haaraImage,
    description: "Traditional 22K antique gold long haara with Goddess Lakshmi temple medallion.",
    is_active: true,
    is_featured: true,
    rating: 5,
    sort_order: 1
  },
  {
    id: "prod-2",
    name: "Classic Temple Gold Necklace",
    slug: "classic-temple-gold-necklace",
    category_id: "cat-necklace",
    category_slug: "necklace",
    price: 145000,
    image_url: necklaceImage,
    description: "Handcrafted 22K gold necklace with intricate floral & peacock carving.",
    is_active: true,
    is_featured: true,
    rating: 5,
    sort_order: 2
  },
  {
    id: "prod-3",
    name: "Heritage Diamond & Gold Choker",
    slug: "heritage-diamond-gold-choker",
    category_id: "cat-chokers",
    category_slug: "chokers",
    price: 210000,
    image_url: chokersImage,
    description: "Luxury choker necklace studded with gemstones & sparkling diamonds.",
    is_active: true,
    is_featured: true,
    rating: 5,
    sort_order: 3
  },
  {
    id: "prod-4",
    name: "Grand Bridal Heritage Set",
    slug: "grand-bridal-heritage-set",
    category_id: "cat-bridal-set",
    category_slug: "bridal-set",
    price: 450000,
    image_url: bridalImage,
    description: "Complete royal bridal collection including short choker, long haara, and jhumkas.",
    is_active: true,
    is_featured: true,
    rating: 5,
    sort_order: 4
  },
  {
    id: "prod-5",
    name: "Traditional Ruby Jhumka Earrings",
    slug: "traditional-ruby-jhumka-earrings",
    category_id: "cat-studs",
    category_slug: "studs",
    price: 68000,
    image_url: studsImage,
    description: "Traditional 22K gold jhumkas embellished with precious Burmese rubies.",
    is_active: true,
    is_featured: false,
    rating: 5,
    sort_order: 5
  },
  {
    id: "prod-6",
    name: "Kada Gold Bangles Pair",
    slug: "kada-gold-bangles-pair",
    category_id: "cat-bangles",
    category_slug: "bangles",
    price: 120000,
    image_url: banglesImage,
    description: "Handcrafted 22K solid gold kada bangles with antique embossing.",
    is_active: true,
    is_featured: false,
    rating: 5,
    sort_order: 6
  },
  {
    id: "prod-7",
    name: "Divine Lakshmi Pendant",
    slug: "divine-lakshmi-pendant",
    category_id: "cat-pendants",
    category_slug: "pendants",
    price: 42000,
    image_url: pendantsImage,
    description: "22K gold Goddess Lakshmi pendant studded with natural ruby stones.",
    is_active: true,
    is_featured: false,
    rating: 5,
    sort_order: 7
  },
  {
    id: "prod-8",
    name: "Solitaire Diamond Ring",
    slug: "solitaire-diamond-ring",
    category_id: "cat-rings",
    category_slug: "rings",
    price: 75000,
    image_url: ringsImage,
    description: "Exquisite 18K yellow gold band crowned with a brilliant VVS diamond.",
    is_active: true,
    is_featured: false,
    rating: 5,
    sort_order: 8
  },
  {
    id: "prod-9",
    name: "Traditional Black Bead Mangalsutra",
    slug: "traditional-black-bead-mangalsutra",
    category_id: "cat-mangalsutra",
    category_slug: "mangalsutra",
    price: 95000,
    image_url: mangalsutraImage,
    description: "Sacred 22K gold mangalsutra with double-strand black beads and pendant.",
    is_active: true,
    is_featured: false,
    rating: 5,
    sort_order: 9
  },
  {
    id: "prod-10",
    name: "Solid Gold Rope Chain",
    slug: "solid-gold-rope-chain",
    category_id: "cat-chain",
    category_slug: "chain",
    price: 85000,
    image_url: chainImage,
    description: "High-polish 22K gold rope chain designed for everyday elegance.",
    is_active: true,
    is_featured: false,
    rating: 5,
    sort_order: 10
  }
];

const Shopping = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedSubcategory, setSelectedSubcategory] = useState("all");
  const [selectedPriceRange, setSelectedPriceRange] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [products, setProducts] = useState<any[]>(DEFAULT_JEWELRY_PRODUCTS);
  const [categories, setCategories] = useState<any[]>(DEFAULT_JEWELRY_CATEGORIES);
  const [loading, setLoading] = useState(false);
  const [showSubcategories, setShowSubcategories] = useState(false);
  const itemsPerPage = 12;

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    return onDatabaseUpdated(['products', 'categories'], () => {
      fetchProducts();
      fetchCategories();
    });
  }, []);

  // Handle URL parameters
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam === '925-silver') {
      navigate('/silver', { replace: true });
      return;
    }
    if (categoryParam && categoryParam !== 'all') {
      const catList = categories.length > 0 ? categories : DEFAULT_JEWELRY_CATEGORIES;
      const matchedCategory = catList.find(
        cat => cat.slug === categoryParam || cat.id === categoryParam || cat.id === `cat-${categoryParam}`
      );
      if (matchedCategory) {
        setSelectedCategory(matchedCategory.id);
        setSelectedSubcategory("all");
      } else {
        setSelectedCategory(categoryParam);
      }
    } else {
      setSelectedCategory("all");
    }
  }, [searchParams, categories, navigate]);

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (!error && data && data.length > 0) {
        setProducts(data);
      } else {
        setProducts(DEFAULT_JEWELRY_PRODUCTS);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts(DEFAULT_JEWELRY_PRODUCTS);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (!error && data && data.length > 0) {
        setCategories(data);
      } else {
        setCategories(DEFAULT_JEWELRY_CATEGORIES);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategories(DEFAULT_JEWELRY_CATEGORIES);
    }
  };

  const getMainCategories = () => {
    const mainCategories = categories.filter(cat => !cat.parent_id);
    const productCounts = mainCategories.map(cat => ({
      id: cat.id,
      slug: cat.slug,
      name: cat.name,
      count: products.filter(p => p.category_id === cat.id).length
    }));
    
    return [
      { id: "all", slug: "all", name: "All Categories", count: products.length },
      ...productCounts
    ];
  };

  const getSubcategories = (categoryId: string) => {
    if (categoryId === "all") return [];
    return categories.filter(cat => cat.parent_id === categoryId);
  };

  const getCategoryCollectionImage = (slug: string, fallback?: string | null) => {
    return categoryCollectionImageMap[slug] || fallback || categoryFallback;
  };

  // Price ranges removed - prices are hidden

  // Price range filter removed

  const filteredProducts = (products.length > 0 ? products : DEFAULT_JEWELRY_PRODUCTS).filter(product => {
    const matchesCategory = 
      selectedCategory === "all" || 
      product.category_id === selectedCategory || 
      product.category_slug === selectedCategory ||
      selectedCategory.includes(product.category_id || '') ||
      product.category_id === `cat-${selectedCategory}`;

    const matchesSubcategory = selectedSubcategory === "all" || product.subcategory_id === selectedSubcategory;
    const matchesSearch = searchQuery === "" || product.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesCategory && matchesSubcategory && matchesSearch;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedSubcategory, searchQuery]);

  const toggleWishlist = (productId: string) => {
    setWishlist(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const openEnquiryModal = (product: any) => {
    setSelectedProduct(product);
    setEnquiryModalOpen(true);
  };

  const closeEnquiryModal = () => {
    setEnquiryModalOpen(false);
    setSelectedProduct(null);
  };

  const currentSubcategories = getSubcategories(selectedCategory);

  const isPhone = useIsPhone();

  if (isPhone) {
    return (
      <MobileLayout>
        <div className="space-y-0">
          {/* Mobile Search Section */}
          <div className="px-4 py-4 bg-background border-b border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search jewelry..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            {/* Mobile Filters */}
            <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
              <div className="relative flex-shrink-0">
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    setSelectedSubcategory("all");
                    setShowSubcategories(e.target.value !== "all" && getSubcategories(e.target.value).length > 0);
                  }}
                  className="bg-background border border-border rounded-md px-3 py-2 text-sm min-w-[120px] appearance-none pr-8"
                >
                  {getMainCategories().map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              </div>

              {currentSubcategories.length > 0 && (
                <div className="relative flex-shrink-0">
                  <select
                    value={selectedSubcategory}
                    onChange={(e) => setSelectedSubcategory(e.target.value)}
                    className="bg-background border border-border rounded-md px-3 py-2 text-sm min-w-[140px] appearance-none pr-8"
                  >
                    <option value="all">All Subcategories</option>
                    {currentSubcategories.map(subcategory => (
                      <option key={subcategory.id} value={subcategory.id}>
                        {subcategory.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                </div>
              )}
              
            </div>
          </div>

          {/* Mobile Products Grid */}
          <div className="px-4 py-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-display font-bold text-primary">
                Jewelry Collection
              </h2>
              <span className="text-sm text-muted-foreground">
                {filteredProducts.length} items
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
                      <div className="relative aspect-square">
                        <img
                          src={product.main_image || product.image_url || 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400&h=400&fit=crop'}
                          alt={product.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            e.currentTarget.src = 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400&h=400&fit=crop';
                          }}
                        />
                        <button
                          onClick={() => toggleWishlist(product.id)}
                          className="absolute top-2 right-2 p-1.5 bg-white/90 rounded-full shadow-sm"
                        >
                          <Heart className={`h-3 w-3 ${wishlist.includes(product.id) ? 'text-red-500 fill-red-500' : 'text-muted-foreground'}`} />
                        </button>
                      </div>
                      
                      <div className="p-3">
                        <h3 className="font-semibold text-sm leading-tight mb-1 line-clamp-2">
                          {product.name}
                        </h3>
                        <div className="flex items-center gap-1 mb-2">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`h-3 w-3 ${i < 4 ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground/30'}`} />
                          ))}
                        </div>
                        <div className="space-y-1">
                          <Button 
                            size="sm" 
                            className="w-full h-8 text-xs"
                            onClick={() => navigate(`/product-detail?id=${product.id}`)}
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            View Details
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="w-full h-8 text-xs"
                            onClick={() => openEnquiryModal(product)}
                          >
                            Enquire Now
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
                <h3 className="font-semibold text-lg mb-2">No products available in this category.</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  {searchQuery 
                    ? "Try adjusting your search query."
                    : "Products will appear here once they are added."}
                </p>
                <Button 
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedCategory("all");
                    setSelectedSubcategory("all");
                    setSearchQuery("");
                  }}
                >
                  View All Products
                </Button>
              </div>
            )}
          </div>
        </div>
        
        {enquiryModalOpen && selectedProduct && (
          <ShoppingEnquiryDialog 
            isOpen={enquiryModalOpen}
            onClose={closeEnquiryModal}
            product={selectedProduct}
          />
        )}
      </MobileLayout>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="w-full">
        {/* Hero Section - Dynamic Category Banner */}
        <CategoryBanner 
          categorySlug={
            selectedCategory === "all" 
              ? "all" 
              : (categories.find(c => c.id === selectedCategory)?.slug || "all")
          } 
        />

        {/* Category Image Grid */}
        {selectedCategory === "all" && !searchQuery && (
          <section className="py-10 bg-background">
            <div className="container mx-auto px-4">
              <h2 className="text-2xl md:text-3xl font-display font-bold text-primary text-center mb-8">
                Our Exquisite Collections
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                {categories.filter(cat => !cat.parent_id).map((category) => {
                  const productCount = products.filter(p => p.category_id === category.id).length;
                  return (
                    <button
                      key={category.id}
                      onClick={() => {
                        setSelectedCategory(category.id);
                        setSelectedSubcategory("all");
                      }}
                      className="group relative rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:scale-105 aspect-[3/4]"
                    >
                      <img
                        src={getCategoryCollectionImage(category.slug, category.image_url)}
                        alt={category.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        onError={(e) => {
                          e.currentTarget.src = "/lovable-uploads/categories/category-haara.jpg";
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
                        <h3 className="font-display font-semibold text-sm md:text-base leading-tight">{category.name}</h3>
                        <p className="text-xs text-white/80 mt-0.5">{productCount} items</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Search and Filters */}
        <section className="py-8 bg-muted/30 border-b border-border">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                {/* Search Bar */}
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-foreground/50 h-4 w-4" />
                  <Input
                    placeholder="Search jewelry..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>

                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative">
                    <select
                      value={selectedCategory}
                      onChange={(e) => {
                        setSelectedCategory(e.target.value);
                        setSelectedSubcategory("all");
                      }}
                      className="appearance-none bg-background border border-border rounded-md px-4 py-2 pr-8 text-sm font-medium min-w-[150px]"
                    >
                      {getMainCategories().map(category => (
                        <option key={category.id} value={category.id}>
                          {category.name} ({category.count})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-foreground/50" />
                  </div>

                  {currentSubcategories.length > 0 && (
                    <div className="relative">
                      <select
                        value={selectedSubcategory}
                        onChange={(e) => setSelectedSubcategory(e.target.value)}
                        className="appearance-none bg-background border border-border rounded-md px-4 py-2 pr-8 text-sm font-medium min-w-[180px]"
                      >
                        <option value="all">All Subcategories</option>
                        {currentSubcategories.map(subcategory => (
                          <option key={subcategory.id} value={subcategory.id}>
                            {subcategory.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-foreground/50" />
                    </div>
                  )}

                </div>
              </div>

              <div className="mt-4 text-sm text-foreground/70">
                {loading ? (
                  "Loading products..."
                ) : (
                  `Showing ${filteredProducts.length} of ${products.length} products`
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Products Grid */}
        <section className="py-16 md:py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-7xl mx-auto">
              {loading ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-foreground/70">Loading products...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8 mb-8">
                  {currentProducts.map((product) => (
                  <div key={product.id} className="bg-background border border-border rounded-lg shadow-luxury hover:shadow-elegant transition-all duration-300 group">
                    {/* Product Image */}
                    <div className="relative aspect-square bg-primary/5 rounded-t-lg overflow-hidden">
                      <img 
                        src={product.main_image || product.image_url || 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400&h=400&fit=crop'} 
                        alt={product.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400&h=400&fit=crop';
                        }}
                      />
                      
                      {/* Wishlist Button */}
                      <button
                        onClick={() => toggleWishlist(product.id)}
                        className="absolute top-3 right-3 p-2 bg-white/90 rounded-full shadow-md hover:bg-white transition-all duration-300"
                      >
                        <Heart 
                          className={`h-4 w-4 ${wishlist.includes(product.id) ? 'text-red-500 fill-red-500' : 'text-foreground/60'}`} 
                        />
                      </button>
                    </div>

                    {/* Product Details */}
                    <div className="p-6">
                      <div className="mb-3">
                        <h3 className="font-display text-lg md:text-xl font-bold text-primary mb-2 line-clamp-2">
                          {product.name}
                        </h3>
                        <p className="text-sm text-foreground/70 mb-3">
                          {product.short_description || product.description}
                        </p>
                      </div>

                      {/* Rating */}
                      <div className="flex items-center gap-2 mb-3">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`h-4 w-4 ${i < 4 ? 'text-yellow-400 fill-yellow-400' : 'text-foreground/20'}`} 
                            />
                          ))}
                        </div>
                        <span className="text-sm text-foreground/70">
                          (4.5 stars)
                        </span>
                      </div>

                      {/* Features */}
                      <div className="mb-4">
                        <div className="flex flex-wrap gap-1">
                          {product.features && product.features.map((feature, index) => (
                            <span 
                              key={index}
                              className="bg-primary/10 text-primary px-2 py-1 rounded text-xs font-medium"
                            >
                              {feature}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Weight */}
                      <div className="mb-4">
                        <span className="text-sm text-foreground/60">Weight: {product.weight || 'N/A'}</span>
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-2">
                        <Button 
                          onClick={() => openEnquiryModal(product)}
                          className="w-full"
                        >
                          <MessageSquare className="h-4 w-4 mr-2" />
                          Send Enquiry
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="w-full text-xs"
                          asChild
                        >
                          <a href={`/product-detail?id=${product.id}`}>View Details</a>
                        </Button>
                      </div>
                    </div>
                  </div>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center space-x-4 mt-8 mb-8">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="flex items-center space-x-1"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Previous</span>
                  </Button>
                  
                  <div className="flex items-center space-x-2">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <Button
                        key={page}
                        variant={currentPage === page ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(page)}
                        className="w-10 h-10"
                      >
                        {page}
                      </Button>
                    ))}
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="flex items-center space-x-1"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}

              {/* Products Count Info */}
              {filteredProducts.length > 0 && (
                <div className="text-center text-sm text-muted-foreground mb-8">
                  Showing {startIndex + 1}-{Math.min(endIndex, filteredProducts.length)} of {filteredProducts.length} products
                </div>
              )}

              {/* No Products Found */}
              {filteredProducts.length === 0 && !loading && (
                <div className="text-center py-16">
                  <div className="w-24 h-24 bg-primary/10 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <Search className="h-12 w-12 text-primary" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-primary mb-2">
                    No products available in this category.
                  </h3>
                  <p className="text-foreground/70 mb-6">
                    {searchQuery 
                      ? "Try adjusting your search query." 
                      : selectedCategory !== "all" 
                        ? "Products will appear here once they are added to this category."
                        : "Try adjusting your filter criteria."}
                  </p>
                  <Button 
                    variant="outline"
                    onClick={() => {
                      setSelectedCategory("all");
                      setSelectedSubcategory("all");
                      setSearchQuery("");
                    }}
                  >
                    View All Products
                  </Button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="py-16 md:py-20 bg-primary text-white">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="font-display text-3xl md:text-4xl font-bold mb-6">
                Didn't Find What You're Looking For?
              </h2>
              <p className="text-lg md:text-xl opacity-90 mb-8 leading-relaxed">
                We have an extensive collection in our physical stores. Visit us or contact us 
                for personalized assistance in finding your perfect piece.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button variant="secondary" size="lg" asChild>
                  <a href="/store-locator">Visit Our Stores</a>
                </Button>
                <Button variant="outline" size="lg" asChild className="border-white text-white hover:bg-white hover:text-primary">
                  <a href="/contact">Contact Us</a>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <WhatsAppFloat />
      
      {/* Enquiry Modal */}
      <ShoppingEnquiryDialog
        isOpen={enquiryModalOpen}
        onClose={closeEnquiryModal}
        product={selectedProduct}
      />
    </div>
  );
};

export default Shopping;
