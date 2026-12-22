
import { useState, useEffect } from "react";
import { X, Home, Info, Store, MapPin, Phone, Mail, User, Gem, ShoppingBag, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import logoImage from "@/assets/logo-lrgp.png";
import { GooglePlayButton, AppStoreButton } from "@/components/AppDownloadSection";
import { fashionCmsService, FashionCategory, onFashionCmsUpdated } from "@/services/fashionCmsService";

interface MobileSidebarProps {
  open: boolean;
  onClose: () => void;
}

const MobileSidebar = ({ open, onClose }: MobileSidebarProps) => {
  const navigate = useNavigate();
  const [fashionCategories, setFashionCategories] = useState<FashionCategory[]>([]);

  useEffect(() => {
    const loadCats = async () => {
      try {
        const cats = await fashionCmsService.getCategories();
        setFashionCategories(
          (cats || [])
            .filter((c) => c.is_active !== false)
            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
        );
      } catch {
        setFashionCategories([]);
      }
    };
    loadCats();
    return onFashionCmsUpdated(loadCats);
  }, []);

  const menuItems = [
    { icon: Home, label: "Home", path: "/" },
    { icon: Info, label: "About", path: "/about" },
    { icon: ShoppingBag, label: "Shopping", path: "/shopping" },
    { icon: Gem, label: "Saving Schemes", path: "/custom-jewellery" },
    { icon: Store, label: "Store Locator", path: "/store-locator" },
    { icon: User, label: "Our Founder", path: "/our-founder" },
    { icon: Phone, label: "Contact", path: "/contact" },
  ];

  const policyItems = [
    { label: "Shipping Policy", path: "/shipping-policy" },
    { label: "Return Policy", path: "/return-policy" },
    { label: "Privacy Policy", path: "/privacy" },
    { label: "Terms & Conditions", path: "/terms" },
    { label: "Size Guide", path: "/size-guide" },
  ];

  const handleNavigation = (path: string) => {
    navigate(path);
    onClose();
  };

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50" onClick={onClose} />
      <div className="fixed top-0 left-0 h-full w-80 bg-white z-50 shadow-xl transform transition-transform duration-300">
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <img 
              src={logoImage} 
              alt="Lakshmi Gold Logo" 
              className="h-8 w-8 rounded-full object-cover"
            />
            <span className="font-display font-bold text-lg text-primary">
              Lakshmi Gold
            </span>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-6 w-6" />
          </Button>
        </div>

        <div className="p-4 overflow-y-auto">
          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  onClick={() => handleNavigation(item.path)}
                  className="flex items-center gap-3 w-full p-3 text-left rounded-lg hover:bg-primary/10 transition-colors"
                >
                  <Icon className="h-5 w-5 text-primary" />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>
          
          <div className="mt-6 pt-4 border-t">
            <div className="flex items-center justify-between mb-2 px-3">
              <h3 className="text-sm font-semibold text-primary flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-accent" />
                Fashion & Family
              </h3>
              <button
                onClick={() => handleNavigation("/fashion")}
                className="text-xs font-medium text-accent hover:underline"
              >
                View All
              </button>
            </div>
            <nav className="space-y-1">
              {fashionCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleNavigation(`/fashion/${cat.slug}`)}
                  className="flex items-center gap-3 w-full p-2 text-left rounded-lg hover:bg-primary/10 transition-colors text-sm"
                >
                  {cat.image_url && (
                    <img
                      src={cat.image_url}
                      alt={cat.name}
                      className="h-6 w-6 rounded object-cover border"
                    />
                  )}
                  <span className="font-medium text-gray-800">{cat.name}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="mt-6 pt-4 border-t">
            <h3 className="text-sm font-semibold text-muted-foreground mb-3 px-3">Policies & Support</h3>
            <nav className="space-y-1">
              {policyItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => handleNavigation(item.path)}
                  className="flex items-center gap-3 w-full p-2 text-left rounded-lg hover:bg-primary/10 transition-colors text-sm"
                >
                  <span className="font-medium text-muted-foreground">{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="mt-6 pt-4 border-t">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">
              Download App
            </h3>
            <div className="flex flex-col gap-2">
              <GooglePlayButton size="sm" className="w-full justify-center" />
              <AppStoreButton size="sm" className="w-full justify-center" />
            </div>
          </div>
        </div>

        <div className="p-4 border-t bg-muted/20">
          <div className="text-center text-xs text-muted-foreground">
            <p>© 2024 Lakshmi R Golds Palace&nbsp;</p>
            <p>Crafting Excellence Since Generations</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default MobileSidebar;
