import productBombayHaara from "@/assets/product-bombay-haara.jpg";
import productFancyChoker from "@/assets/product-fancy-choker.jpg";
import { Sparkles, Award, Shield } from "lucide-react";

const MobileVideoSection = () => {
  const heroImages = [
    productBombayHaara,
    productFancyChoker,
  ];

  return (
    <section className="px-4 py-6 bg-background">
      <div className="text-center mb-4">
        <h2 className="text-xl font-display font-bold text-primary mb-2">
          Experience Our Legacy
        </h2>
        <p className="text-sm text-muted-foreground">
          The artistry and craftsmanship behind every piece
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {heroImages.map((img, idx) => (
          <div key={idx} className="relative rounded-xl overflow-hidden shadow-luxury">
            <div className="aspect-[3/4] relative">
              <img
                src={img}
                alt={`Craftsmanship ${idx + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Trust Indicators */}
      <div className="grid grid-cols-3 gap-3 mt-4">
        <div className="flex flex-col items-center text-center text-muted-foreground">
          <Award className="h-5 w-5 text-amber-500 mb-1" />
          <span className="text-[10px] font-body">Certified Authentic</span>
        </div>
        <div className="flex flex-col items-center text-center text-muted-foreground">
          <Shield className="h-5 w-5 text-amber-500 mb-1" />
          <span className="text-[10px] font-body">Lifetime Warranty</span>
        </div>
        <div className="flex flex-col items-center text-center text-muted-foreground">
          <Sparkles className="h-5 w-5 text-amber-500 mb-1" />
          <span className="text-[10px] font-body">Premium Quality</span>
        </div>
      </div>
    </section>
  );
};

export default MobileVideoSection;
