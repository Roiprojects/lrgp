import { Card, CardContent } from "@/components/ui/card";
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

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url: string;
  parent_id: string | null;
}

const MobileCategoryGrid = () => {
  const [categories, setCategories] = useState<Category[]>(
    DEFAULT_JEWELRY_CATEGORIES as unknown as Category[]
  );
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await supabase
          .from('categories')
          .select('*')
          .eq('is_active', true)
          .order('sort_order');
        
        if (data && data.length > 0) {
          const premium = data.filter((c: any) => c.show_in_premium_collection);
          setCategories(premium.length > 0 ? premium : data);
        }
      } catch (err) {
        console.error("Error fetching mobile categories:", err);
      }
    };

    fetchCategories();
    return onDatabaseUpdated(['categories'], fetchCategories);
  }, []);

  const handleCategoryClick = (slug: string) => {
    navigate(`/shopping?category=${slug}`);
  };

  const getLocalImage = (category: Category) => {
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

  return (
    <div className="px-4 py-6">
      <h2 className="text-xl font-display font-bold text-primary mb-4">
        Shop by Category
      </h2>
      
      <div className="grid grid-cols-2 gap-3">
        {categories.slice(0, 6).map((category) => (
          <Card 
            key={category.id} 
            className="overflow-hidden border-0 shadow-md cursor-pointer transition-transform hover:scale-105"
            onClick={() => handleCategoryClick(category.slug)}
          >
            <CardContent className="p-0">
              <div className="relative aspect-square">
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
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <h3 className="text-white font-semibold text-sm leading-tight">
                    {category.name}
                  </h3>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      <div className="mt-4 text-center">
        <button 
          className="text-primary font-medium text-sm"
          onClick={() => navigate('/shopping')}
        >
          View All Categories →
        </button>
      </div>
    </div>
  );
};

export default MobileCategoryGrid;