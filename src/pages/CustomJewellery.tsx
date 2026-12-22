import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileLayout from "@/components/mobile/MobileLayout";
import { useIsPhone } from "@/hooks/use-mobile";
import { Sparkles, Award, ArrowRight, Loader2, Download } from "lucide-react";
import { APP_LINKS } from "@/components/AppDownloadSection";
import SchemeHighlightsShowcase from "@/components/SchemeHighlightsShowcase";
import { Button } from "@/components/ui/button";
import brightCustomBanner from "@/assets/bright-custom-banner.jpg";
import { useToast } from "@/hooks/use-toast";

interface Scheme {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  features: string[] | null;
  benefits: string | null;
  duration: string | null;
  min_amount: string | null;
  scheme_type: string | null;
  image_url: string | null;
  is_active: boolean;
  sort_order: number;
}

const DEFAULT_SCHEMES: Scheme[] = [
  {
    id: "318f7bd2-791d-447f-9e74-69402a50e647",
    title: "AISHWARYA GOLD SAVINGS SCHEME NO-1",
    subtitle: "11 Month Savings Plan",
    description: "11 Month Plan : Members who pay monthly instalment regularly for 11 month will get one instalment free as bonus.",
    features: [
      "Scheme like gold planes with 0% Making charges. wastage is applicable",
      "Members are not eligible to get cash back or buy gold coins"
    ],
    benefits: "0% making charges on gold jewellry, 100% exchange value, 100% HUID Hallmarked gold jewellry",
    duration: "11 Months",
    min_amount: "1000",
    scheme_type: "savings",
    image_url: "/lovable-uploads/schemes/1774855772222_d666jzl.jpeg",
    is_active: true,
    sort_order: 0
  },
  {
    id: "0198930b-c790-438a-99d9-6f7e574c8d5b",
    title: "AISHWARYA GOLD PURCHASE SCHEME NO.2",
    subtitle: "Accumulated Gold Purchase",
    description: "Pay 11 Month and receive the accumulated gold weight equivalent to the total instalment paid at the end of the scheme you will pay only 9% wastage with no additional marking charge.",
    features: [
      "This scheme gold planes with 0% making charges.",
      "Customer can purchase any gold items (jewellery) with 9% wastage only"
    ],
    benefits: "wastage only 9% and 0% making charges on gold jewellry, 100% exchange value, 100% HUID Hallmarked gold jewellry",
    duration: "11 Months",
    min_amount: "1000",
    scheme_type: "savings",
    image_url: "/lovable-uploads/schemes/1774867811045_o0aicsm.jpeg",
    is_active: true,
    sort_order: 0
  }
];

