import { useState, useEffect } from "react";
import { Menu, X, Phone, Mail, Facebook, Instagram, MessageCircle, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { Link, useNavigate } from "react-router-dom";
import { GlobalSearch } from "./GlobalSearch";
import {
  fashionCmsService,
  subcategoryBelongsToCategory,
  onFashionCmsUpdated,
} from "@/services/fashionCmsService";
import banglesImage from "@/assets/category-bangles-bright.jpg";
import headerPortrait1 from "@/assets/header-portrait-1.png";
import headerPortrait2 from "@/assets/header-portrait-2.png";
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
import categoryFallback from "@/assets/category-fallback.png";

const headerCategoryImageMap: Record<string, string> = {
  bangles: banglesImage,
  "bridal-set": bridalImage,
  haara: haaraImage,
  necklace: necklaceImage,
  chokers: chokersImage,
  studs: studsImage,
  rings: ringsImage,
  pendants: pendantsImage,
  bracelets: braceletsImage,
  chain: chainImage,
  mangalsutra: mangalsutraImage,
  "925-silver": silverImage,
};
interface Category {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
}

const DEFAULT_JEWELRY_CATEGORIES: Category[] = [
  { id: "cat-haara", name: "HAARA", slug: "haara", parent_id: null },
  { id: "cat-necklace", name: "NECKLACE", slug: "necklace", parent_id: null },
  { id: "cat-chokers", name: "CHOKERS", slug: "chokers", parent_id: null },
  { id: "cat-bridal-set", name: "BRIDAL SET", slug: "bridal-set", parent_id: null },
  { id: "cat-studs", name: "STUDS", slug: "studs", parent_id: null },
  { id: "cat-chain", name: "CHAIN", slug: "chain", parent_id: null },
  { id: "cat-bangles", name: "BANGLES", slug: "bangles", parent_id: null },
  { id: "cat-pendants", name: "PENDANTS", slug: "pendants", parent_id: null },
  { id: "cat-bracelets", name: "BRACELETS", slug: "bracelets", parent_id: null },
  { id: "cat-rings", name: "RINGS", slug: "rings", parent_id: null },
  { id: "cat-mangalsutra", name: "MANGALSUTRA", slug: "mangalsutra", parent_id: null },
  { id: "cat-925-silver", name: "925 SILVER", slug: "925-silver", parent_id: null }
];
const Header = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { settings } = useSiteSettings();
  const [goldPrices, setGoldPrices] = useState({
    gold24k: "Loading...",
    gold22k: "Loading...",
    gold18k: "Loading...",
    silver: "Loading..."
  });
  const [categories, setCategories] = useState<Category[]>([]);
  useEffect(() => {
    const fetchGoldPrices = async () => {
      try {
        console.log("Fetching gold and silver prices from database...");

        // Fetch prices from Supabase
        const {
          data,
          error
        } = await supabase.from('price_settings').select('*').order('metal_type', {
          ascending: true
        });
        if (error) throw error;
        if (data && data.length > 0) {
          const prices = data.reduce((acc: any, item: any) => {
            if (item.metal_type === 'gold') {
              if (item.gold_type === '24k') {
                acc.gold24k = `₹${Math.round(item.price_per_gram).toLocaleString()}`;
              } else if (item.gold_type === '22k') {
                acc.gold22k = `₹${Math.round(item.price_per_gram).toLocaleString()}`;
              } else if (item.gold_type === '18k') {
                acc.gold18k = `₹${Math.round(item.price_per_gram).toLocaleString()}`;
              }
            } else if (item.metal_type === 'silver') {
              acc.silver = `₹${Math.round(item.price_per_gram)}`;
            }
            return acc;
          }, {});
          setGoldPrices({
            gold24k: prices.gold24k || "₹6,850",
            gold22k: prices.gold22k || "₹6,274",
            gold18k: prices.gold18k || "₹5,138",
            silver: prices.silver || "₹84"
          });
        } else {
          throw new Error("No price data found");
        }
      } catch (error) {
        console.error('Error fetching prices from database, using fallback:', error);

        // Fallback to default prices
        setGoldPrices({
          gold24k: "₹6,850",
          gold22k: "₹6,274",
          gold18k: "₹5,138",
          silver: "₹84"
        });
      }
    };
    const fetchCategories = async () => {
      try {
        const {
          data,
          error
        } = await supabase.from('categories').select('id, name, slug, parent_id').eq('is_active', true).order('sort_order', {
          ascending: true
        });
        if (!error && data && data.length > 0) {
          setCategories(data);
        } else {
          setCategories(DEFAULT_JEWELRY_CATEGORIES);
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
        setCategories(DEFAULT_JEWELRY_CATEGORIES);
      }
    };
    fetchGoldPrices();
    fetchCategories();
    const unsubDb = onDatabaseUpdated(['price_settings', 'categories'], () => {
      fetchGoldPrices();
      fetchCategories();
    });
    // Refresh prices every 15 minutes for more frequent updates
    const interval = setInterval(fetchGoldPrices, 15 * 60 * 1000);
    return () => {
      clearInterval(interval);
      unsubDb();
    };
  }, []);
  const navigationItems = [{
    name: "Home",
    to: "/"
  }, {
    name: "Legacy",
    to: "#legacy",
    hasDropdown: true
  }, {
    name: "Store Locator",
    to: "/store-locator"
  }, {
    name: "Shopping",
    to: "/shopping"
  }, {
    name: "Fashion & Family",
    to: "/fashion",
    hasMegaMenu: true
  }, {
    name: "Sarees",
    to: "/sarees"
  }, {
    name: "Silver",
    to: "/silver"
  }, {
    name: "Saving Schemes",
    to: "/custom-jewellery"
  }, {
    name: "Contact",
    to: "/contact"
  }];

  const [activeFashionTab, setActiveFashionTab] = useState<'men' | 'women' | 'kids' | 'baby' | 'sarees' | 'accessories'>('men');

  const fashionDepartments = [
    {
      id: "men",
      name: "MEN",
      path: "/fashion/men",
      tagline: "Modern & traditional essentials for every occasion.",
      groups: [
        {
          title: "CLOTHING",
          items: [
            { label: "T-Shirts", sub: "T-Shirts" },
            { label: "Shirts", sub: "Shirts" },
            { label: "Shorts", sub: "Shorts" },
            { label: "Jeans", sub: "Jeans" },
            { label: "Pants", sub: "Pants" }
          ]
        },
        {
          title: "TRADITIONAL",
          items: [
            { label: "Kurta", sub: "Kurta" },
            { label: "Formal Pants", sub: "Formal Pants" }
          ]
        },
        {
          title: "ESSENTIALS",
          items: [
            { label: "Innerwear", sub: "Innerwear" },
            { label: "Socks", sub: "Socks" },
            { label: "Handkerchiefs", sub: "Handkerchiefs" }
          ]
        }
      ],
      editorialImage: "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=400"
    },
    {
      id: "women",
      name: "WOMEN",
      path: "/fashion/women",
      tagline: "Elegant everyday attire, silk sarees & occasion wear.",
      groups: [
        {
          title: "WESTERN & CASUAL",
          items: [
            { label: "Tops", sub: "Tops" },
            { label: "T-Shirts", sub: "T-Shirts" },
            { label: "Jeans", sub: "Jeans" },
            { label: "Shorts", sub: "Shorts" },
            { label: "Skorts", sub: "Skorts" },
            { label: "Long Dresses", sub: "Long Dresses" }
          ]
        },
        {
          title: "ETHNIC & SAREES",
          items: [
            { label: "Sarees", sub: "Sarees" },
            { label: "Silk Sarees", sub: "Silk Sarees" },
            { label: "Fancy Sarees", sub: "Fancy Sarees" },
            { label: "Kurtas", sub: "Kurtas" },
            { label: "Pants", sub: "Pants" }
          ]
        },
        {
          title: "INTIMATES & SLEEP",
          items: [
            { label: "Shapewear", sub: "Shapewear" },
            { label: "Night Suits", sub: "Night Suits" }
          ]
        }
      ],
      editorialImage: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=400"
    },
    {
      id: "kids",
      name: "KIDS",
      path: "/fashion/kids",
      tagline: "Comfort & playful style for growing kids.",
      groups: [
        {
          title: "COLLECTIONS",
          items: [
            { label: "Boys", sub: "Boys" },
            { label: "Girls", sub: "Girls" },
            { label: "Kids Clothing", sub: "Kids Clothing" },
            { label: "Girl Baby Collection", sub: "Girl Baby Collection" },
            { label: "Kids Accessories", sub: "Kids Accessories" }
          ]
        }
      ],
      editorialImage: "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&q=80&w=400"
    },
    {
      id: "baby",
      name: "BABY",
      path: "/fashion/baby",
      tagline: "Soft 100% organic cotton essentials & gift sets.",
      groups: [
        {
          title: "AGE GROUPS",
          items: [
            { label: "0–1 Month", age: "0-1M" },
            { label: "1–3 Months", age: "1-3M" },
            { label: "3–6 Months", age: "3-6M" },
            { label: "6–9 Months", age: "6-9M" },
            { label: "9–12 Months", age: "9-12M" },
            { label: "1+ Year", age: "1+ Year" }
          ]
        },
        {
          title: "APPAREL & GIFTS",
          items: [
            { label: "Baby Clothing", sub: "Baby Clothing" },
            { label: "Girl Baby Collection", sub: "Girl Baby Collection" },
            { label: "Baby Gift Box", sub: "Baby Gift Box" },
            { label: "Blankets", sub: "Blankets" }
          ]
        }
      ],
      editorialImage: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&q=80&w=400"
    },
    {
      id: "sarees",
      name: "SAREES",
      path: "/fashion/sarees",
      tagline: "Handcrafted silk weaves & festive occasion sarees.",
      groups: [
        {
          title: "WEAVES & STYLES",
          items: [
            { label: "Silk Sarees", sub: "Silk Sarees" },
            { label: "Fancy Sarees", sub: "Fancy Sarees" },
            { label: "Cotton Sarees", sub: "Cotton Sarees" },
            { label: "Traditional Sarees", sub: "Traditional Sarees" },
            { label: "Party Wear Sarees", sub: "Party Wear Sarees" }
          ]
        }
      ],
      editorialImage: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=400"
    },
    {
      id: "accessories",
      name: "ACCESSORIES",
      path: "/fashion/accessories",
      tagline: "Everyday essentials, combed cotton socks & handkerchiefs.",
      groups: [
        {
          title: "ESSENTIALS",
          items: [
            { label: "Caps", sub: "Caps" },
            { label: "Socks", sub: "Socks" },
            { label: "Masks", sub: "Masks" },
            { label: "Handkerchiefs", sub: "Handkerchiefs" }
          ]
        }
      ],
      editorialImage: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=400"
    }
  ];

  const [dynamicDepartments, setDynamicDepartments] = useState<any[]>([]);
  const [dynamicLoaded, setDynamicLoaded] = useState(false);

  useEffect(() => {
    const loadDynamicFashionMenu = async () => {
      try {
        const [cats, subs] = await Promise.all([
          fashionCmsService.getCategories(),
          fashionCmsService.getSubcategories()
        ]);

        const activeCats = (cats || [])
          .filter((c) => c.is_active !== false)
          .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
        const activeSubs = (subs || []).filter((s) => s.is_active !== false);

        const built = activeCats.map(c => {
          const catSubs = activeSubs
            .filter(s => subcategoryBelongsToCategory(s, c))
            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
          const groupMap: Record<string, any[]> = {};
          catSubs.forEach(s => {
            const gTitle = s.group_title || "CLOTHING";
            if (!groupMap[gTitle]) groupMap[gTitle] = [];
            groupMap[gTitle].push({
              label: s.name,
              sub: s.name,
              slug: s.slug,
              image_url: s.image_url,
              is_featured: s.is_featured,
            });
          });

          const groups = Object.keys(groupMap).map(gTitle => ({
            title: gTitle,
            items: groupMap[gTitle]
          }));

          const finalGroups = groups.length > 0 ? groups : (
            c.slug === 'baby' ? [{
              title: "AGE GROUPS",
              items: [
                { label: "0–1 Month", age: "0-1M" },
                { label: "1–3 Months", age: "1-3M" },
                { label: "3–6 Months", age: "3-6M" },
                { label: "6–9 Months", age: "6-9M" },
                { label: "9–12 Months", age: "9-12M" },
                { label: "1+ Year", age: "1-year-plus" }
              ]
            }] : [{
              title: "COLLECTION",
              items: [{ label: `All ${c.name}`, sub: "all" }]
            }]
          );

          return {
            id: c.slug,
            name: c.name.toUpperCase(),
            path: `/fashion/${c.slug}`,
            tagline: c.description || `Explore ${c.name} fashion collection.`,
            groups: finalGroups,
            editorialImage: c.image_url || "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=400"
          };
        });

        setDynamicDepartments(built);
        setDynamicLoaded(true);
      } catch (err) {
        console.error("Error loading dynamic fashion menu:", err);
      }
    };

    loadDynamicFashionMenu();
    const unsubscribe = onFashionCmsUpdated(loadDynamicFashionMenu);
    return unsubscribe;
  }, []);

  const fashionDepartmentsToRender = dynamicLoaded ? dynamicDepartments : fashionDepartments;
  const getMainCategories = () => {
    const mainCats = categories.filter(cat => !cat.parent_id);
    return mainCats.length > 0 ? mainCats : DEFAULT_JEWELRY_CATEGORIES;
  };
  const getSubcategories = (parentId: string) => {
    return categories.filter(cat => cat.parent_id === parentId);
  };
  const categoryItems = getMainCategories();
  return <header className="sticky top-0 z-50 w-full bg-background">
      {/* Section 1: Top Strip */}
      <div className="bg-primary text-primary-foreground py-2">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between text-xs">
            {/* Live Prices */}
            <div className="hidden md:flex items-center space-x-4 xl:space-x-6 overflow-x-auto">
              <span className="font-semibold whitespace-nowrap">Today's Rates (Bangalore):</span>
              <span className="whitespace-nowrap">24K Gold: {goldPrices.gold24k}/g</span>
              <span className="whitespace-nowrap">22K Gold: {goldPrices.gold22k}/g</span>
              
              <span className="whitespace-nowrap">Silver: {goldPrices.silver}/g</span>
            </div>
            
            {/* Mobile Prices - Scrollable */}
            <div className="md:hidden flex items-center space-x-4 overflow-x-auto w-full">
              <span className="font-semibold whitespace-nowrap">Rates:</span>
              <span className="whitespace-nowrap">24K: {goldPrices.gold24k}</span>
              <span className="whitespace-nowrap">22K: {goldPrices.gold22k}</span>
              <span className="whitespace-nowrap">Silver: {goldPrices.silver}</span>
            </div>
            
            {/* Contact & Social */}
            <div className="hidden md:flex items-center space-x-4">
              <div className="hidden lg:flex items-center space-x-4">
                <a href="https://wa.me/918105393504" target="_blank" rel="noopener noreferrer" className="flex items-center space-x-1 hover:text-accent transition-colors">
                  <Phone className="h-3 w-3" />
                  <span className="whitespace-pre-line text-left">{"WhatsApp number\n+91 81053 93504"}</span>
                </a>
                <a href="mailto:lakshmirgp25@gmail.com" className="flex items-center space-x-1 hover:text-accent transition-colors">
                  <Mail className="h-3 w-3" />
                  <span className="whitespace-nowrap">lakshmirgp25@gmail.com</span>
                </a>
              </div>
              <div className="flex items-center space-x-2">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 text-primary-foreground hover:text-accent"
                  asChild
                >
                  <a href={settings.facebook_url || '#'} target="_blank" rel="noopener noreferrer">
                    <Facebook className="h-3 w-3" />
                  </a>
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 text-primary-foreground hover:text-accent"
                  asChild
                >
                  <a href={settings.instagram_url || 'https://www.instagram.com/lakshmirgoldpalace'} target="_blank" rel="noopener noreferrer">
                    <Instagram className="h-3 w-3" />
                  </a>
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 text-primary-foreground hover:text-accent"
                  asChild
                >
                  <a href={`https://wa.me/${settings.whatsapp_number || '918105393504'}`} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="h-3 w-3" />
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Middle Header - Logo + Main Menu */}
      <div className="border-b border-border bg-background">
        <div className="container mx-auto px-4">
          <div className="flex h-16 md:h-20 items-center justify-between gap-3 xl:gap-6">
            {/* Logo - Responsive sizing */}
            <Link to="/" className="flex flex-shrink-0 items-center space-x-2 hover:opacity-80 transition-opacity">
              <div className="h-12 w-12 md:h-14 md:w-14 lg:h-16 lg:w-16 rounded-full bg-gradient-to-b from-amber-50 to-white border-2 border-primary shadow-md overflow-hidden flex items-center justify-center flex-shrink-0">
                <img src={headerPortrait2} alt="Lakshmi R Gold Palace Founder" className="h-full w-full object-contain" />
              </div>
              <div className="flex flex-col">
                <h1 className="font-display text-lg md:text-xl lg:text-xl xl:text-2xl 2xl:text-3xl font-black text-primary leading-tight tracking-tight whitespace-nowrap">
                  Lakshmi R Golds Palace
                </h1>
                <p className="text-[10px] md:text-xs font-bold text-muted-foreground font-body">Trust &amp; Service</p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex min-w-0 items-center justify-end flex-1">
              <div className="flex items-center gap-2 lg:gap-2.5 xl:gap-3.5 2xl:gap-5">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSearchOpen(true)}
                  className="hover:text-primary transition-colors flex items-center gap-1.5 px-2 text-xs 2xl:text-sm shrink-0"
                >
                  <Search className="h-4 w-4" />
                  <span>Search</span>
                </Button>
                {navigationItems.map(item => <div key={item.name} className="relative group">
                    <Link to={item.to} className="text-xs 2xl:text-sm font-semibold text-foreground hover:text-primary transition-colors duration-300 font-body flex items-center whitespace-nowrap">
                      {item.name}
                      {(item.hasDropdown || item.hasMegaMenu) && <span className="ml-1 text-[10px]">▼</span>}
                    </Link>
                    {item.hasDropdown && <div className="absolute top-full left-0 mt-2 w-48 bg-background border border-border rounded-md shadow-luxury opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-[60]">
                        <Link to="/about" className="block px-4 py-2 text-sm text-foreground hover:bg-muted hover:text-primary">
                          About
                        </Link>
                        <Link to="/our-founder" className="block px-4 py-2 text-sm text-foreground hover:bg-muted hover:text-primary">
                          Our Founder
                        </Link>
                      </div>}
                    {item.hasMegaMenu && (
                      <div className="absolute top-full right-0 xl:-right-12 mt-2 w-[760px] lg:w-[820px] xl:w-[920px] max-w-[calc(100vw-2rem)] bg-white border border-amber-200/90 rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-[70] p-6 flex flex-col justify-between">
                        {/* 1. Horizontal Top Department Selector */}
                        <div className="flex items-center space-x-6 lg:space-x-8 pb-3 border-b border-amber-200/60 mb-5 overflow-x-auto">
                          {fashionDepartmentsToRender.map((dept) => {
                            const isTabActive = activeFashionTab === dept.id;
                            return (
                              <button
                                key={dept.id}
                                onMouseEnter={() => setActiveFashionTab(dept.id as any)}
                                onClick={() => setActiveFashionTab(dept.id as any)}
                                className={`text-xs font-bold uppercase tracking-widest transition-all pb-1.5 border-b-2 font-display whitespace-nowrap ${
                                  isTabActive
                                    ? "text-primary border-accent"
                                    : "text-gray-500 border-transparent hover:text-primary"
                                }`}
                              >
                                {dept.name}
                              </button>
                            );
                          })}
                        </div>

                        {/* 2. Active Department Content */}
                        {fashionDepartmentsToRender.length > 0 && (() => {
                          const activeDept = fashionDepartmentsToRender.find((d) => d.id === activeFashionTab) || fashionDepartmentsToRender[0];
                          if (!activeDept) return null;
                          return (
                            <div key={activeDept.id} className="grid grid-cols-5 gap-6 flex-1 items-start min-h-[220px]">
                              {/* Left Column (1 col): Department Info & Action */}
                              <div className="col-span-1 space-y-2 pr-2">
                                <h3 className="text-lg font-display font-bold text-primary tracking-tight">
                                  {activeDept.name}
                                </h3>
                                <p className="text-xs text-muted-foreground font-body italic leading-relaxed">
                                  {activeDept.tagline}
                                </p>
                                <div className="pt-4">
                                  <Link
                                    to={activeDept.path}
                                    className="text-xs font-bold text-accent hover:text-primary transition-colors inline-flex items-center space-x-1 uppercase tracking-wider group"
                                  >
                                    <span>VIEW ALL {activeDept.name}</span>
                                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                                  </Link>
                                </div>
                              </div>

                              {/* Center Columns (3 cols): Typography Text Columns */}
                              <div className="col-span-3 grid grid-cols-3 gap-6 border-x border-amber-100 px-4">
                                {activeDept.groups.map((grp) => (
                                  <div key={grp.title} className="space-y-2">
                                    <h4 className="text-[10px] font-bold tracking-widest text-primary uppercase border-b border-amber-200/50 pb-1 font-display">
                                      {grp.title}
                                    </h4>
                                    <div className="flex flex-col space-y-1.5 pt-1">
                                      {grp.items.map((subItem: any) => (
                                        <Link
                                          key={subItem.slug || subItem.label}
                                          to={
                                            subItem.age
                                              ? `${activeDept.path}?age=${encodeURIComponent(subItem.age)}`
                                              : subItem.sub === "all"
                                              ? activeDept.path
                                              : subItem.slug
                                              ? `${activeDept.path}/${encodeURIComponent(subItem.slug)}`
                                              : `${activeDept.path}?subcategory=${encodeURIComponent(subItem.sub || subItem.label)}`
                                          }
                                          className="text-xs text-gray-700 hover:text-primary font-body transition-colors hover:translate-x-0.5 transform duration-150 inline-flex items-center gap-1.5"
                                        >
                                          {subItem.image_url && (
                                            <img
                                              src={subItem.image_url}
                                              alt={subItem.label}
                                              className="h-4 w-4 rounded-full object-cover border border-amber-200 flex-shrink-0"
                                            />
                                          )}
                                          <span className="truncate">{subItem.label}</span>
                                        </Link>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {/* Right Column (1 col): Single Small Editorial Thumbnail (Secondary Accent) */}
                              <div className="col-span-1 flex justify-end">
                                <div className="h-44 w-32 rounded-xl overflow-hidden border border-amber-200 shadow-sm relative group">
                                  <img
                                    src={activeDept.editorialImage}
                                    alt={activeDept.name}
                                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                                  />
                                  <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent opacity-60" />
                                  <span className="absolute bottom-2 left-1 right-1 text-[9px] font-bold text-white uppercase text-center tracking-wider block">
                                    {activeDept.name} LOOKS
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })()}

                        {/* Bottom Minimal Bar */}
                        <div className="pt-3 mt-3 border-t border-amber-100 flex items-center justify-between text-xs text-muted-foreground font-body italic">
                          <span>Lakshmi R Gold Palace — Editorial Fashion Collection</span>
                          <Link to="/fashion" className="font-bold text-primary hover:text-accent not-italic uppercase tracking-wider text-[11px]">
                            EXPLORE ALL DEPARTMENTS →
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>)}
              </div>
            </nav>

            {/* Mobile Menu Button */}
            <div className="ml-auto lg:hidden">
              <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </Button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && <div className="lg:hidden py-4 border-t border-border">
              <nav className="flex flex-col space-y-3">
                {navigationItems.map(item => (
                  <div key={item.name}>
                    <Link
                      to={item.to}
                      className="text-sm font-bold text-foreground hover:text-primary transition-colors duration-300 font-body block py-1"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {item.name}
                    </Link>
                    {item.hasMegaMenu && fashionDepartmentsToRender.length > 0 && (
                      <div className="pl-4 pt-1 pb-2 space-y-1.5 border-l-2 border-accent/40 my-1 bg-amber-50/40 rounded-r-lg">
                        {fashionDepartmentsToRender.map((dept) => (
                          <Link
                            key={dept.id}
                            to={dept.path}
                            className="block text-xs font-medium text-primary hover:text-accent transition-colors"
                            onClick={() => setIsMenuOpen(false)}
                          >
                            • {dept.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <div className="pt-2 border-t border-border">
                  <p className="text-xs text-muted-foreground mb-2">Jewelry Categories:</p>
                  {categoryItems.map(item => <Link key={item.id} to={item.slug === '925-silver' ? '/silver' : `/shopping?category=${item.slug}`} className="block text-sm text-foreground hover:text-primary transition-colors duration-300 font-body py-1" onClick={() => setIsMenuOpen(false)}>
                      {item.name}
                    </Link>)}
                </div>
              </nav>
            </div>}
        </div>
      </div>

      {/* Section 3: Category Menu Strip with Subcategories */}
      <div className="hidden lg:block bg-muted border-b border-border overflow-hidden">
        <div className="w-full px-2">
          <nav className="flex items-center justify-center h-11">
            <div className="flex items-center justify-center gap-1 xl:gap-3 overflow-x-auto scrollbar-hide">
              {categoryItems.map(item => <div key={item.id} className="relative group flex-shrink-0">
                  <Link to={item.slug === '925-silver' ? '/silver' : `/shopping?category=${item.slug}`} className="flex items-center gap-1 text-xs font-medium text-foreground hover:text-primary transition-colors duration-300 font-body uppercase tracking-wide whitespace-nowrap py-2 px-1 block">
                    <img 
                      src={headerCategoryImageMap[item.slug] || categoryFallback} 
                      alt={item.name}
                      className="w-5 h-5 rounded-full object-cover border border-border"
                    />
                    {item.name}
                  </Link>
                  
                  {/* Dynamic Subcategory Dropdown */}
                  {getSubcategories(item.id).length > 0 && <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 w-64 bg-background border border-border rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
                      <div className="p-4">
                        <div className="grid grid-cols-1 gap-2">
                          {getSubcategories(item.id).map(subcat => <Link key={subcat.id} to={`/shopping?category=${subcat.slug}`} className="text-sm text-foreground hover:text-primary hover:bg-muted px-3 py-2 rounded-md transition-colors">
                              {subcat.name}
                            </Link>)}
                        </div>
                      </div>
                    </div>}
                </div>)}
            </div>
          </nav>
        </div>
      </div>
      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </header>;
};
export default Header;