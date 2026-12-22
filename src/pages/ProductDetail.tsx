import { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import EnquiryModal from "@/components/EnquiryModal";
import MobileLayout from "@/components/mobile/MobileLayout";
import { useIsMobile } from "@/hooks/use-mobile";
import { Heart, Star, MessageSquare, ArrowLeft, Share2, Shield, Truck, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useSearchParams, useParams, useNavigate } from "react-router-dom";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";
import productDetailBanner from "@/assets/product-detail-banner.jpg";
import productNecklace1 from "@/assets/product-necklace-1.jpg";

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  short_description: string;
  price: number;
  weight: string;
  main_image: string;
  gallery_images: string[];
  features: string[];
  is_active: boolean;
  is_featured: boolean;
  meta_title: string;
  meta_description: string;
  category_id: string;
  subcategory_id: string;
}

const ProductDetail = () => {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const params = useParams<{ id?: string; slug?: string }>();
  const navigate = useNavigate();
  const targetIdentifier = params.id || params.slug || searchParams.get('id') || searchParams.get('slug');
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [categoryName, setCategoryName] = useState("");
  
  const [enquiryForm, setEnquiryForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: ""
  });
  
  const [isWishlisted, setIsWishlisted] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    fetchProduct();
    return onDatabaseUpdated(['products', 'categories'], fetchProduct);
  }, [targetIdentifier]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      let prodData = null;

      if (targetIdentifier) {
        // Try finding by id first
        const { data: byId } = await supabase
          .from('products')
          .select('*')
          .eq('id', targetIdentifier)
          .maybeSingle();

        if (byId) {
          prodData = byId;
        } else {
          // Try finding by slug
          const { data: bySlug } = await supabase
            .from('products')
            .select('*')
            .eq('slug', targetIdentifier)
            .maybeSingle();
          if (bySlug) {
            prodData = bySlug;
          }
        }
      }

      // If still not found and no specific query was requested, load first active product
      if (!prodData && !targetIdentifier) {
        const { data: firstProd } = await supabase
          .from('products')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true })
          .limit(1);
        if (firstProd && firstProd.length > 0) {
          prodData = firstProd[0];
        }
      }

      if (prodData) {
        setProduct(prodData);
        if (prodData.category_id) {
          const { data: categoryData } = await supabase
            .from('categories')
            .select('name')
            .eq('id', prodData.category_id)
            .maybeSingle();
          if (categoryData) {
            setCategoryName(categoryData.name);
          }
        }
      } else {
        setProduct(null);
      }
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Save enquiry to database
      const { error } = await supabase
        .from('enquiries')
        .insert([
          {
            name: enquiryForm.name,
            email: enquiryForm.email,
            phone: enquiryForm.phone,
            message: enquiryForm.message,
            product_id: product.id,
            product_name: product.name,
            product_price: product.price?.toString() || 'N/A',
            product_weight: product.weight || 'N/A',
            product_features: product.features || [],
            status: 'new'
          }
        ]);

      if (error) throw error;

      toast({
        title: "Enquiry Sent Successfully!",
        description: "We'll contact you within 24 hours with product details.",
      });
      
      setEnquiryForm({ name: "", email: "", phone: "", message: "" });
      
      // Navigate to thank you page after a brief delay
      setTimeout(() => {
        navigate("/thank-you");
      }, 1500);
    } catch (error) {
      console.error('Error submitting enquiry:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to submit enquiry. Please try again.",
      });
    }
  };

  if (loading) {
    const LoadingComponent = (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading product details...</p>
        </div>
      </div>
    );

    if (isMobile) {
      return (
        <MobileLayout>
          {LoadingComponent}
        </MobileLayout>
      );
    }

    return (
      <div className="min-h-screen bg-background">
        <Header />
        {LoadingComponent}
        <Footer />
      </div>
    );
  }

  if (!product) {
    const NotFoundComponent = (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-primary mb-4">Product Not Found</h2>
          <p className="text-muted-foreground mb-6">The product you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/shopping')}>
            Browse Products
          </Button>
        </div>
      </div>
    );

    if (isMobile) {
      return (
        <MobileLayout>
          {NotFoundComponent}
        </MobileLayout>
      );
    }

    return (
      <div className="min-h-screen bg-background">
        <Header />
        {NotFoundComponent}
        <Footer />
      </div>
    );
  }

  if (isMobile) {
    return (
      <MobileLayout>
        <div className="space-y-0">
          {/* Mobile Product Hero */}
          <div className="relative">
            <div className="aspect-square bg-muted/30 overflow-hidden">
              <img 
                src={product.main_image || productNecklace1} 
                alt={product.name}
                className="w-full h-full object-cover"
                fetchpriority="high"
                decoding="async"
                onError={(e) => {
                  e.currentTarget.src = productNecklace1;
                }}
              />
            </div>
            <button
              onClick={() => navigate(-1)}
              className="absolute top-4 left-4 p-2 bg-white/90 rounded-full shadow-md"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => setIsWishlisted(!isWishlisted)}
              className="absolute top-4 right-4 p-2 bg-white/90 rounded-full shadow-md"
            >
              <Heart className={`h-5 w-5 ${isWishlisted ? 'text-red-500 fill-red-500' : 'text-foreground/60'}`} />
            </button>
          </div>

          {/* Mobile Product Info */}
          <div className="px-4 py-6 space-y-4">
            <div>
              <span className="bg-primary/10 text-primary px-2 py-1 rounded text-xs font-medium">
                {categoryName || 'Product'}
              </span>
              <h1 className="font-display text-xl font-bold text-primary mt-2 mb-2">
                {product.name}
              </h1>
              <div className="flex items-center gap-2 mb-3">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`h-4 w-4 ${i < Math.floor(4.8) ? 'text-yellow-500 fill-yellow-500' : 'text-foreground/20'}`} 
                    />
                  ))}
                </div>
                <span className="text-sm font-medium">4.8</span>
                <span className="text-sm text-muted-foreground">(156 reviews)</span>
              </div>
            </div>


            {/* Key Features */}
            <div className="border-b border-border pb-4">
              <h3 className="font-semibold text-primary mb-2">Key Features</h3>
              <div className="flex flex-wrap gap-1">
                {product.features.map((feature, index) => (
                  <span 
                    key={index}
                    className="bg-primary/10 text-primary px-2 py-1 rounded text-xs font-medium"
                  >
                    {feature}
                  </span>
                ))}
              </div>
            </div>

            {/* Specifications */}
            <div className="border-b border-border pb-4">
              <h3 className="font-semibold text-primary mb-2">Specifications</h3>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Weight:</span> {product.weight}</p>
                <p><span className="font-medium">Gold Purity:</span> 22K (91.6% Gold)</p>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3 border-b border-border pb-4">
              <div className="text-center">
                <Shield className="h-6 w-6 text-primary mx-auto mb-1" />
                <p className="text-xs font-medium">Hallmarked</p>
              </div>
              <div className="text-center">
                <Truck className="h-6 w-6 text-primary mx-auto mb-1" />
                <p className="text-xs font-medium">Free Delivery</p>
              </div>
              <div className="text-center">
                <Phone className="h-6 w-6 text-primary mx-auto mb-1" />
                <p className="text-xs font-medium">Expert Support</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              <EnquiryModal
                productName={product.name}
                productWeight={product.weight}
                productFeatures={product.features}
              >
                <Button size="lg" className="w-full">
                  <MessageSquare className="h-5 w-5 mr-2" />
                  Send Enquiry
                </Button>
              </EnquiryModal>
              <Button variant="outline" size="lg" className="w-full">
                <Phone className="h-5 w-5 mr-2" />
                Call Now: +91 8105393504
              </Button>
            </div>

            {/* Description */}
            <div className="pt-4">
              <h3 className="font-semibold text-primary mb-2">Description</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            </div>
          </div>
        </div>
      </MobileLayout>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="w-full">
        {/* Hero Banner */}
        <section className="relative h-64 bg-gradient-hero overflow-hidden">
          <div className="absolute inset-0">
            <img 
              src={productDetailBanner} 
              alt="Product Detail" 
              className="w-full h-full object-cover"
              fetchpriority="high"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30"></div>
          </div>
          <div className="relative h-full flex items-center">
            <div className="container mx-auto px-4">
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
                Premium Jewelry Collection
              </h1>
              <p className="text-xl text-white/90">
                Discover exquisite craftsmanship in every piece
              </p>
            </div>
          </div>
        </section>

        {/* Breadcrumb */}
        <section className="py-4 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="flex items-center space-x-2 text-sm">
              <button onClick={() => navigate(-1)} className="flex items-center text-primary hover:text-primary-glow">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back
              </button>
              <span className="text-foreground/50">/</span>
              <a href="/shopping" className="text-primary hover:text-primary-glow">Shopping</a>
              <span className="text-foreground/50">/</span>
              <span className="text-foreground/70">{product.name}</span>
            </div>
          </div>
        </section>

        {/* Product Detail */}
        <section className="py-16 md:py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-7xl mx-auto">
              <div className="grid lg:grid-cols-2 gap-12">
                {/* Product Images */}
                <div className="space-y-4">
                  <div className="aspect-square bg-muted/30 rounded-lg overflow-hidden">
                    <img 
                      src={product.main_image || productNecklace1} 
                      alt={product.name}
                      className="w-full h-full object-cover"
                      fetchpriority="high"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.src = productNecklace1;
                      }}
                    />
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {product.gallery_images?.map((img, index) => (
                      <div key={index} className="aspect-square bg-muted/30 rounded-lg overflow-hidden cursor-pointer hover:opacity-80">
                        <img src={img} alt={`${product.name} view ${index + 1}`} className="w-full h-full object-cover" loading="lazy" decoding="async" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Product Info */}
                <div className="space-y-6">
                  {/* Header */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                        {categoryName || 'Product'}
                      </span>
                      <div className="flex items-center space-x-2">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => setIsWishlisted(!isWishlisted)}
                        >
                          <Heart className={`h-5 w-5 ${isWishlisted ? 'text-red-500 fill-red-500' : 'text-foreground/60'}`} />
                        </Button>
                        <Button variant="ghost" size="icon">
                          <Share2 className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>
                    
                    <h1 className="font-display text-3xl md:text-4xl font-bold text-primary mb-4">
                      {product.name}
                    </h1>
                    
                    <div className="flex items-center gap-4 mb-4">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`h-5 w-5 ${i < Math.floor(4.8) ? 'text-yellow-500 fill-yellow-500' : 'text-foreground/20'}`} 
                          />
                        ))}
                      </div>
                      <span className="text-lg font-medium">4.8</span>
                      <span className="text-foreground/60">(156 reviews)</span>
                    </div>
                  </div>


                  {/* Key Features */}
                  <div className="border-b border-border pb-6">
                    <h3 className="font-display text-lg font-bold text-primary mb-3">Key Features</h3>
                    <div className="flex flex-wrap gap-2">
                      {product.features.map((feature, index) => (
                        <span 
                          key={index}
                          className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Specifications */}
                  <div className="border-b border-border pb-6">
                    <h3 className="font-display text-lg font-bold text-primary mb-3">Specifications</h3>
                    <div className="space-y-2">
                      <p><span className="font-medium">Weight:</span> {product.weight}</p>
                      <p><span className="font-medium">Gold Purity:</span> 22K (91.6% Gold)</p>
                      <p><span className="font-medium">Care Instructions:</span> Store in dry place, clean with soft cloth</p>
                    </div>
                  </div>

                  {/* Trust Badges */}
                  <div className="grid grid-cols-3 gap-4 border-b border-border pb-6">
                    <div className="text-center">
                      <Shield className="h-8 w-8 text-primary mx-auto mb-2" />
                      <p className="text-sm font-medium">Hallmarked</p>
                    </div>
                    <div className="text-center">
                      <Truck className="h-8 w-8 text-primary mx-auto mb-2" />
                      <p className="text-sm font-medium">Free Delivery</p>
                    </div>
                    <div className="text-center">
                      <Phone className="h-8 w-8 text-primary mx-auto mb-2" />
                      <p className="text-sm font-medium">Expert Support</p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-3">
                    <EnquiryModal
                      productName={product.name}
                      productWeight={product.weight}
                      productFeatures={product.features}
                    >
                      <Button size="lg" className="w-full">
                        <MessageSquare className="h-5 w-5 mr-2" />
                        Send Enquiry
                      </Button>
                    </EnquiryModal>
                    <Button variant="outline" size="lg" className="w-full">
                      <Phone className="h-5 w-5 mr-2" />
                      Call Now: +91 8105393504
                    </Button>
                  </div>
                </div>
              </div>

              {/* Product Description */}
              <div className="mt-16">
                <div className="max-w-4xl mx-auto text-center">
                  <h2 className="font-display text-2xl font-bold text-primary mb-6">Product Description</h2>
                  <div className="prose prose-lg max-w-none">
                    <p className="text-foreground/80 leading-relaxed mb-4">
                      {product.description}
                    </p>
                    <p className="text-foreground/80 leading-relaxed">
                      Crafted by skilled artisans using traditional techniques passed down through generations, 
                      this piece represents the pinnacle of jewelry craftsmanship. Each element is carefully 
                      designed to create a harmonious blend of elegance and tradition.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetail;
