import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import ChatGPTWidget from "@/components/ChatGPTWidget";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ChevronLeft, ChevronRight, MessageSquare, Share2, Facebook, Twitter, Linkedin, Copy } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

interface SilverProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  short_description: string;
  price: number;
  weight: string;
  purity: string;
  features: string[];
  main_image: string;
  gallery_images: string[];
  silver_categories?: {
    id: string;
    name: string;
    slug: string;
  };
}

const SilverDetail = () => {
  const isMobile = useIsMobile();
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const enquiryRef = useRef<HTMLDivElement>(null);
  
  const [product, setProduct] = useState<SilverProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showShareMenu, setShowShareMenu] = useState(false);
  
  // Enquiry form state
  const [enquiryForm, setEnquiryForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: ""
  });

  useEffect(() => {
    if (slug) {
      fetchProduct();
      return onDatabaseUpdated(['silver_products', 'silver_categories'], fetchProduct);
    }
  }, [slug]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("silver_products")
        .select(`
          *,
          silver_categories (
            id,
            name,
            slug
          )
        `)
        .eq("slug", slug)
        .eq("is_active", true)
        .single();

      if (error) throw error;
      setProduct(data);
    } catch (error) {
      console.error("Error fetching product:", error);
      toast({
        title: "Error",
        description: "Product not found",
        variant: "destructive",
      });
      navigate("/silver");
    } finally {
      setLoading(false);
    }
  };

  const scrollToEnquiry = () => {
    enquiryRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!enquiryForm.name || !enquiryForm.email || !enquiryForm.phone) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase.from("enquiries").insert({
        name: enquiryForm.name,
        email: enquiryForm.email,
        phone: enquiryForm.phone,
        message: enquiryForm.message,
        product_id: product?.id,
        product_name: product?.name,
        product_price: product?.price?.toString(),
        product_weight: product?.weight,
        product_features: product?.features
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Your enquiry has been sent successfully!",
      });

      setEnquiryForm({
        name: "",
        email: "",
        phone: "",
        message: ""
      });

      navigate("/thank-you");
    } catch (error) {
      console.error("Error submitting enquiry:", error);
      toast({
        title: "Error",
        description: "Failed to send enquiry. Please try again.",
        variant: "destructive",
      });
    }
  };

  const shareUrl = window.location.href;
  const shareTitle = product?.name || "Silver Product";

  const handleShare = (platform: string) => {
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedTitle = encodeURIComponent(shareTitle);
    
    let shareLink = "";
    switch (platform) {
      case "facebook":
        shareLink = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
        break;
      case "twitter":
        shareLink = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`;
        break;
      case "linkedin":
        shareLink = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
        break;
      case "copy":
        navigator.clipboard.writeText(shareUrl);
        toast({ title: "Link copied to clipboard!" });
        setShowShareMenu(false);
        return;
    }
    
    if (shareLink) {
      window.open(shareLink, "_blank", "width=600,height=400");
      setShowShareMenu(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
            <Button onClick={() => navigate("/silver")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Silver Collection
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const allImages = [product.main_image, ...(product.gallery_images || [])].filter(Boolean);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  // Mobile view
  if (isMobile) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        
        <main className="px-4 py-4">
          {/* Mobile Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <Button variant="ghost" size="sm" onClick={() => navigate("/silver")} className="p-2">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <span className="text-foreground text-sm line-clamp-1">{product.name}</span>
          </div>

          <div className="space-y-6">
            {/* Mobile Product Images */}
            <div className="space-y-3">
              <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
                <img
                  src={allImages[currentImageIndex] || "/placeholder.svg"}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                
                {allImages.length > 1 && (
                  <>
                    <Button
                      variant="outline"
                      size="icon"
                      className="absolute left-2 top-1/2 transform -translate-y-1/2 h-8 w-8"
                      onClick={prevImage}
                    >
                      <ChevronLeft className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8"
                      onClick={nextImage}
                    >
                      <ChevronRight className="h-3 w-3" />
                    </Button>
                  </>
                )}
              </div>
              
              {allImages.length > 1 && (
                <div className="flex gap-2 overflow-x-auto">
                  {allImages.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`flex-shrink-0 w-12 h-12 rounded-md overflow-hidden border-2 ${
                        index === currentImageIndex ? "border-primary" : "border-transparent"
                      }`}
                    >
                      <img
                        src={image || "/placeholder.svg"}
                        alt={`${product.name} ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile Product Info */}
            <div className="space-y-4">
              <div>
                <h1 className="text-xl font-bold mb-1">{product.name}</h1>
                <p className="text-sm text-muted-foreground">{product.short_description}</p>
              </div>

              {product.silver_categories && (
                <Badge variant="secondary" className="text-xs">{product.silver_categories.name}</Badge>
              )}

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="font-medium">Weight:</span>
                  <span className="ml-2">{product.weight}</span>
                </div>
                <div>
                  <span className="font-medium">Purity:</span>
                  <span className="ml-2">{product.purity}</span>
                </div>
              </div>

              {product.features && product.features.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2 text-sm">Features:</h3>
                  <div className="flex flex-wrap gap-1">
                    {product.features.map((feature, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <Button onClick={scrollToEnquiry} className="flex-1" size="sm">
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Send Enquiry
                </Button>
                
                <div className="relative">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowShareMenu(!showShareMenu)}
                  >
                    <Share2 className="h-4 w-4" />
                  </Button>
                  
                  {showShareMenu && (
                    <div className="absolute top-full right-0 mt-2 bg-background border rounded-lg shadow-lg p-2 z-10">
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => handleShare("facebook")}>
                          <Facebook className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => handleShare("twitter")}>
                          <Twitter className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => handleShare("linkedin")}>
                          <Linkedin className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => handleShare("copy")}>
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Mobile Product Description */}
            {product.description && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {product.description}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Mobile Enquiry Form */}
            <div ref={enquiryRef}>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Send Enquiry</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleEnquirySubmit} className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Name *</label>
                      <Input
                        value={enquiryForm.name}
                        onChange={(e) => setEnquiryForm({...enquiryForm, name: e.target.value})}
                        placeholder="Your full name"
                        required
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Email *</label>
                      <Input
                        type="email"
                        value={enquiryForm.email}
                        onChange={(e) => setEnquiryForm({...enquiryForm, email: e.target.value})}
                        placeholder="your.email@example.com"
                        required
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Phone *</label>
                      <Input
                        type="tel"
                        value={enquiryForm.phone}
                        onChange={(e) => setEnquiryForm({...enquiryForm, phone: e.target.value})}
                        placeholder="Your phone number"
                        required
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Message</label>
                      <Textarea
                        value={enquiryForm.message}
                        onChange={(e) => setEnquiryForm({...enquiryForm, message: e.target.value})}
                        placeholder="Your message about this product..."
                        rows={3}
                        className="mt-1"
                      />
                    </div>
                    
                    <div className="flex gap-2">
                      <Button type="submit" className="flex-1" size="sm">
                        Send Enquiry
                      </Button>
                      <Button type="button" variant="outline" onClick={() => navigate("/silver")} size="sm">
                        Back
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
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
      
      <main className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Button variant="ghost" size="sm" onClick={() => navigate("/silver")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Silver Collection
          </Button>
          {product.silver_categories && (
            <>
              <span>/</span>
              <span>{product.silver_categories.name}</span>
            </>
          )}
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
              <img
                src={allImages[currentImageIndex] || "/placeholder.svg"}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              
              {allImages.length > 1 && (
                <>
                  <Button
                    variant="outline"
                    size="icon"
                    className="absolute left-2 top-1/2 transform -translate-y-1/2"
                    onClick={prevImage}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="absolute right-2 top-1/2 transform -translate-y-1/2"
                    onClick={nextImage}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </>
              )}
            </div>
            
            {allImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {allImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`flex-shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 ${
                      index === currentImageIndex ? "border-primary" : "border-transparent"
                    }`}
                  >
                    <img
                      src={image || "/placeholder.svg"}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
              <p className="text-muted-foreground">{product.short_description}</p>
            </div>

            {product.silver_categories && (
              <Badge variant="secondary">{product.silver_categories.name}</Badge>
            )}

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Weight:</span>
                <span className="ml-2">{product.weight}</span>
              </div>
              <div>
                <span className="font-medium">Purity:</span>
                <span className="ml-2">{product.purity}</span>
              </div>
            </div>

            {product.features && product.features.length > 0 && (
              <div>
                <h3 className="font-semibold mb-2">Features:</h3>
                <div className="flex flex-wrap gap-2">
                  {product.features.map((feature, index) => (
                    <Badge key={index} variant="outline">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <Button onClick={scrollToEnquiry} className="flex-1">
                <MessageSquare className="mr-2 h-4 w-4" />
                Send Enquiry
              </Button>
              
              <div className="relative">
                <Button
                  variant="outline"
                  onClick={() => setShowShareMenu(!showShareMenu)}
                >
                  <Share2 className="h-4 w-4" />
                </Button>
                
                {showShareMenu && (
                  <div className="absolute top-full right-0 mt-2 bg-background border rounded-lg shadow-lg p-2 z-10">
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" onClick={() => handleShare("facebook")}>
                        <Facebook className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleShare("twitter")}>
                        <Twitter className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleShare("linkedin")}>
                        <Linkedin className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleShare("copy")}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Product Description */}
        {product.description && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Product Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Enquiry Form */}
        <div ref={enquiryRef}>
          <Card>
            <CardHeader>
              <CardTitle>Send Enquiry</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleEnquirySubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Name *</label>
                    <Input
                      value={enquiryForm.name}
                      onChange={(e) => setEnquiryForm({...enquiryForm, name: e.target.value})}
                      placeholder="Your full name"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Email *</label>
                    <Input
                      type="email"
                      value={enquiryForm.email}
                      onChange={(e) => setEnquiryForm({...enquiryForm, email: e.target.value})}
                      placeholder="your.email@example.com"
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium">Phone *</label>
                  <Input
                    type="tel"
                    value={enquiryForm.phone}
                    onChange={(e) => setEnquiryForm({...enquiryForm, phone: e.target.value})}
                    placeholder="Your phone number"
                    required
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Message</label>
                  <Textarea
                    value={enquiryForm.message}
                    onChange={(e) => setEnquiryForm({...enquiryForm, message: e.target.value})}
                    placeholder="Your message about this product..."
                    rows={4}
                  />
                </div>
                
                <div className="flex gap-4">
                  <Button type="submit" className="flex-1">
                    Send Enquiry
                  </Button>
                  <Button type="button" variant="outline" onClick={() => navigate("/silver")}>
                    Back to Collection
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
      <WhatsAppFloat />
      <ChatGPTWidget />
    </div>
  );
};

export default SilverDetail;