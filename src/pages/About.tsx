import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import PageBanner from "@/components/PageBanner";
import MobileLayout from "@/components/mobile/MobileLayout";
import { useIsMobile } from "@/hooks/use-mobile";
import { Award, Users, Heart, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import aboutImage from "@/assets/new-heritage-banner.jpg";
import AppDownloadSection from "@/components/AppDownloadSection";

const About = () => {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <MobileLayout>
        <div className="space-y-0">
          {/* Mobile About Hero */}
          <div className="relative h-48 overflow-hidden">
            <img
              src={aboutImage}
              alt="About Lakshmi Gold"
              className="w-full h-full object-cover"
              fetchpriority="high"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <h1 className="text-xl font-display font-bold mb-1">About Us</h1>
              <p className="text-sm opacity-90">Excellence in jewelry craftsmanship</p>
            </div>
          </div>

          {/* Mobile About Content */}
          <div className="px-4 py-6 space-y-6">
            <div>
              <h2 className="text-lg font-display font-bold text-primary mb-3">Our Story</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                At Lakshmi R Gold Palace , we have been crafting exquisite jewelry for generations. 
                Our commitment to quality, tradition, and innovation has made us a trusted name in the jewelry industry.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Card className="text-center p-4">
                <Award className="h-8 w-8 text-primary mx-auto mb-2" />
                <h3 className="font-semibold text-sm mb-1">Quality</h3>
                <p className="text-xs text-muted-foreground">Premium craftsmanship</p>
              </Card>
              <Card className="text-center p-4">
                <Users className="h-8 w-8 text-primary mx-auto mb-2" />
                <h3 className="font-semibold text-sm mb-1">Experience</h3>
                <p className="text-xs text-muted-foreground">Generations of expertise</p>
              </Card>
            </div>

            <div>
              <h2 className="text-lg font-display font-bold text-primary mb-3">Our Values</h2>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Heart className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-sm">Passion</h3>
                    <p className="text-xs text-muted-foreground">We pour our heart into every piece</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Star className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-sm">Excellence</h3>
                    <p className="text-xs text-muted-foreground">Uncompromising quality standards</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile App Download Card */}
            <div className="pt-2">
              <AppDownloadSection 
                variant="card" 
                title="Lakshmi Gold Palace App"
                subtitle="Download our mobile app to explore handcrafted jewelry, check daily live gold rates, and manage savings schemes."
              />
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
        {/* Hero Section */}
        <PageBanner
          pageLocation="about"
          fallbackImage={aboutImage}
          fallbackTitle="About Lakshmi R Gold Palace "
          fallbackSubtitle="Excellence in jewelry craftsmanship since generations"
        />

        {/* About Content */}
        <section className="py-16 md:py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-6">
                  About Lakshmi R Gold Palace 
                </h2>
                <p className="text-lg text-foreground/80">
                  Crafting exquisite jewelry since generations
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-12 items-center">
                <div>
                  <h3 className="font-display text-2xl font-bold text-primary mb-4">
                    Our Heritage
                  </h3>
                  <p className="text-foreground/80 mb-4 leading-relaxed">
                    Lakshmi R Gold Palace  has been a trusted name in the jewelry industry for
                    generations. Our commitment to quality, tradition, and innovation has made us
                    a leader in the market.
                  </p>
                  <p className="text-foreground/80 leading-relaxed">
                    We believe in creating jewelry that not only looks beautiful but also holds
                    sentimental value. Each piece is crafted with precision and care, ensuring
                    that it becomes a cherished heirloom for generations to come.
                  </p>
                </div>
                <div>
                  <img
                    src={aboutImage}
                    alt="About Lakshmi Gold"
                    className="rounded-lg shadow-md"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* Our Story */}
        <section className="py-16 md:py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-6">
                  Our Story
                </h2>
                <p className="text-lg text-foreground/80 leading-relaxed">
                  At Lakshmi R Gold Palace , we have been crafting exquisite jewelry for generations. 
                  Our journey began with a simple vision: to create beautiful, high-quality jewelry that 
                  celebrates life's most precious moments.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
                <div>
                  <h3 className="font-display text-2xl font-bold text-primary mb-4">
                    Heritage of Excellence
                  </h3>
                  <p className="text-foreground/80 mb-4 leading-relaxed">
                    Our commitment to quality and tradition has been passed down through generations 
                    of skilled artisans. Each piece we create tells a story of dedication, 
                    craftsmanship, and attention to detail.
                  </p>
                  <p className="text-foreground/80 leading-relaxed">
                    From traditional designs to contemporary styles, we blend the best of both 
                    worlds to create jewelry that is timeless yet modern.
                  </p>
                </div>
                <div className="bg-primary/5 rounded-lg p-8">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary mb-2">25+</div>
                      <div className="text-sm text-foreground/70">Years of Excellence</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary mb-2">1000+</div>
                      <div className="text-sm text-foreground/70">Happy Customers</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary mb-2">500+</div>
                      <div className="text-sm text-foreground/70">Unique Designs</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary mb-2">5</div>
                      <div className="text-sm text-foreground/70">Store Locations</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Our Values */}
        <section className="py-16 md:py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-6">
                  Our Values
                </h2>
                <p className="text-lg text-foreground/80">
                  The principles that guide everything we do
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                <Card className="text-center p-8 hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <Award className="h-12 w-12 text-primary mx-auto mb-4" />
                    <h3 className="font-display text-xl font-bold text-primary mb-3">Quality</h3>
                    <p className="text-foreground/80">
                      We never compromise on quality. Every piece is crafted with the finest 
                      materials and meticulous attention to detail.
                    </p>
                  </CardContent>
                </Card>

                <Card className="text-center p-8 hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <Users className="h-12 w-12 text-primary mx-auto mb-4" />
                    <h3 className="font-display text-xl font-bold text-primary mb-3">Trust</h3>
                    <p className="text-foreground/80">
                      Built on generations of trust, we maintain transparency and honesty 
                      in all our relationships with customers.
                    </p>
                  </CardContent>
                </Card>

                <Card className="text-center p-8 hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <Heart className="h-12 w-12 text-primary mx-auto mb-4" />
                    <h3 className="font-display text-xl font-bold text-primary mb-3">Passion</h3>
                    <p className="text-foreground/80">
                      Our passion for jewelry drives us to create pieces that celebrate 
                      life's most precious moments.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Mobile App Download Section */}
        <AppDownloadSection />

        {/* Call to Action */}
        <section className="py-16 md:py-20 bg-primary text-white">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="font-display text-3xl md:text-4xl font-bold mb-6">
                Experience Our Craftsmanship
              </h2>
              <p className="text-lg md:text-xl opacity-90 mb-8 leading-relaxed">
                Visit our stores to explore our collection and witness the artistry 
                that goes into every piece we create.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a 
                  href="/store-locator" 
                  className="bg-white text-primary px-8 py-3 rounded-lg font-semibold hover:bg-white/90 transition-colors"
                >
                  Find Our Stores
                </a>
                <a 
                  href="/contact" 
                  className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-primary transition-colors"
                >
                  Contact Us
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <WhatsAppFloat />
    </div>
  );
};

export default About;
