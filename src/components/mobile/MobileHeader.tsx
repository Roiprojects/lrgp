import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import MobileSidebar from "./MobileSidebar";
import headerPortrait from "@/assets/header-portrait-2.png";

const MobileHeader = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <header className="bg-white border-b border-border sticky top-0 z-50 shadow-sm">
        <div className="flex items-center justify-between px-4 py-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            className="text-primary"
          >
            <Menu className="h-6 w-6" />
          </Button>
          
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-full bg-gradient-to-b from-amber-50 to-white border-2 border-primary shadow-sm overflow-hidden flex items-center justify-center flex-shrink-0">
              <img 
                src={headerPortrait} 
                alt="Lakshmi R Gold Palace&nbsp; Founder" 
                className="h-full w-full object-contain"
              />
            </div>
            <span className="font-display font-bold text-lg text-primary">
              Lakshmi R Gold Palace&nbsp;
            </span>
          </div>
          
          <div className="w-10"></div>
        </div>
      </header>
      
      <MobileSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
    </>
  );
};

export default MobileHeader;