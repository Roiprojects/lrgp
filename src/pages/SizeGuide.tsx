import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileLayout from "@/components/mobile/MobileLayout";
import { useIsMobile } from "@/hooks/use-mobile";
import { Ruler, Hand, Circle, Square } from "lucide-react";

const SizeGuide = () => {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <MobileLayout>
        <div className="space-y-0">
          <div className="px-4 py-6">
            <div className="text-center mb-8">
              <h1 className="font-display text-2xl font-bold text-primary mb-2">
                Size Guide
              </h1>
              <p className="text-muted-foreground">
                Find your perfect fit with our comprehensive size guide
              </p>
            </div>

            <div className="space-y-6">
              <div className="bg-background border border-border rounded-lg p-4 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <Circle className="h-5 w-5 text-primary" />
                  <h2 className="font-display text-lg font-bold text-primary">Ring Sizes</h2>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Indian ring size chart for accurate fitting.
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2">Indian Size</th>
                        <th className="text-left py-2">Diameter (mm)</th>
                        <th className="text-left py-2">US Size</th>
                      </tr>
                    </thead>
                    <tbody className="text-muted-foreground">
                      <tr><td>10</td><td>15.7</td><td>5</td></tr>
                      <tr><td>12</td><td>16.5</td><td>6</td></tr>
                      <tr><td>14</td><td>17.3</td><td>7</td></tr>
                      <tr><td>16</td><td>18.1</td><td>8</td></tr>
                      <tr><td>18</td><td>18.9</td><td>9</td></tr>
                      <tr><td>20</td><td>19.8</td><td>10</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-background border border-border rounded-lg p-4 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <Hand className="h-5 w-5 text-primary" />
                  <h2 className="font-display text-lg font-bold text-primary">Bangle Sizes</h2>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Traditional Indian bangle sizing guide.
                </p>
                <div className="space-y-2 text-xs text-muted-foreground">
                  <div><strong>2-0:</strong> 2.0 inches (Extra Small)</div>
                  <div><strong>2-2:</strong> 2.2 inches (Small)</div>
                  <div><strong>2-4:</strong> 2.4 inches (Medium)</div>
                  <div><strong>2-6:</strong> 2.6 inches (Large)</div>
                  <div><strong>2-8:</strong> 2.8 inches (Extra Large)</div>
                </div>
              </div>

              <div className="bg-background border border-border rounded-lg p-4 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <Ruler className="h-5 w-5 text-primary" />
                  <h2 className="font-display text-lg font-bold text-primary">Chain Lengths</h2>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Popular chain lengths and their positioning.
                </p>
                <div className="space-y-2 text-xs text-muted-foreground">
                  <div><strong>16":</strong> Choker length, sits at base of neck</div>
                  <div><strong>18":</strong> Princess length, just below throat</div>
                  <div><strong>20":</strong> Matinee length, over collar bone</div>
                  <div><strong>24":</strong> Opera length, below collar bone</div>
                  <div><strong>30"+:</strong> Rope length, at or below bustline</div>
                </div>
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
              Jewelry Size Guide
            </h1>
            
            <div className="prose prose-lg max-w-none space-y-8 text-foreground/80">
              <section>
                <div className="flex items-center gap-3 mb-4">
                  <Circle className="h-6 w-6 text-primary" />
                  <h2 className="font-display text-2xl font-bold text-primary">Ring Sizing</h2>
                </div>
                <p>Finding the perfect ring size is crucial for comfort and security. Use our Indian standard size chart below:</p>
                
                <div className="bg-primary/5 rounded-lg p-6 overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-primary/20">
                        <th className="text-left py-3 px-4">Indian Size</th>
                        <th className="text-left py-3 px-4">Diameter (mm)</th>
                        <th className="text-left py-3 px-4">Circumference (mm)</th>
                        <th className="text-left py-3 px-4">US Size</th>
                        <th className="text-left py-3 px-4">UK Size</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm">
                      <tr><td className="py-2 px-4">8</td><td>14.9</td><td>46.8</td><td>4</td><td>H</td></tr>
                      <tr><td className="py-2 px-4">10</td><td>15.7</td><td>49.3</td><td>5</td><td>J</td></tr>
                      <tr><td className="py-2 px-4">12</td><td>16.5</td><td>51.8</td><td>6</td><td>L</td></tr>
                      <tr><td className="py-2 px-4">14</td><td>17.3</td><td>54.4</td><td>7</td><td>N</td></tr>
                      <tr><td className="py-2 px-4">16</td><td>18.1</td><td>56.9</td><td>8</td><td>P</td></tr>
                      <tr><td className="py-2 px-4">18</td><td>18.9</td><td>59.5</td><td>9</td><td>R</td></tr>
                      <tr><td className="py-2 px-4">20</td><td>19.8</td><td>62.1</td><td>10</td><td>T</td></tr>
                      <tr><td className="py-2 px-4">22</td><td>20.6</td><td>64.6</td><td>11</td><td>V</td></tr>
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 p-4 bg-accent/10 rounded-lg">
                  <p className="text-sm"><strong>How to measure:</strong> Use a string around your finger, mark where it overlaps, then measure the length against a ruler.</p>
                </div>
              </section>

              <section>
                <div className="flex items-center gap-3 mb-4">
                  <Hand className="h-6 w-6 text-primary" />
                  <h2 className="font-display text-2xl font-bold text-primary">Bangle & Bracelet Sizing</h2>
                </div>
                <p>Traditional Indian bangles follow a unique sizing system based on hand width and comfort:</p>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-primary/5 rounded-lg p-6">
                    <h3 className="font-semibold mb-3">Bangle Sizes (Indian Standard)</h3>
                    <div className="space-y-2 text-sm">
                      <div><strong>2-0:</strong> 2.0 inches diameter (Extra Small)</div>
                      <div><strong>2-2:</strong> 2.2 inches diameter (Small)</div>
                      <div><strong>2-4:</strong> 2.4 inches diameter (Medium)</div>
                      <div><strong>2-6:</strong> 2.6 inches diameter (Large)</div>
                      <div><strong>2-8:</strong> 2.8 inches diameter (Extra Large)</div>
                      <div><strong>2-10:</strong> 3.0 inches diameter (XXL)</div>
                    </div>
                  </div>
                  
                  <div className="bg-primary/5 rounded-lg p-6">
                    <h3 className="font-semibold mb-3">Bracelet Lengths</h3>
                    <div className="space-y-2 text-sm">
                      <div><strong>6.5":</strong> Petite wrist (kids/teens)</div>
                      <div><strong>7.0":</strong> Small wrist (standard women's)</div>
                      <div><strong>7.5":</strong> Medium wrist (average women's)</div>
                      <div><strong>8.0":</strong> Large wrist (men's/plus size)</div>
                      <div><strong>8.5":</strong> Extra large wrist</div>
                    </div>
                  </div>
                </div>
              </section>

              <section>
                <div className="flex items-center gap-3 mb-4">
                  <Ruler className="h-6 w-6 text-primary" />
                  <h2 className="font-display text-2xl font-bold text-primary">Necklace & Chain Lengths</h2>
                </div>
                <p>Choose the perfect necklace length based on neckline and style preference:</p>
                
                <div className="bg-primary/5 rounded-lg p-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold mb-3">Traditional Lengths</h3>
                      <div className="space-y-2 text-sm">
                        <div><strong>14-16":</strong> Choker - sits snugly around neck</div>
                        <div><strong>16-18":</strong> Princess - sits just below throat</div>
                        <div><strong>18-20":</strong> Matinee - rests on upper chest</div>
                        <div><strong>20-24":</strong> Opera - falls below collar bone</div>
                        <div><strong>28-36":</strong> Rope - hangs at bustline or below</div>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="font-semibold mb-3">Indian Traditional</h3>
                      <div className="space-y-2 text-sm">
                        <div><strong>Short Haar:</strong> 16-18 inches</div>
                        <div><strong>Medium Haar:</strong> 20-24 inches</div>
                        <div><strong>Long Haar:</strong> 28-32 inches</div>
                        <div><strong>Mala:</strong> 36+ inches (can be doubled)</div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section>
                <div className="flex items-center gap-3 mb-4">
                  <Square className="h-6 w-6 text-primary" />
                  <h2 className="font-display text-2xl font-bold text-primary">Earring Guide</h2>
                </div>
                <p>Different earring styles and their typical measurements:</p>
                
                <ul className="list-disc pl-6 space-y-2">
                  <li><strong>Studs:</strong> 2-8mm diameter (most popular: 4-6mm)</li>
                  <li><strong>Small hoops:</strong> 10-20mm diameter</li>
                  <li><strong>Medium hoops:</strong> 25-40mm diameter</li>
                  <li><strong>Large hoops:</strong> 50mm+ diameter</li>
                  <li><strong>Drop earrings:</strong> 10-50mm length from ear</li>
                  <li><strong>Chandelier:</strong> 50mm+ length (statement pieces)</li>
                </ul>
              </section>

              <div className="bg-primary/5 rounded-lg p-6 mt-8">
                <h3 className="font-semibold mb-3">Need Help with Sizing?</h3>
                <p className="text-sm mb-3">Our jewelry experts are here to help you find the perfect fit.</p>
                <div className="space-y-2 text-sm">
                  <p><strong>Free sizing service:</strong> Available at all our showrooms</p>
                  <p><strong>Home sizing kit:</strong> Request a sizing kit for rings and bangles</p>
                  <p><strong>Video consultation:</strong> Virtual sizing assistance available</p>
                  <p><strong>Contact:</strong> <a href="mailto:sizing@shrilakshmigold.com" className="text-primary hover:underline">sizing@shrilakshmigold.com</a></p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SizeGuide;