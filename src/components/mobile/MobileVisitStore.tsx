import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MapPin, Clock, Phone, Navigation } from "lucide-react";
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

const MobileVisitStore = () => {
  const [stores, setStores] = useState<any[]>(DEFAULT_STORE_LOCATIONS);

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const { data } = await supabase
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
    <section className="px-4 py-6 bg-gradient-to-b from-muted/20 to-background">
      <div className="text-center mb-6">
        <h2 className="text-xl font-display font-bold text-primary mb-2">
          Visit Our Showroom
        </h2>
        <p className="text-sm text-muted-foreground">
          Experience our collections in person
        </p>
      </div>

      <div className="space-y-4 mb-4">
        {stores.map((store) => (
          <Card key={store.id} className="overflow-hidden border border-border/80 shadow-sm">
            <div className="h-32 w-full overflow-hidden relative">
              <img src={getStoreImage(store)} alt={store.name} className="w-full h-full object-cover" />
              <div className="absolute top-2 right-2 bg-primary/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                {store.city}
              </div>
            </div>
            <div className="p-4 space-y-2">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold text-sm text-primary">{store.name}</h4>
                  <p className="text-xs text-muted-foreground">
                    {store.address}, {store.city} {store.pincode ? `- ${store.pincode}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <a href={`tel:${store.phone?.split('/')[0]?.trim()}`} className="text-xs text-primary">
                    {store.phone}
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="text-xs"
                  onClick={() => {
                    if (store.latitude && store.longitude) {
                      window.open(`https://www.google.com/maps/dir/?api=1&destination=${store.latitude},${store.longitude}`, '_blank');
                    } else {
                      const query = encodeURIComponent(`${store.address}, ${store.city}, ${store.state} ${store.pincode}`);
                      window.open(`https://www.google.com/maps/dir/?api=1&destination=${query}`, '_blank');
                    }
                  }}
                >
                  <Navigation className="h-3 w-3 mr-1" />
                  Directions
                </Button>
                <Button size="sm" className="text-xs" asChild>
                  <a href={`tel:${store.phone?.split('/')[0]?.trim()}`}>
                    <Phone className="h-3 w-3 mr-1" />
                    Call Now
                  </a>
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Button size="sm" variant="outline" className="w-full" asChild>
        <a href="/store-locator">View All Locations</a>
      </Button>
    </section>
  );
};

export default MobileVisitStore;
