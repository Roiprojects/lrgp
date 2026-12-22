import { useEffect, useState } from "react";
import { Sparkles, Award, Heart, Shield, Star } from "lucide-react";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";
import premiumCollection1 from "@/assets/premium-collection-1.jpg";
import haaraImage from "@/assets/category-haara-updated.jpg";
import necklaceImage from "@/assets/category-necklace-updated.jpg";
import chokersImage from "@/assets/category-chokers-updated.jpg";
import bridalSetImage from "@/assets/category-bridal-set-updated.jpg";
import studsImage from "@/assets/category-studs-updated.jpg";
import banglesImage from "@/assets/category-bangles-updated.jpg";

interface Category {
  id: string;
  name: string;
  image_url: string;
  is_active: boolean;
  show_in_premium_collection: boolean;
}

const BrandMessage = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
    return onDatabaseUpdated(['categories'], fetchCategories);
  }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name, image_url, is_active, show_in_premium_collection')
        .eq('is_active', true)
        .eq('show_in_premium_collection', true)
        .is('parent_id', null)
        .not('image_url', 'is', null)
        .order('sort_order')
        .limit(6);

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const features = [{
    icon: Award,
    title: "Legacy of Excellence",
    description: "Three generations of trusted craftsmanship"
  }, {
    icon: Heart,
    title: "Emotional Connection",
    description: "Creating memories that last forever"
  }, {
    icon: Shield,
    title: "Guaranteed Purity",
    description: "100% hallmarked and certified jewelry"
  }, {
    icon: Star,
    title: "Unmatched Quality",
    description: "Premium materials and superior finishing"
  }];

  // Fallback collections if no categories are loaded
  const fallbackCollections = [{
    id: 1,
    image: premiumCollection1,
    title: "Premium Collection"
  }];

  const getImageForCollection = (collection: any) => {
    // Use local images for updated categories
    const imageMap: { [key: string]: string } = {
      'haara': haaraImage,
      'necklace': necklaceImage,
      'chokers': chokersImage,
      'bridal-set': bridalSetImage,
      'studs': studsImage,
      'bangles': banglesImage
    };
    
    if (collection.image_url && collection.image_url.includes('/src/assets/')) {
      // Find slug from collection name to get the right image
      const slug = collection.name?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      return imageMap[slug] || collection.image_url;
    }
    
    return collection.image_url || collection.image || premiumCollection1;
  };

  return (
    <section className="py-20 bg-gradient-to-br from-background via-secondary/5 to-primary/5 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 animate-pulse"></div>
      </div>

      <div className="container mx-auto px-4 relative">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <Sparkles className="w-8 h-8 text-primary mr-3" />
            <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-primary-glow to-accent bg-clip-text text-transparent">
              Our Brand Promise
            </h2>
            <Sparkles className="w-8 h-8 text-primary ml-3" />
          </div>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Discover the essence of luxury and craftsmanship that defines our heritage
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="group bg-card/50 backdrop-blur-sm rounded-2xl p-8 border border-border/20 hover:border-primary/20 transition-all duration-300 hover:transform hover:scale-105 hover:shadow-lg hover:shadow-primary/10"
              >
                <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-full w-16 h-16 flex items-center justify-center mb-6 group-hover:from-primary/20 group-hover:to-accent/20 transition-all duration-300">
                  <Icon className="w-8 h-8 text-primary group-hover:scale-110 transition-transform duration-300" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-foreground group-hover:text-primary transition-colors">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Premium Collections */}
        <div className="bg-gradient-to-r from-card/30 to-card/50 backdrop-blur-sm rounded-3xl p-8 md:p-12 border border-border/20">
          <div className="text-center mb-12">
            <h3 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Premium Collections
            </h3>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Explore our curated selection of exquisite jewelry pieces
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {loading ? (
              // Loading skeleton
              [...Array(5)].map((_, index) => (
                <div
                  key={index}
                  className="group relative overflow-hidden rounded-xl bg-card border border-border/20 animate-pulse"
                >
                  <div className="aspect-square bg-muted/30"></div>
                </div>
              ))
            ) : (
              (categories.length > 0 ? categories : fallbackCollections).map((collection) => (
                <div
                  key={collection.id}
                  className="group relative overflow-hidden rounded-xl bg-card border border-border/20 hover:border-primary/30 transition-all duration-300 hover:transform hover:scale-105"
                >
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={getImageForCollection(collection)}
                      alt={collection.name || collection.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                    <h4 className="font-semibold text-sm text-center">
                      {collection.name || collection.title}
                    </h4>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
export default BrandMessage;