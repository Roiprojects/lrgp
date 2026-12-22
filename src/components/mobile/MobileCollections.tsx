import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

// Import bright category images
import banglesImage from "@/assets/category-bangles-bright.jpg";
import bridalImage from "@/assets/category-bridal-bright.jpg";
import haaraImage from "@/assets/category-haara-bright.jpg";
import necklaceImage from "@/assets/category-necklace-bright.jpg";
import chokersImage from "@/assets/category-chokers-bright.jpg";
import studsImage from "@/assets/category-studs-bright.jpg";
import ringsImage from "@/assets/category-rings-bright.jpg";
import pendantsImage from "@/assets/category-pendants-bright.jpg";
import silverImage from "@/assets/category-silver-bright.jpg";
import categoryFallback from "@/assets/category-fallback.png";

import { DEFAULT_JEWELRY_CATEGORIES } from "@/data/jewelryData";

interface FeaturedCategory {
  id: string;
  name: string;
  slug: string;
  image_url: string;
  description: string;
}

const MobileCollections = () => {
  const [featuredCategories, setFeaturedCategories] = useState<FeaturedCategory[]>(
    DEFAULT_JEWELRY_CATEGORIES.slice(0, 4) as unknown as FeaturedCategory[]
  );
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeaturedCategories = async () => {
      try {
        const { data } = await supabase
          .from('categories')
          .select('*')
          .eq('is_active', true)
          .eq('is_featured', true)
          .is('parent_id', null)
          .order('sort_order')
          .limit(4);
        
        if (data && data.length > 0) {
          setFeaturedCategories(data);
        }
      } catch (err) {
        console.error("Error fetching mobile featured collections:", err);
      }
    };

    fetchFeaturedCategories();
    return onDatabaseUpdated(['categories'], fetchFeaturedCategories);
  }, []);

  const handleCategoryClick = (slug: string) => {
    navigate(`/shopping?category=${slug}`);
  };

  const getLocalImage = (category: FeaturedCategory) => {
    // Prioritize database image_url (admin-uploaded)
    if (category.image_url && category.image_url.trim() !== '') {
      return category.image_url;
    }
    const imageMap: { [key: string]: string } = {
      'bangles': banglesImage,
      'bridal-set': bridalImage,
      'haara': haaraImage,
      'necklace': necklaceImage,
      'chokers': chokersImage,
      'studs': studsImage,
      'rings': ringsImage,
      'pendants': pendantsImage,
      'silver': silverImage,
    };
    return imageMap[category.slug] || categoryFallback;
  };

  const getBadgeText = (index: number) => {
    const badges = ["Popular", "New", "Trending", "Premium"];
    return badges[index] || "Featured";
  };

  return (
    <div className="px-4 py-6 bg-muted/30">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-display font-bold text-primary">
          Featured Collections
        </h2>
        <button 
          className="text-primary font-medium text-sm"
          onClick={() => navigate('/shopping')}
        >
          View All
        </button>
      </div>
      
      <div className="space-y-3">
        {featuredCategories.map((category, index) => (
          <Card 
            key={category.id} 
            className="overflow-hidden border-0 shadow-sm cursor-pointer transition-transform hover:scale-105"
            onClick={() => handleCategoryClick(category.slug)}
          >
            <CardContent className="p-0">
              <div className="flex gap-3 p-3">
                <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                  <img
                    src={getLocalImage(category)}
                    alt={category.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = categoryFallback;
                    }}
                  />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-semibold text-base truncate">
                      {category.name}
                    </h3>
                    <Badge variant="secondary" className="ml-2 flex-shrink-0">
                      {getBadgeText(index)}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    {category.description || "Explore our collection"}
                  </p>
                  <button className="text-primary font-medium text-sm">
                    Explore Collection →
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default MobileCollections;