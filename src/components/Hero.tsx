import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Sparkles, Award, Shield, ArrowUpRight } from "lucide-react";

import productBombayHaara from "@/assets/product-bombay-haara.jpg";
import productFancyChoker from "@/assets/product-fancy-choker.jpg";

const Hero = () => {
  return (
    <section id="hero-section" className="py-12 md:py-20 bg-background w-full overflow-hidden">
      <div className="container mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Text Content */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center space-x-2 text-[#586721] font-body">
              <Sparkles className="h-4 w-4 md:h-5 md:w-5 text-[#586721]" />
              <span className="text-xs md:text-sm font-semibold uppercase tracking-widest text-[#586721]">
                HERITAGE SINCE GENERATIONS
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-bold text-[#1b3b22] leading-[1.1] tracking-tight">
              Timeless<br />
              <span className="text-[#586721]">Elegance</span><br />
              Crafted
            </h1>

            <p className="text-base md:text-lg text-muted-foreground font-body leading-relaxed max-w-lg">
              Discover exquisite jewelry that celebrates life's precious moments.
              From traditional gold to contemporary diamonds, each piece tells a story
              of craftsmanship and trust.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button asChild size="lg" className="bg-[#586721] hover:bg-[#475419] text-white rounded-xl px-8 py-6 text-base font-body shadow-sm">
                <Link to="/shopping">Explore Collections</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="bg-white hover:bg-gray-50 text-[#1b3b22] border border-gray-200 rounded-xl px-8 py-6 text-base font-body shadow-sm">
                <Link to="/contact">Enquiry Now</Link>
              </Button>
            </div>
          </div>

          {/* Right Dual Showcase Cards — Side by Side Handcrafted Jewellery */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4 md:gap-6 items-stretch">
            
            {/* Showcase Card 1 — Bombay Haara */}
            <Link
              to="/shopping"
              className="group h-[380px] sm:h-[460px] md:h-[500px] w-full rounded-2xl md:rounded-[1.75rem] overflow-hidden shadow-xl border border-gray-200/80 bg-white relative flex flex-col justify-end p-4 md:p-6 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1"
            >
              <img
                src={productBombayHaara}
                alt="Classical Bombay Haara"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              
              <div className="relative z-10 text-white space-y-1">
                <span className="inline-block text-[11px] md:text-xs font-semibold uppercase tracking-wider text-[#f5d77f]">
                  Heritage Collection
                </span>
                <h3 className="text-base md:text-xl font-display font-bold leading-tight group-hover:text-[#f5d77f] transition-colors flex items-center justify-between">
                  Antique Haara
                  <ArrowUpRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-xs text-gray-300 line-clamp-1">100% 22K Hallmarked Gold</p>
              </div>
            </Link>

            {/* Showcase Card 2 — Bridal Choker */}
            <Link
              to="/shopping"
              className="group h-[380px] sm:h-[460px] md:h-[500px] w-full rounded-2xl md:rounded-[1.75rem] overflow-hidden shadow-xl border border-gray-200/80 bg-white relative flex flex-col justify-end p-4 md:p-6 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1"
            >
              <img
                src={productFancyChoker}
                alt="Royal Bridal Choker"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              
              <div className="relative z-10 text-white space-y-1">
                <span className="inline-block text-[11px] md:text-xs font-semibold uppercase tracking-wider text-[#f5d77f]">
                  Bridal Collection
                </span>
                <h3 className="text-base md:text-xl font-display font-bold leading-tight group-hover:text-[#f5d77f] transition-colors flex items-center justify-between">
                  Royal Chokers
                  <ArrowUpRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-xs text-gray-300 line-clamp-1">Mastercrafted Bridal Sets</p>
              </div>
            </Link>

          </div>

        </div>

        {/* Bottom Trust Indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-10 border-t border-amber-200/40 mt-12">
          <div className="flex items-center justify-center sm:justify-start space-x-2.5 text-gray-700">
            <Award className="h-5 w-5 text-[#586721] flex-shrink-0" />
            <span className="text-xs md:text-sm font-semibold font-body">Certified Authentic</span>
          </div>
          <div className="flex items-center justify-center sm:justify-start space-x-2.5 text-gray-700">
            <Shield className="h-5 w-5 text-[#586721] flex-shrink-0" />
            <span className="text-xs md:text-sm font-semibold font-body">Lifetime Warranty</span>
          </div>
          <div className="flex items-center justify-center sm:justify-start space-x-2.5 text-gray-700">
            <Sparkles className="h-5 w-5 text-[#586721] flex-shrink-0" />
            <span className="text-xs md:text-sm font-semibold font-body">Premium Quality</span>
          </div>
        </div>

      </div>
    </section>
  );
};

export default Hero;
