import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageBanner from "@/components/PageBanner";
import MobileLayout from "@/components/mobile/MobileLayout";
import { useIsPhone } from "@/hooks/use-mobile";
import { MapPin, Phone, Clock, Navigation, Mail, Store, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";
import storeImage from "@/assets/new-store-banner.jpg";
import { DEFAULT_STORE_LOCATIONS, getStoreImage, StoreLocationItem as StoreLocation } from "@/data/storeData";

const StoreLocator = () => {
  const [stores, setStores] = useState<StoreLocation[]>(DEFAULT_STORE_LOCATIONS);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStores();
    return onDatabaseUpdated(['store_locations'], fetchStores);
  }, []);

  const fetchStores = async () => {
    try {
      const { data, error } = await supabase
        .from('store_locations')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (error || !data || data.length === 0) {
        setStores(DEFAULT_STORE_LOCATIONS);
      } else {
        setStores(data);
      }
    } catch (error) {
      console.error('Error fetching stores:', error);
      setStores(DEFAULT_STORE_LOCATIONS);
    } finally {
      setLoading(false);
    }
  };

  const getDirections = (store: StoreLocation) => {
    if (store.latitude && store.longitude) {
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${store.latitude},${store.longitude}`, '_blank');
    } else {
      const query = encodeURIComponent(`${store.address}, ${store.city}, ${store.state} ${store.pincode}`);
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${query}`, '_blank');
    }
  };

  const callStore = (phone: string) => {
    window.open(`tel:${phone}`, '_self');
  };

  const isPhone = useIsPhone();

  if (isPhone) {
    return (
      <MobileLayout>
        <div className="space-y-0">
          <div className="px-4 py-6">
            <div className="text-center mb-6">
              <h1 className="font-display text-2xl font-bold text-primary mb-2">
                Store Locations
              </h1>
              <p className="text-sm text-muted-foreground">
                Find your nearest store location
              </p>
            </div>

            {loading ? (
              <div className="text-center py-8">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading stores...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {stores.map((store) => (
                  <div key={store.id} className="bg-background border border-border rounded-lg overflow-hidden shadow-sm">
                    <div className="h-40 w-full overflow-hidden">
                      <img 
                        src={getStoreImage(store)} 
                        alt={store.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.src = "/lovable-uploads/store/store-malleshwaram.jpg";
                        }}
                      />
                    </div>
                    
                    <div className="p-4">
                      <div className="mb-3">
                        <h3 className="font-display text-lg font-bold text-primary mb-1">
                          {store.name}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          {store.address}, {store.city}
                        </p>
                      </div>

                      <div className="space-y-2 mb-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-primary" />
                          <a href={`tel:${store.phone}`} className="text-primary">
                            {store.phone}
                          </a>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-primary" />
                          <span className="text-muted-foreground">
                            {store.hours?.weekdays || 'Mon - Sun: 10:00 AM - 8:30 PM'}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button 
                          size="sm"
                          onClick={() => getDirections(store)}
                          className="flex-1 text-xs"
                        >
                          <Navigation className="h-3 w-3 mr-1" />
                          Directions
                        </Button>
                        <Button 
                          variant="outline"
                          size="sm"
                          onClick={() => callStore(store.phone)}
                          className="text-xs px-3"
                        >
                          <Phone className="h-3 w-3 mr-1" />
                          Call
                        </Button>
                      </div>

                      {store.features && store.features.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-border">
                          <div className="flex flex-wrap gap-1">
                            {store.features.slice(0, 3).map((feature, index) => (
                              <span 
                                key={index}
                                className="bg-primary/10 text-primary px-2 py-1 rounded text-xs"
                              >
                                {feature}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 text-center">
              <Button 
                variant="outline"
                onClick={() => window.open('https://maps.google.com/maps?q=Lakshmi+R+Golds+Palace', '_blank')}
                className="w-full"
              >
                <MapPin className="h-4 w-4 mr-2" />
                View All on Google Maps
              </Button>
            </div>
          </div>
        </div>
      </MobileLayout>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="w-full">
        <PageBanner
          pageLocation="store-locator"
          fallbackImage={storeImage}
          fallbackTitle="Visit Our Stores"
          fallbackSubtitle="Find your nearest Lakshmi R Gold Palace  location and experience our exceptional service"
        />

        <section className="py-16 md:py-20">
          <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
              <div className="mb-6">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => navigate(-1)}
                  className="flex items-center gap-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
              </div>
              <div className="text-center mb-12">
                <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-4">
                  Our Locations
                </h2>
                <p className="text-lg text-foreground/70 max-w-2xl mx-auto">
                  Visit any of our conveniently located stores for an exceptional jewelry shopping experience
                </p>
              </div>

              {loading ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-foreground/70">Loading store locations...</p>
                </div>
              ) : (
                <div className="grid gap-8">
                  {stores.map((store) => (
                    <div key={store.id} className="bg-background border border-border rounded-lg overflow-hidden shadow-luxury hover:shadow-elegant transition-all duration-300">
                      <div className="grid md:grid-cols-3 gap-0">
                        {/* Store Image */}
                        <div className="relative h-64 md:h-full">
                          <img 
                            src={getStoreImage(store)} 
                            alt={store.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                            decoding="async"
                            onError={(e) => {
                              e.currentTarget.src = "/lovable-uploads/store/store-malleshwaram.jpg";
                            }}
                          />
                        </div>

                        {/* Store Information */}
                        <div className="p-6 md:p-8">
                          <div className="flex items-start gap-3 mb-4">
                            <MapPin className="h-6 w-6 text-primary mt-1 flex-shrink-0" />
                            <div>
                              <h3 className="font-display text-xl md:text-2xl font-bold text-primary mb-2">
                                {store.name}
                              </h3>
                              <p className="text-foreground/70 leading-relaxed">
                                {store.address}, {store.city}, {store.state} {store.pincode}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-3 mb-6">
                            <div className="flex items-center gap-3">
                              <Phone className="h-5 w-5 text-primary" />
                              <a 
                                href={`tel:${store.phone}`}
                                className="text-foreground hover:text-primary transition-colors"
                              >
                                {store.phone}
                              </a>
                            </div>
                            <div className="flex items-center gap-3">
                              <Mail className="h-5 w-5 text-primary" />
                              <a 
                                href={`mailto:${store.email}`}
                                className="text-foreground hover:text-primary transition-colors"
                              >
                                {store.email}
                              </a>
                            </div>
                          </div>

                          {store.features && store.features.length > 0 && (
                            <div className="mb-6">
                              <h4 className="font-semibold text-primary mb-3">Available Services:</h4>
                              <div className="flex flex-wrap gap-2">
                                {store.features.map((feature, index) => (
                                  <span 
                                    key={index}
                                    className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium"
                                  >
                                    {feature}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="flex flex-col sm:flex-row gap-3">
                            <Button 
                              variant="outline"
                              onClick={() => callStore(store.phone)}
                              className="flex items-center gap-2"
                            >
                              <Phone className="h-4 w-4" />
                              Call Store
                            </Button>
                          </div>
                        </div>

                        {/* Store Timings */}
                        <div className="bg-muted/30 p-6 md:p-8">
                          <div className="flex items-center gap-2 mb-4">
                            <Clock className="h-5 w-5 text-primary" />
                            <h4 className="font-semibold text-primary">Store Hours</h4>
                          </div>
                          
                          <div className="space-y-3">
                            <div className="flex justify-between items-center">
                              <span className="text-foreground/70">Monday - Friday</span>
                              <span className="font-medium">{store.hours?.weekdays || 'Mon - Sun: 10:00 AM - 8:30 PM'}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-foreground/70">Saturday</span>
                              <span className="font-medium">{store.hours?.weekends || '10:00 AM - 9:00 PM'}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-foreground/70">Sunday</span>
                              <span className="font-medium">{store.hours?.sunday || '11:00 AM - 7:00 PM'}</span>
                            </div>
                          </div>

                          <div className="mt-6 p-4 bg-primary/5 rounded-lg">
                            <p className="text-sm text-foreground/70">
                              <strong>Note:</strong> Store hours may vary during festivals and special occasions. 
                              Please call ahead to confirm.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Contact Information */}
        <section className="py-16 md:py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-6">
                Need Help Finding Us?
              </h2>
              <p className="text-lg text-foreground/70 mb-8">
                Our customer service team is here to help you locate the nearest store and answer any questions.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="inline-flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Call Customer Service
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <a href="/contact">Contact Us</a>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default StoreLocator;