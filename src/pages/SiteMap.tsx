import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileLayout from "@/components/mobile/MobileLayout";
import { useIsMobile } from "@/hooks/use-mobile";
import { ExternalLink } from "lucide-react";

const SiteMap = () => {
  const isMobile = useIsMobile();
  
  const siteStructure = [
    {
      section: "Main Pages",
      pages: [
        { name: "Home", path: "/" },
        { name: "About Us", path: "/about" },
        { name: "Our Founder", path: "/our-founder" },
        { name: "Store Locator", path: "/store-locator" },
        { name: "Custom Jewellery & Schemes", path: "/custom-jewellery" },
        { name: "Shopping", path: "/shopping" },
        { name: "Product Details", path: "/product-detail" },
        { name: "Contact", path: "/contact" },
        { name: "Thank You", path: "/thank-you" }
      ]
    },
    {
      section: "Policies & Support",
      pages: [
        { name: "Shipping Policy", path: "/shipping-policy" },
        { name: "Return Policy", path: "/return-policy" },
        { name: "Privacy Policy", path: "/privacy" },
        { name: "Terms of Service", path: "/terms" },
        { name: "Size Guide", path: "/size-guide" }
      ]
    },
    {
      section: "Administrative",
      pages: [
        { name: "Site Map", path: "/sitemap" },
        { name: "Admin Login", path: "/admin/login" },
        { name: "Page Overview", path: "/page-overview" }
      ]
    }
  ];

  if (isMobile) {
    return (
      <MobileLayout>
        <div className="space-y-0">
          <div className="px-4 py-6">
            <div className="text-center mb-8">
              <h1 className="font-display text-2xl font-bold text-primary mb-2">
                Site Map
              </h1>
              <p className="text-muted-foreground">
                Navigate through all our pages
              </p>
            </div>
            
            <div className="space-y-6">
              {siteStructure.map((section) => (
                <div key={section.section} className="bg-background border border-border rounded-lg p-4 shadow-sm">
                  <h2 className="font-display text-lg font-bold text-primary mb-3">
                    {section.section}
                  </h2>
                  <div className="space-y-2">
                    {section.pages.map((page) => (
                      <a
                        key={page.path}
                        href={page.path}
                        className="flex items-center gap-2 text-foreground hover:text-primary transition-colors p-2 rounded hover:bg-muted/30 text-sm"
                      >
                        <ExternalLink className="h-4 w-4" />
                        {page.name}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </MobileLayout>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="w-full py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h1 className="font-display text-3xl md:text-4xl font-bold text-primary mb-8 text-center">
              Site Map
            </h1>
            
            <div className="space-y-8">
              {siteStructure.map((section) => (
                <div key={section.section} className="bg-background border border-border rounded-lg p-6 shadow-luxury">
                  <h2 className="font-display text-xl font-bold text-primary mb-4">
                    {section.section}
                  </h2>
                  <div className="grid md:grid-cols-2 gap-3">
                    {section.pages.map((page) => (
                      <a
                        key={page.path}
                        href={page.path}
                        className="flex items-center gap-2 text-foreground hover:text-primary transition-colors p-2 rounded hover:bg-muted/30"
                      >
                        <ExternalLink className="h-4 w-4" />
                        {page.name}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SiteMap;