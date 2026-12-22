import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileLayout from "@/components/mobile/MobileLayout";
import { useIsMobile } from "@/hooks/use-mobile";
import { Package, Truck, Clock, Shield } from "lucide-react";

const ShippingPolicy = () => {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <MobileLayout>
        <div className="space-y-0">
          <div className="px-4 py-6">
            <div className="text-center mb-8">
              <h1 className="font-display text-2xl font-bold text-primary mb-2">
                Shipping Policy
              </h1>
              <p className="text-muted-foreground">
                Information about our shipping process and delivery
              </p>
            </div>

            <div className="space-y-6">
              <div className="bg-background border border-border rounded-lg p-4 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <Package className="h-5 w-5 text-primary" />
                  <h2 className="font-display text-lg font-bold text-primary">Shipping Areas</h2>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  We provide secure shipping across India for our precious jewelry items.
                </p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• All major cities and towns in India</li>
                  <li>• Metro cities: 1-2 business days</li>
                  <li>• Tier 2 cities: 2-3 business days</li>
                  <li>• Remote areas: 3-5 business days</li>
                </ul>
              </div>

              <div className="bg-background border border-border rounded-lg p-4 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <Shield className="h-5 w-5 text-primary" />
                  <h2 className="font-display text-lg font-bold text-primary">Security</h2>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  All jewelry items are shipped with full insurance and tracking.
                </p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Fully insured packages</li>
                  <li>• Tamper-proof packaging</li>
                  <li>• Real-time tracking available</li>
                  <li>• Signature required on delivery</li>
                </ul>
              </div>

              <div className="bg-background border border-border rounded-lg p-4 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <Clock className="h-5 w-5 text-primary" />
                  <h2 className="font-display text-lg font-bold text-primary">Processing Time</h2>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Order processing times vary based on product type.
                </p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Ready-to-ship items: 1 business day</li>
                  <li>• Custom jewelry: 7-15 business days</li>
                  <li>• Made-to-order items: 15-30 business days</li>
                  <li>• Special occasions: Contact for timeline</li>
                </ul>
              </div>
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
              Shipping Policy
            </h1>
            
            <div className="prose prose-lg max-w-none space-y-8 text-foreground/80">
              <section>
                <div className="flex items-center gap-3 mb-4">
                  <Package className="h-6 w-6 text-primary" />
                  <h2 className="font-display text-2xl font-bold text-primary">Shipping Coverage</h2>
                </div>
                <p>LAKSHMI R GOLD PALACE LLP offers secure nationwide shipping across India. We understand the value of your precious jewelry and ensure safe, timely delivery.</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>All major cities and towns in India</li>
                  <li>Metro cities: 1-2 business days delivery</li>
                  <li>Tier 2 cities: 2-3 business days delivery</li>
                  <li>Remote locations: 3-5 business days delivery</li>
                </ul>
              </section>

              <section>
                <div className="flex items-center gap-3 mb-4">
                  <Shield className="h-6 w-6 text-primary" />
                  <h2 className="font-display text-2xl font-bold text-primary">Security & Insurance</h2>
                </div>
                <p>Your jewelry is precious to us. Every shipment includes comprehensive security measures:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Fully insured packages up to declared value</li>
                  <li>Tamper-proof, discreet packaging</li>
                  <li>Real-time tracking with SMS/email updates</li>
                  <li>Signature confirmation required on delivery</li>
                  <li>Video recording of packaging process available upon request</li>
                </ul>
              </section>

              <section>
                <div className="flex items-center gap-3 mb-4">
                  <Clock className="h-6 w-6 text-primary" />
                  <h2 className="font-display text-2xl font-bold text-primary">Processing Time</h2>
                </div>
                <p>Processing times depend on the type of jewelry and customization required:</p>
                <div className="bg-primary/5 rounded-lg p-6 space-y-3">
                  <div><strong>Ready-to-ship items:</strong> 1 business day</div>
                  <div><strong>Custom jewelry:</strong> 7-15 business days</div>
                  <div><strong>Made-to-order pieces:</strong> 15-30 business days</div>
                  <div><strong>Bridal collections:</strong> 30-45 business days</div>
                </div>
              </section>

              <section>
                <div className="flex items-center gap-3 mb-4">
                  <Truck className="h-6 w-6 text-primary" />
                  <h2 className="font-display text-2xl font-bold text-primary">Shipping Charges</h2>
                </div>
                <p>Transparent shipping charges with no hidden fees:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Free shipping on orders above ₹50,000</li>
                  <li>Standard shipping: ₹500 (within metro cities)</li>
                  <li>Express shipping: ₹1,000 (next day delivery in select cities)</li>
                  <li>Remote area surcharge: ₹200 additional</li>
                </ul>
              </section>

              <div className="bg-primary/5 rounded-lg p-6 mt-8">
                <p className="text-sm"><strong>Last Updated:</strong> January 2024</p>
                <p className="text-sm mt-2">For specific shipping queries, contact us at <a href="mailto:shipping@shrilakshmigold.com" className="text-primary hover:underline">shipping@shrilakshmigold.com</a></p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ShippingPolicy;