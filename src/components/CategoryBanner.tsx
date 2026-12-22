import { useState, useEffect, useRef, useCallback } from "react";
import shoppingImage from "@/assets/new-shopping-banner.jpg";
import banglesImage from "@/assets/category-bangles-bright.jpg";
import bridalImage from "@/assets/category-bridal-bright.jpg";
import haaraImage from "@/assets/category-haara-bright.jpg";
import necklaceImage from "@/assets/category-necklace-bright.jpg";
import chokersImage from "@/assets/category-chokers-bright.jpg";
import studsImage from "@/assets/category-studs-bright.jpg";
import ringsImage from "@/assets/category-rings-bright.jpg";
import pendantsImage from "@/assets/category-pendants-bright.jpg";
import silverImage from "@/assets/category-silver-bright.jpg";
import braceletsImage from "@/assets/category-bracelets-updated.jpg";
import chainImage from "@/assets/category-chain-updated.jpg";
import mangalsutraImage from "@/assets/category-mangalsutra-updated.jpg";

const categoryBannerMap: Record<string, { image: string; title: string; subtitle: string }> = {
  all: { image: shoppingImage, title: "Jewellery Collection", subtitle: "Discover our exquisite collection of handcrafted jewellery" },
  bangles: { image: banglesImage, title: "Bangles Collection", subtitle: "Elegant bangles crafted with precision and love" },
  "bridal-set": { image: bridalImage, title: "Bridal Sets", subtitle: "Make your special day shine with our bridal collection" },
  haara: { image: haaraImage, title: "Haara Collection", subtitle: "Traditional long necklaces for a regal look" },
  necklace: { image: necklaceImage, title: "Necklace Collection", subtitle: "Stunning necklaces for every occasion" },
  chokers: { image: chokersImage, title: "Chokers Collection", subtitle: "Trendy chokers that make a bold statement" },
  studs: { image: studsImage, title: "Studs Collection", subtitle: "Classic studs for everyday elegance" },
  rings: { image: ringsImage, title: "Rings Collection", subtitle: "Beautiful rings to treasure forever" },
  pendants: { image: pendantsImage, title: "Pendants Collection", subtitle: "Delicate pendants that speak volumes" },
  bracelets: { image: braceletsImage, title: "Bracelets Collection", subtitle: "Graceful bracelets for your wrist" },
  chain: { image: chainImage, title: "Chain Collection", subtitle: "Fine chains in stunning designs" },
  mangalsutra: { image: mangalsutraImage, title: "Mangalsutra Collection", subtitle: "Sacred mangalsutras with modern designs" },
  "925-silver": { image: silverImage, title: "925 Silver Collection", subtitle: "Premium 925 silver jewellery pieces" },
};

interface CategoryBannerProps {
  categorySlug: string;
}

const CategoryBanner = ({ categorySlug }: CategoryBannerProps) => {
  const currentBanner = categoryBannerMap[categorySlug] || categoryBannerMap.all;
  const prevSlugRef = useRef(categorySlug);
  const [layers, setLayers] = useState<{ key: string; banner: typeof currentBanner; visible: boolean }[]>([
    { key: categorySlug, banner: currentBanner, visible: true },
  ]);

  // Crossfade on category change
  const handleTransition = useCallback(() => {
    if (categorySlug === prevSlugRef.current) return;
    prevSlugRef.current = categorySlug;
    const banner = categoryBannerMap[categorySlug] || categoryBannerMap.all;

    setLayers((prev) => [
      // Keep only the last visible layer as background
      prev[prev.length - 1],
      { key: categorySlug + Date.now(), banner, visible: false },
    ]);

    // Fade in new layer on next frame
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setLayers((prev) =>
          prev.map((l, i) => (i === prev.length - 1 ? { ...l, visible: true } : l))
        );
      });
    });

    // Clean up old layers after transition
    setTimeout(() => {
      setLayers((prev) => (prev.length > 1 ? [prev[prev.length - 1]] : prev));
    }, 600);
  }, [categorySlug]);

  useEffect(() => {
    handleTransition();
  }, [handleTransition]);

  return (
    <section className="relative h-48 md:h-64 lg:h-72 overflow-hidden bg-primary/10">
      {/* Stacked crossfade layers */}
      {layers.map((layer) => (
        <div
          key={layer.key}
          className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
            layer.visible ? "opacity-100" : "opacity-0"
          }`}
        >
          <img
            src={layer.banner.image}
            alt={layer.banner.title}
            className="w-full h-full object-cover"
            decoding="async"
            // @ts-expect-error fetchpriority attribute
            fetchpriority="high"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/20" />
        </div>
      ))}

      {/* Text overlay — always shows current banner text instantly */}
      <div className="relative h-full flex items-center z-10">
        <div className="container mx-auto px-4">
          <h1
            key={categorySlug + "-title"}
            className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-white mb-2 md:mb-4 animate-fade-in"
          >
            {currentBanner.title}
          </h1>
          <p
            key={categorySlug + "-sub"}
            className="text-base md:text-xl text-white/90 max-w-xl animate-fade-in"
          >
            {currentBanner.subtitle}
          </p>
        </div>
      </div>
    </section>
  );
};

export default CategoryBanner;
