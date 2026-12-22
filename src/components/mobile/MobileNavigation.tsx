import { Home, Grid3X3, MapPin, Phone, MessageCircle, Shirt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation, useNavigate } from "react-router-dom";

const MobileNavigation = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { icon: Home, label: "Home", path: "/" },
    { icon: Grid3X3, label: "Shopping", path: "/shopping" },
    { icon: Shirt, label: "Sarees", path: "/sarees" },
    { icon: MapPin, label: "Silver", path: "/silver" },
    { 
      icon: MessageCircle, 
      label: "WhatsApp", 
      path: "https://wa.me/918105393504",
      external: true 
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-border z-50 shadow-lg">
      <div className="grid grid-cols-5 gap-1 px-2 py-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          return (
            <Button
              key={item.path}
              variant="ghost"
              size="sm"
              onClick={() => {
                if (item.external) {
                  window.open(item.path, '_blank');
                } else {
                  navigate(item.path);
                }
              }}
              className={`flex flex-col items-center gap-1 h-auto py-2 px-1 ${
                isActive 
                  ? "text-primary bg-primary/10" 
                  : "text-muted-foreground hover:text-primary"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs font-medium">{item.label}</span>
            </Button>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileNavigation;