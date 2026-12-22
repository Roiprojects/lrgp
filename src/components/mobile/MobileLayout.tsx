import { useIsMobile } from "@/hooks/use-mobile";
import MobileHeader from "./MobileHeader";
import MobileNavigation from "./MobileNavigation";
import { ReactNode } from "react";

interface MobileLayoutProps {
  children: ReactNode;
}

const MobileLayout = ({ children }: MobileLayoutProps) => {
  const isMobile = useIsMobile();

  if (!isMobile) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <MobileHeader />
      
      <main className="flex-1 overflow-y-auto pb-20">
        {children}
      </main>
      
      <MobileNavigation />
    </div>
  );
};

export default MobileLayout;