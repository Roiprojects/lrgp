import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileLayout from "@/components/mobile/MobileLayout";
import { useIsMobile } from "@/hooks/use-mobile";
import { RotateCcw, Clock, Shield, AlertTriangle } from "lucide-react";

const ReturnPolicy = () => {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <MobileLayout>
        <div className="space-y-0">
          <div className="px-4 py-6">
            <div className="text-center mb-8">
              <h1 className="font-display text-2xl font-bold text-primary mb-2">
                Return Policy
              </h1>
              <p className="text-muted-foreground">
                Easy returns and exchanges for your peace of mind
              </p>
            </div>

            <div className="space-y-6">
              <div className="bg-background border border-border rounded-lg p-4 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <RotateCcw className="h-5 w-5 text-primary" />
                  <h2 className="font-display text-lg font-bold text-primary">Return Period</h2>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  We offer flexible return options for different product categories.
                </p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Gold jewelry: 7 days from delivery</li>
                  <li>• Diamond jewelry: 3 days from delivery</li>
                  <li>• Custom jewelry: Exchange only</li>
                  <li>• Gifted items: 15 days with gift receipt</li>
                </ul>
              </div>

              <div className="bg-background border border-border rounded-lg p-4 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <Shield className="h-5 w-5 text-primary" />
                  <h2 className="font-display text-lg font-bold text-primary">Conditions</h2>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Items must meet certain conditions for returns and exchanges.
                </p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Original packaging and certificates</li>
                  <li>• No damage or wear marks</li>
                  <li>• All original accessories included</li>
                  <li>• Valid purchase receipt required</li>
                </ul>
              </div>

              <div className="bg-background border border-border rounded-lg p-4 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <AlertTriangle className="h-5 w-5 text-primary" />
                  <h2 className="font-display text-lg font-bold text-primary">Exclusions</h2>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Some items cannot be returned due to their nature.
                </p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Personalized/engraved jewelry</li>
                  <li>• Altered or resized items</li>
                  <li>• Pierced earrings (hygiene reasons)</li>
                  <li>• Sale/clearance items (final sale)</li>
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
              Return & Exchange Policy
            </h1>
            
            <div className="prose prose-lg max-w-none space-y-8 text-foreground/80">
              <section>
                <div className="flex items-center gap-3 mb-4">
                  <RotateCcw className="h-6 w-6 text-primary" />
                  <h2 className="font-display text-2xl font-bold text-primary">Return Timeline</h2>
                </div>
                <p>We want you to be completely satisfied with your purchase. Our return policy is designed to give you flexibility while maintaining the integrity of our precious jewelry.</p>
                <div className="bg-primary/5 rounded-lg p-6 space-y-3">
                  <div><strong>Gold Jewelry:</strong> 7 days from delivery date</div>
                  <div><strong>Diamond Jewelry:</strong> 3 days from delivery date</div>
                  <div><strong>Custom/Made-to-order:</strong> Exchange only within 3 days</div>
                  <div><strong>Gifted Items:</strong> 15 days with valid gift receipt</div>
                </div>
              </section>

              <section>
                <div className="flex items-center gap-3 mb-4">
                  <Shield className="h-6 w-6 text-primary" />
                  <h2 className="font-display text-2xl font-bold text-primary">Return Conditions</h2>
                </div>
                <p>To ensure a smooth return process, please ensure your jewelry meets these conditions:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Item must be in original, unworn condition</li>
                  <li>All original packaging, certificates, and accessories included</li>
                  <li>No scratches, dents, or signs of wear</li>
                  <li>Valid purchase receipt or invoice required</li>
                  <li>Hallmark certificates and quality assurance documents intact</li>
                </ul>
              </section>

              <section>
                <div className="flex items-center gap-3 mb-4">
                  <Clock className="h-6 w-6 text-primary" />
                  <h2 className="font-display text-2xl font-bold text-primary">Return Process</h2>
                </div>
                <p>Our return process is simple and hassle-free:</p>
                <ol className="list-decimal pl-6 space-y-2">
                  <li>Contact our customer service team at returns@shrilakshmigold.com</li>
                  <li>Provide your order number and reason for return</li>
                  <li>Receive return authorization and shipping instructions</li>
                  <li>Package the item securely with all original contents</li>
                  <li>Ship using our provided courier service (free pickup available)</li>
                  <li>Refund processed within 7-10 business days after inspection</li>
                </ol>
              </section>

              <section>
                <div className="flex items-center gap-3 mb-4">
                  <AlertTriangle className="h-6 w-6 text-primary" />
                  <h2 className="font-display text-2xl font-bold text-primary">Non-Returnable Items</h2>
                </div>
                <p>For hygiene and customization reasons, the following items cannot be returned:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Personalized or engraved jewelry</li>
                  <li>Items that have been altered, resized, or modified</li>
                  <li>Pierced earrings and nose pins (for hygiene reasons)</li>
                  <li>Sale, clearance, or promotional items marked as "Final Sale"</li>
                  <li>Items purchased using special schemes or installment plans</li>
                </ul>
              </section>

              <section>
                <h2 className="font-display text-2xl font-bold text-primary mb-4">Refund Policy</h2>
                <p>Refunds are processed back to the original payment method:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Cash purchases: Refund via bank transfer or store credit</li>
                  <li>Card payments: Refund to original card within 7-10 business days</li>
                  <li>UPI/Digital payments: Refund within 3-5 business days</li>
                  <li>Store credit: Available for immediate use on new purchases</li>
                </ul>
              </section>

              <div className="bg-primary/5 rounded-lg p-6 mt-8">
                <p className="text-sm"><strong>Last Updated:</strong> January 2024</p>
                <p className="text-sm mt-2">For return assistance, contact us at <a href="mailto:returns@shrilakshmigold.com" className="text-primary hover:underline">returns@shrilakshmigold.com</a> or call our customer service.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ReturnPolicy;