import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Heart, Share2, Star, Truck, ShieldCheck, RotateCcw, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import MobileLayout from "@/components/mobile/MobileLayout";
import { useIsPhone } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";
import { sareeProductImageMap } from "@/lib/sareeImages";
import sareeFallback from "@/assets/saree-banarasi.jpg";
import { DEFAULT_SAREE_CATEGORIES, DEFAULT_SAREE_PRODUCTS } from "@/data/sareeData";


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

interface SareeCategory {
  id: string;
  name: string;
  slug: string;
}

const SareeDetail = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<SareeProduct | null>(null);
  const [category, setCategory] = useState<SareeCategory | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [enquiryForm, setEnquiryForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: ""
  });
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);
  const isPhone = useIsPhone();

  useEffect(() => {
    if (slug) {
      fetchProduct();
      return onDatabaseUpdated(['saree_products', 'saree_categories'], fetchProduct);
    }
  }, [slug]);

  const fetchProduct = async () => {
    try {
      const { data: productData, error: productError } = await supabase
        .from('saree_products')
        .select('*')
        .eq('slug', slug)
        .eq('is_active', true)
        .single();

      if (productData) {
        setProduct(productData);
        
        // Fetch category details
        const { data: categoryData } = await supabase
          .from('saree_categories')
          .select('*')
          .eq('id', productData.saree_category_id)
          .single();

        if (categoryData) {
          setCategory(categoryData);
        }
      } else {
        // Fallback to local default data
        const localProd = DEFAULT_SAREE_PRODUCTS.find(p => p.slug === slug);
        if (localProd) {
          setProduct(localProd);
          const localCat = DEFAULT_SAREE_CATEGORIES.find(c => c.id === localProd.saree_category_id);
          if (localCat) setCategory(localCat);
        } else {
          navigate('/sarees');
        }
      }
    } catch (error) {
      console.error('Error fetching product, checking fallback:', error);
      const localProd = DEFAULT_SAREE_PRODUCTS.find(p => p.slug === slug);
      if (localProd) {
        setProduct(localProd);
        const localCat = DEFAULT_SAREE_CATEGORIES.find(c => c.id === localProd.saree_category_id);
        if (localCat) setCategory(localCat);
      } else {
        navigate('/sarees');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!enquiryForm.name || !enquiryForm.email || !enquiryForm.phone) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please fill in all required fields",
      });
      return;
    }

    setSubmittingEnquiry(true);

    try {
      const { error } = await supabase
        .from('enquiries')
        .insert([
          {
            name: enquiryForm.name,
            email: enquiryForm.email,
            phone: enquiryForm.phone,
            message: enquiryForm.message || `Enquiry about: ${product?.name}`,
            product_name: product?.name,
            product_price: product?.price?.toString(),
            product_features: [
              `Fabric: ${product?.fabric}`,
              `Color: ${product?.color}`,
              `Pattern: ${product?.pattern}`,
              `Occasion: ${product?.occasion}`
            ]
          }
        ]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Your enquiry has been submitted successfully!",
      });

      setEnquiryForm({ name: "", email: "", phone: "", message: "" });
      navigate('/thank-you');
    } catch (error) {
      console.error('Error submitting enquiry:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to submit enquiry. Please try again.",
      });
    } finally {
      setSubmittingEnquiry(false);
    }
  };

  const toggleWishlist = () => {
    setIsWishlisted(!isWishlisted);
    toast({
      title: isWishlisted ? "Removed from wishlist" : "Added to wishlist",
      description: isWishlisted 
        ? "Saree removed from your wishlist" 
        : "Saree added to your wishlist",
    });
  };

  const shareProduct = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product?.name,
          text: product?.short_description,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link copied",
        description: "Product link copied to clipboard",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading saree details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Saree not found</h1>
          <Button onClick={() => navigate('/sarees')}>
            Back to Sarees
          </Button>
        </div>
      </div>
    );
  }

  const localImage = sareeProductImageMap[product.slug] || sareeFallback;
  const cleanMain = (!product.main_image || product.main_image.includes('hjrzowmafdovwraujurj')) ? localImage : product.main_image;
  const cleanGallery = (product.gallery_images || []).filter(img => img && !img.includes('hjrzowmafdovwraujurj'));
  const images = [cleanMain, ...cleanGallery];
  if (images.length === 0) images.push(localImage);


  if (isPhone) {
    return (
      <MobileLayout>
        <div className="space-y-0">
            {/* Mobile Header */}
            <div className="flex items-center justify-between p-4 border-b border-border bg-background">
              <Button variant="ghost" size="sm" onClick={() => navigate('/sarees')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  const enquirySection = document.getElementById('mobile-enquiry-form');
                  enquirySection?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                Enquire
              </Button>
            </div>

          {/* Mobile Product Images */}
          <div className="relative">
            <div className="aspect-[3/4] overflow-hidden">
              <img
                src={images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
                fetchpriority="high"
                decoding="async"
                onError={(e) => {
                  e.currentTarget.src = localImage;
                }}
              />
            </div>
            {images.length > 1 && (
              <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                <div className="flex gap-2 bg-black/50 rounded-full p-2">
                  {images.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`w-2 h-2 rounded-full ${
                        selectedImage === index ? 'bg-white' : 'bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Product Info */}
          <div className="p-4 space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge className="bg-primary/10 text-primary">
                  {category?.name}
                </Badge>
                {product.is_featured && (
                  <Badge variant="secondary">Featured</Badge>
                )}
              </div>
              <h1 className="text-xl font-display font-bold text-primary mb-2">
                {product.name}
              </h1>
            </div>

            {/* Product Details */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-muted/30 rounded-lg p-3">
                <h4 className="font-medium text-sm mb-1">Fabric</h4>
                <p className="text-sm text-muted-foreground">{product.fabric}</p>
              </div>
              <div className="bg-muted/30 rounded-lg p-3">
                <h4 className="font-medium text-sm mb-1">Color</h4>
                <p className="text-sm text-muted-foreground">{product.color}</p>
              </div>
              <div className="bg-muted/30 rounded-lg p-3">
                <h4 className="font-medium text-sm mb-1">Pattern</h4>
                <p className="text-sm text-muted-foreground">{product.pattern}</p>
              </div>
              <div className="bg-muted/30 rounded-lg p-3">
                <h4 className="font-medium text-sm mb-1">Occasion</h4>
                <p className="text-sm text-muted-foreground">{product.occasion}</p>
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Care Instructions */}
            {product.care_instructions && (
              <div>
                <h3 className="font-semibold mb-2">Care Instructions</h3>
                <p className="text-sm text-muted-foreground">
                  {product.care_instructions}
                </p>
              </div>
            )}
          </div>

          {/* Mobile Enquiry Form */}
          <div id="mobile-enquiry-form" className="p-4 border-t border-border bg-muted/20">
            <h3 className="font-semibold mb-4">Enquire About This Saree</h3>
            <form onSubmit={handleEnquirySubmit} className="space-y-3">
              <div>
                <Label htmlFor="name" className="text-sm">Name *</Label>
                <Input
                  id="name"
                  value={enquiryForm.name}
                  onChange={(e) => setEnquiryForm(prev => ({ ...prev, name: e.target.value }))}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="email" className="text-sm">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={enquiryForm.email}
                  onChange={(e) => setEnquiryForm(prev => ({ ...prev, email: e.target.value }))}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="phone" className="text-sm">Phone *</Label>
                <Input
                  id="phone"
                  value={enquiryForm.phone}
                  onChange={(e) => setEnquiryForm(prev => ({ ...prev, phone: e.target.value }))}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="message" className="text-sm">Message</Label>
                <Textarea
                  id="message"
                  value={enquiryForm.message}
                  onChange={(e) => setEnquiryForm(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="Any specific questions about this saree..."
                  className="mt-1"
                  rows={3}
                />
              </div>
              <Button type="submit" className="w-full" disabled={submittingEnquiry}>
                {submittingEnquiry ? "Submitting..." : "Send Enquiry"}
              </Button>
            </form>
          </div>
        </div>
      </MobileLayout>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
              <button onClick={() => navigate('/sarees')} className="hover:text-primary">
                Sarees
              </button>
              <span>/</span>
              <span className="text-primary">{product.name}</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Product Images */}
              <div className="space-y-4">
                <div className="aspect-[3/4] rounded-lg overflow-hidden">
                  <img
                    src={images[selectedImage]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    fetchpriority="high"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.src = localImage;
                    }}
                  />
                </div>
                {images.length > 1 && (
                  <div className="grid grid-cols-4 gap-3">
                    {images.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={`aspect-square rounded-lg overflow-hidden border-2 ${
                          selectedImage === index ? 'border-primary' : 'border-transparent'
                        }`}
                      >
                        <img
                          src={image}
                          alt={`${product.name} view ${index + 1}`}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            e.currentTarget.src = localImage;
                          }}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <Badge className="bg-primary/10 text-primary">
                      {category?.name}
                    </Badge>
                    {product.is_featured && (
                      <Badge variant="secondary">Featured</Badge>
                    )}
                  </div>
                  <h1 className="text-3xl font-display font-bold text-primary mb-4">
                    {product.name}
                  </h1>

                   <div className="mb-6">
                     <Button
                       size="lg"
                       onClick={() => {
                         const enquirySection = document.getElementById('enquiry-form');
                         enquirySection?.scrollIntoView({ behavior: 'smooth' });
                       }}
                       className="w-full bg-primary hover:bg-primary/90 text-white"
                     >
                       <MessageSquare className="h-5 w-5 mr-2" />
                       Enquire About This Saree
                     </Button>
                   </div>
                </div>

                {/* Product Details */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-muted/30 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Fabric</h4>
                    <p className="text-muted-foreground">{product.fabric}</p>
                  </div>
                  <div className="bg-muted/30 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Color</h4>
                    <p className="text-muted-foreground">{product.color}</p>
                  </div>
                  <div className="bg-muted/30 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Pattern</h4>
                    <p className="text-muted-foreground">{product.pattern}</p>
                  </div>
                  <div className="bg-muted/30 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Occasion</h4>
                    <p className="text-muted-foreground">{product.occasion}</p>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <h3 className="text-xl font-semibold mb-3">Description</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {product.description}
                  </p>
                </div>

                {/* Care Instructions */}
                {product.care_instructions && (
                  <div>
                    <h3 className="text-xl font-semibold mb-3">Care Instructions</h3>
                    <p className="text-muted-foreground">
                      {product.care_instructions}
                    </p>
                  </div>
                )}

                {/* Features */}
                <div className="flex items-center gap-6 py-4 border-t border-border">
                  <div className="flex items-center gap-2">
                    <Truck className="h-5 w-5 text-primary" />
                    <span className="text-sm">Free Shipping</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-primary" />
                    <span className="text-sm">Authentic</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <RotateCcw className="h-5 w-5 text-primary" />
                    <span className="text-sm">Easy Returns</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Enquiry Form */}
            <div id="enquiry-form" className="mt-16">
              <Card className="max-w-2xl mx-auto">
                <CardContent className="p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <MessageSquare className="h-6 w-6 text-primary" />
                    <h3 className="text-2xl font-semibold">Enquire About This Saree</h3>
                  </div>
                  <form onSubmit={handleEnquirySubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="name">Name *</Label>
                        <Input
                          id="name"
                          value={enquiryForm.name}
                          onChange={(e) => setEnquiryForm(prev => ({ ...prev, name: e.target.value }))}
                          required
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">Email *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={enquiryForm.email}
                          onChange={(e) => setEnquiryForm(prev => ({ ...prev, email: e.target.value }))}
                          required
                          className="mt-1"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone Number *</Label>
                      <Input
                        id="phone"
                        value={enquiryForm.phone}
                        onChange={(e) => setEnquiryForm(prev => ({ ...prev, phone: e.target.value }))}
                        required
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="message">Message</Label>
                      <Textarea
                        id="message"
                        value={enquiryForm.message}
                        onChange={(e) => setEnquiryForm(prev => ({ ...prev, message: e.target.value }))}
                        placeholder="Any specific questions about this saree..."
                        className="mt-1"
                        rows={4}
                      />
                    </div>
                    <Button type="submit" size="lg" className="w-full" disabled={submittingEnquiry}>
                      {submittingEnquiry ? "Submitting..." : "Send Enquiry"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <WhatsAppFloat />
    </div>
  );
};

export default SareeDetail;