const CustomJewellery = () => {
  const [schemes, setSchemes] = useState<Scheme[]>(DEFAULT_SCHEMES);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const isPhone = useIsPhone();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Custom Jewellery | Lakshmi R Gold Palace ";
    fetchSchemes();
    return onDatabaseUpdated(['jewelry_schemes'], fetchSchemes);
  }, []);

  const fetchSchemes = async () => {
    try {
      const { data, error } = await supabase
        .from('jewelry_schemes')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (!error && data && data.length > 0) {
        setSchemes(data);
      }
    } catch (error: any) {
      console.error('Error fetching schemes:', error);
    } finally {
      setLoading(false);
    }
  };

  const content = (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <div className="relative h-[40vh] md:h-[50vh] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={brightCustomBanner}
            alt="Custom Jewellery Services"
            className="w-full h-full object-cover"
            fetchpriority="high"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center text-center px-4">
          <div className="animate-fade-up">
            <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-4">
              Custom Jewelry Schemes
            </h1>
            <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto">
              Flexible plans designed to make your jewelry dreams come true
            </p>
          </div>
        </div>
      </div>

      {/* Schemes Section - Simplified Cards */}
      <div className="bg-gradient-to-b from-background to-muted/30 py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 animate-fade-up">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              Our Exclusive Schemes
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Choose the perfect plan that suits your needs and budget
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {schemes.map((scheme, index) => (
                <div
                  key={scheme.id}
                  className="bg-card rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500 overflow-hidden border border-border hover:border-primary/50 group cursor-pointer"
                  style={{ animationDelay: `${index * 0.1}s` }}
                  onClick={() => navigate(`/custom-jewellery/${scheme.id}`)}
                >
                  {scheme.image_url && (
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={scheme.image_url}
                        alt={scheme.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.src = "/lovable-uploads/schemes/1774855772222_d666jzl.jpeg";
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    </div>
                  )}
                  
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="text-2xl font-display font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                          {scheme.title}
                        </h3>
                        {scheme.subtitle && (
                          <p className="text-sm text-muted-foreground font-medium">
                            {scheme.subtitle}
                          </p>
                        )}
                      </div>
                      <Sparkles className="h-6 w-6 text-primary flex-shrink-0" />
                    </div>

                    {scheme.description && (
                      <p className="text-muted-foreground mb-4 leading-relaxed line-clamp-2">
                        {scheme.description}
                      </p>
                    )}

                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                      {scheme.duration && (
                        <span className="bg-primary/10 text-primary px-3 py-1 rounded-full">
                          {scheme.duration}
                        </span>
                      )}
                      {scheme.min_amount && (
                        <span className="font-semibold text-foreground">
                          From {scheme.min_amount}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <Button
                        className="w-full px-3 text-xs sm:text-sm group/btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/custom-jewellery/${scheme.id}`);
                        }}
                      >
                        Enquire &amp; Enroll
                        <ArrowRight className="ml-1.5 h-4 w-4 shrink-0 group-hover/btn:translate-x-1 transition-transform" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full px-3 text-xs sm:text-sm border-primary text-primary hover:bg-primary hover:text-primary-foreground font-semibold"
                        asChild
                      >
                        <a
                          href={APP_LINKS.googlePlay}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Download className="mr-1.5 h-4 w-4 shrink-0" />
                          Download App
                        </a>
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && schemes.length === 0 && (
            <div className="text-center py-20">
              <p className="text-muted-foreground text-lg">
                No schemes available at the moment. Please check back later.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Royal Brochure Highlights & Special Offer Showcase (Above Why Choose Our Schemes) */}
      <SchemeHighlightsShowcase
        onSelectScheme={(idx) => {
          const target = schemes[idx] || schemes[0];
          if (target) navigate(`/custom-jewellery/${target.id}`);
        }}
      />

      {/* Why Choose Us - Simplified */}
      <div className="bg-background py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              Why Choose Our Schemes?
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center p-6 animate-slide-up">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Certified Quality</h3>
              <p className="text-muted-foreground">BIS hallmarked gold guarantee</p>
            </div>

            <div className="text-center p-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Transparent Pricing</h3>
              <p className="text-muted-foreground">No hidden costs on all schemes</p>
            </div>

            <div className="text-center p-6 animate-slide-up" style={{ animationDelay: '0.4s' }}>
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Flexible Options</h3>
              <p className="text-muted-foreground">Plans to suit your budget</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-primary via-primary-glow to-secondary text-primary-foreground py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-6">
            Ready to Start Your Jewelry Journey?
          </h2>
          <p className="text-lg md:text-xl mb-8 max-w-2xl mx-auto text-primary-foreground/90">
            Visit our showroom or contact us to learn more about our schemes
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-accent hover:bg-accent/90 text-primary font-semibold"
              asChild
            >
              <a href="/store-locator">Find Our Stores</a>
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="border-white text-white hover:bg-white hover:text-primary"
              asChild
            >
              <a href="/contact">Contact Us</a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  if (isPhone) {
    return <MobileLayout>{content}</MobileLayout>;
  }

  return (
    <>
      <Header />
      {content}
      <Footer />
    </>
  );
};

export default CustomJewellery;
