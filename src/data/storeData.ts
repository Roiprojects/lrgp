import storeMalleshwaram from "@/assets/store-malleshwaram.jpg";
import storeRamnagar from "@/assets/store-ramnagar.jpg";
import storeHubli from "@/assets/store-hubli.jpg";
import dharwadStore from "@/assets/dharwad-store.png";
import storeDefaultImage from "@/assets/store-default-image.jpg";

export interface StoreLocationItem {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
  hours: {
    weekdays: string;
    weekends: string;
    sunday: string;
  };
  features: string[];
  image_url: string;
  gallery_images: string[];
  map_url: string;
  latitude: number;
  longitude: number;
  is_active: boolean;
  sort_order: number;
}

export const DEFAULT_STORE_LOCATIONS: StoreLocationItem[] = [
  {
    id: "store-malleshwaram",
    name: "Malleshwaram Branch",
    address: "#437, 8th Cross, Sampige Road, Malleshwaram",
    city: "Bangalore",
    state: "Karnataka",
    pincode: "560003",
    phone: "080 23360128 / 080 41552030",
    email: "malleshwaram@lakshmirgoldpalace.com",
    hours: {
      weekdays: "Mon - Sun: 10:00 AM - 8:30 PM",
      weekends: "10:00 AM - 9:00 PM",
      sunday: "11:00 AM - 7:00 PM"
    },
    features: [
      "Valet Parking",
      "VIP Bridal Lounge",
      "100% BIS Hallmarked Jewellery",
      "Custom Design Studio"
    ],
    image_url: storeMalleshwaram,
    gallery_images: [storeMalleshwaram, storeDefaultImage],
    map_url: "https://maps.google.com/?q=Malleshwaram+Bangalore",
    latitude: 13.0031,
    longitude: 77.5683,
    is_active: true,
    sort_order: 1
  },
  {
    id: "store-hubli",
    name: "Hubli Branch",
    address: "Station Road",
    city: "Hubli",
    state: "Karnataka",
    pincode: "580020",
    phone: "0836-4254131",
    email: "hubli@lakshmirgoldpalace.com",
    hours: {
      weekdays: "Mon - Sun: 10:00 AM - 8:30 PM",
      weekends: "10:00 AM - 9:00 PM",
      sunday: "11:00 AM - 7:00 PM"
    },
    features: [
      "Luxury Silver Counter",
      "Gold Scheme Exchange",
      "Air-Conditioned Lounge"
    ],
    image_url: storeHubli,
    gallery_images: [storeHubli, storeDefaultImage],
    map_url: "https://maps.google.com/?q=Station+Road+Hubli",
    latitude: 15.3647,
    longitude: 75.1240,
    is_active: true,
    sort_order: 2
  },
  {
    id: "store-dharwad",
    name: "Dharwad Branch",
    address: "Subhash Road, Vivekananda Circle, Near Old Bus Stand",
    city: "Dharwad",
    state: "Karnataka",
    pincode: "580001",
    phone: "0836-2442131",
    email: "dharwad@lakshmirgoldpalace.com",
    hours: {
      weekdays: "Mon - Sun: 10:00 AM - 8:30 PM",
      weekends: "10:00 AM - 9:00 PM",
      sunday: "11:00 AM - 7:00 PM"
    },
    features: [
      "Bridal Choker Gallery",
      "Gold & Silver Exchange",
      "Scheme Payment Desk"
    ],
    image_url: dharwadStore,
    gallery_images: [dharwadStore, storeDefaultImage],
    map_url: "https://maps.google.com/?q=Subhash+Road+Dharwad",
    latitude: 15.4589,
    longitude: 75.0078,
    is_active: true,
    sort_order: 3
  },
  {
    id: "store-ramnagara",
    name: "Ramnagara Branch",
    address: "MG Road, Ramnagar",
    city: "Ramnagar",
    state: "Karnataka",
    pincode: "562159",
    phone: "080 69956050",
    email: "ramnagar@lakshmirgoldpalace.com",
    hours: {
      weekdays: "Mon - Sun: 10:00 AM - 8:30 PM",
      weekends: "10:00 AM - 9:00 PM",
      sunday: "11:00 AM - 7:00 PM"
    },
    features: [
      "Main Founder Showroom",
      "Gold Scheme Counter",
      "Heritage Jewellery"
    ],
    image_url: storeRamnagar,
    gallery_images: [storeRamnagar, storeDefaultImage],
    map_url: "https://maps.google.com/?q=MG+Road+Ramnagar",
    latitude: 12.7209,
    longitude: 77.2797,
    is_active: true,
    sort_order: 4
  }
];

export const getStoreImage = (store: { name?: string; city?: string; image_url?: string | null }) => {
  const img = store.image_url;
  const isDead = !img || img.includes("hjrzowmafdovwraujurj.supabase.co") || img.includes("/__l5e/") || img === storeDefaultImage;
  
  if (!isDead && img) return img;

  const nameLower = (store.name || "").toLowerCase();
  const cityLower = (store.city || "").toLowerCase();

  if (nameLower.includes("malleshwaram") || cityLower.includes("bangalore")) return storeMalleshwaram;
  if (nameLower.includes("hubli") || cityLower.includes("hubli")) return storeHubli;
  if (nameLower.includes("dharwad") || cityLower.includes("dharwad")) return dharwadStore;
  if (nameLower.includes("ramnagara") || nameLower.includes("ramnagar") || cityLower.includes("ramnagar")) return storeRamnagar;

  return storeMalleshwaram || storeDefaultImage;
};
