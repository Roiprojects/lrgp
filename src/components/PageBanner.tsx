import { useState, useEffect } from "react";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";

interface PageBannerProps {
  pageLocation: string;
  fallbackImage: string;
  fallbackTitle: string;
  fallbackSubtitle: string;
  className?: string;
}

const PageBanner = ({ 
  pageLocation, 
  fallbackImage, 
  fallbackTitle, 
  fallbackSubtitle,
  className = "relative h-64 bg-gradient-hero overflow-hidden"
}: PageBannerProps) => {
  const [banner, setBanner] = useState<any>({
    image_url: fallbackImage,
    title: fallbackTitle,
    subtitle: fallbackSubtitle,
    alt_text: `${fallbackTitle} - ${fallbackSubtitle}`
  });

  useEffect(() => {
    // Keep fallback in sync if props change
    setBanner((prev: any) => prev?.id ? prev : {
      image_url: fallbackImage,
      title: fallbackTitle,
      subtitle: fallbackSubtitle,
      alt_text: `${fallbackTitle} - ${fallbackSubtitle}`
    });
    fetchBanner();
    return onDatabaseUpdated(['banners'], fetchBanner);
  }, [pageLocation, fallbackImage, fallbackTitle, fallbackSubtitle]);

  const fetchBanner = async () => {
    try {
      const { data, error } = await supabase
        .from('banners')
        .select('*')
        .eq('is_active', true)
        .eq('page_location', pageLocation)
        .order('sort_order', { ascending: true })
        .limit(1);

      if (!error && data && data.length > 0) {
        setBanner(data[0]);
      }
    } catch (error) {
      // Gracefully silent: fallback banner is already rendered
    }
  };

  const currentBanner = banner || {
    image_url: fallbackImage,
    title: fallbackTitle,
    subtitle: fallbackSubtitle,
    alt_text: `${fallbackTitle} - ${fallbackSubtitle}`
  };

  return (
    <section className={className}>
      <div className="absolute inset-0">
        <img 
          src={currentBanner.image_url} 
          alt={currentBanner.alt_text || currentBanner.title} 
          className="w-full h-full object-cover transition-opacity duration-300"
          decoding="async"
          // @ts-expect-error fetchpriority attribute
          fetchpriority="high"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30"></div>
      </div>
      <div className="relative h-full flex items-center">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
            {currentBanner.title}
          </h1>
          <p className="text-xl text-white/90">
            {currentBanner.subtitle}
          </p>
        </div>
      </div>
    </section>
  );
};

export default PageBanner;