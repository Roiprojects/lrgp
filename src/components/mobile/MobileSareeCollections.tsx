import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import sareeBanarasi from "@/assets/saree-banarasi.jpg";
import sareeKanchi from "@/assets/saree-kanchi.jpg";
import sareePureSilk from "@/assets/saree-pure-silk.jpg";
import sareeDesigner from "@/assets/saree-designer.jpg";

import { DEFAULT_SAREE_PRODUCTS } from "@/data/sareeData";

const fallbackImages = [sareeBanarasi, sareePureSilk, sareeKanchi, sareeDesigner];

interface SareeProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  fabric: string;
  color: string;
  main_image: string;
  short_description: string;
  is_featured: boolean;
}

const MobileSareeCollections = () => {
  const [featuredSarees, setFeaturedSarees] = useState<SareeProduct[]>(() =>
    (DEFAULT_SAREE_PRODUCTS as unknown as SareeProduct[])
      .filter((p) => p.is_featured)
      .slice(0, 4)
  );
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeaturedSarees = async () => {
      try {
        const { data } = await supabase
          .from('saree_products')
          .select('*')
          .eq('is_active', true)
          .eq('is_featured', true)
          .order('sort_order')
          .limit(4);
        
        if (data && data.length > 0) {
          setFeaturedSarees(data);
        }
      } catch (err) {
        console.error("Error fetching mobile featured sarees:", err);
      }
    };

    fetchFeaturedSarees();
    return onDatabaseUpdated(['saree_products'], fetchFeaturedSarees);
  }, []);

  const handleSareeClick = (sareeSlug: string) => {
    navigate(`/sarees/${sareeSlug}`);
  };

  const getBadgeText = (index: number) => {
    const badges = ["Trending", "New Arrival", "Popular", "Premium"];
    return badges[index] || "Featured";
  };

  return (
    <div className="px-4 py-6 bg-primary/5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-display font-bold text-primary">
          Featured Sarees
        </h2>
        <button 
          className="text-primary font-medium text-sm"
          onClick={() => navigate('/sarees')}
        >
          View All
        </button>
      </div>
      
      <div className="space-y-3">
        {featuredSarees.map((saree, index) => (
          <Card 
            key={saree.id} 
            className="overflow-hidden border-0 shadow-sm cursor-pointer transition-transform hover:scale-105"
            onClick={() => handleSareeClick(saree.slug)}
          >
            <CardContent className="p-0">
              <div className="flex gap-3 p-3">
                <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                  <img
                    src={saree.main_image || fallbackImages[index % fallbackImages.length]}
                    alt={saree.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = fallbackImages[index % fallbackImages.length];
                    }}
                  />
                </div>

                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-semibold text-base truncate">
                      {saree.name}
                    </h3>
                    <Badge variant="secondary" className="ml-2 flex-shrink-0">
                      {getBadgeText(index)}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 mb-1 text-xs text-muted-foreground">
                    <span>{saree.fabric}</span>
                    <span>•</span>
                    <span>{saree.color}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2 line-clamp-1">
                    {saree.short_description || "Beautiful traditional saree"}
                  </p>
                  <button className="text-primary font-medium text-sm">
                    View Details →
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

export default MobileSareeCollections;