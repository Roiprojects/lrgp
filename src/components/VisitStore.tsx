import { MapPin, Clock, Phone, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import indianShowroom from "@/assets/indian-showroom-interior.jpg";
import { useState, useEffect } from "react";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";

interface StoreLocation {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  map_url: string | null;
  latitude: number | null;
  longitude: number | null;
}

import { DEFAULT_STORE_LOCATIONS, getStoreImage } from "@/data/storeData";

const VisitStore = () => {
  const [stores, setStores] = useState<any[]>(DEFAULT_STORE_LOCATIONS);

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const { data, error } = await supabase
          .from('store_locations')
          .select('id, name, address, city, state, pincode, phone, map_url, latitude, longitude, image_url')
          .eq('is_active', true)
          .order('sort_order', { ascending: true });
        if (data && data.length > 0) {
          setStores(data);
        } else {
          setStores(DEFAULT_STORE_LOCATIONS);
        }
      } catch (err) {
        setStores(DEFAULT_STORE_LOCATIONS);
      }
    };
    fetchStores();
    return onDatabaseUpdated(['store_locations'], fetchStores);
  }, []);

  return (
    <section className="py-16 bg-gradient-to-br from-background to-muted/30 relative overflow-hidden">
      <div className="absolute top-10 left-10 w-32 h-32 bg-gradient-gold rounded-full opacity-10 animate-float"></div>
      <div className="absolute bottom-10 right-10 w-24 h-24 bg-gradient-luxury rounded-full opacity-15 animate-float" style={{animationDelay: '3s'}}></div>
      
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-primary mb-3">
            Visit Lakshmi R Gold Palace 
          </h2>
          <p className="text-lg text-muted-foreground font-body leading-relaxed max-w-2xl mx-auto">
            Experience magnificent jewellery in a Lakshmi R Gold Palace  store near you.
          </p>
        </div>

        {/* Branch Cards */}
        <div className="grid sm:grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {stores.map((store) => (
            <div key={store.id} className="bg-background border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-luxury transition-all duration-300 flex flex-col">
              <div className="h-44 w-full overflow-hidden relative">
                <img 
                  src={getStoreImage(store)} 
                  alt={store.name} 
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" 
                />
                <div className="absolute top-2 right-2 bg-primary/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  {store.city}
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-accent/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <MapPin className="h-4 w-4 text-accent" />
                    </div>
                    <h3 className="font-display font-bold text-primary text-sm">{store.name}</h3>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                    {store.address}, {store.city} {store.pincode ? `- ${store.pincode}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-border/50">
                  <Phone className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                  <a href={`tel:${store.phone?.split('/')[0]?.trim()}`} className="text-xs text-primary font-medium hover:underline">
                    {store.phone}
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Features */}
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center">
                  <MapPin className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Multiple Locations</h3>
                  <p className="text-sm text-muted-foreground">{stores.length} stores across Karnataka</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center">
                  <Clock className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Extended Hours</h3>
                  <p className="text-sm text-muted-foreground">Open daily 10 AM - 9 PM</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button variant="luxury" size="lg" className="font-body" asChild>
                <Link to="/store-locator">Find Store Near You</Link>
              </Button>
            </div>
          </div>

          {/* Image */}
          <div className="relative">
            <div className="relative rounded-3xl overflow-hidden shadow-luxury">
              <div className="aspect-[4/3]">
                <img 
                  src={indianShowroom} 
                  alt="Luxurious Lakshmi R Gold Palace  Showroom" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                  <div className="text-center text-white">
                    <h3 className="text-2xl font-display font-bold mb-4">Visit Our Showroom</h3>
                    <p className="font-body">Experience luxury jewelry shopping like never before</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-gradient-luxury rounded-full opacity-70 animate-float"></div>
            <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-gradient-gold rounded-full opacity-60 animate-float" style={{animationDelay: '1.5s'}}></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default VisitStore;
