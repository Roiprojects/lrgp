import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { X, Globe, Sparkles, ChevronRight, Maximize2, ZoomIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import adKannada from "@/assets/popup-ad-kannada.jpg";
import adEnglish from "@/assets/popup-ad-english.jpg";

export const PromotionalAdModal: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState<"english" | "kannada">("english");
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    if (isAdminRoute) {
      setIsOpen(false);
      return;
    }
    // Check session storage to show popup once per session
    const hasSeenAd = sessionStorage.getItem("lrgp_ad_seen");
    if (!hasSeenAd) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isAdminRoute]);

  const handleClose = () => {
    setIsOpen(false);
    sessionStorage.setItem("lrgp_ad_seen", "true");
  };

  if (isAdminRoute || !isOpen) return null;

  const currentPoster = language === "english" ? adEnglish : adKannada;
  const currentAltText = language === "english" ? "Lakshmi R Gold Palace English Special Offer" : "Lakshmi R Gold Palace Kannada Special Offer";

  return (
    <>
      {/* Main Offer Modal */}
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-4 animate-fade-in overflow-hidden">
        
        {/* Modal Container */}
        <div className="relative w-full max-w-3xl md:max-w-4xl bg-[#fcfbf7] rounded-2xl shadow-2xl overflow-hidden border border-amber-400/50 flex flex-col max-h-[96vh] sm:max-h-[92vh]">
          
          {/* Header Bar */}
          <div className="flex items-center justify-between px-3 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-[#1b3b22] via-[#2a5231] to-[#1b3b22] text-white flex-shrink-0">
            <div className="flex items-center space-x-2 min-w-0">
              <Sparkles className="h-5 w-5 text-amber-400 animate-pulse flex-shrink-0" />
              <span className="font-display font-semibold text-xs sm:text-base tracking-wide text-amber-200 truncate">
                Special Bumper Offer — Lakshmi R Gold Palace
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsZoomed(true)}
                className="hidden sm:flex items-center space-x-1 px-2.5 py-1 text-xs bg-white/10 hover:bg-white/20 text-amber-200 rounded-md transition-colors"
                title="Zoom Fullscreen"
              >
                <ZoomIn className="h-3.5 w-3.5" />
                <span>Zoom</span>
              </button>
              
              {/* Close Button */}
              <button
                onClick={handleClose}
                className="p-1 sm:p-1.5 rounded-full hover:bg-white/20 text-amber-100 hover:text-white transition-colors focus:outline-none"
                title="Close Ad"
                aria-label="Close modal"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          {/* Language Switcher Bar */}
          <div className="flex items-center justify-between px-3 sm:px-6 py-1.5 sm:py-2 bg-amber-100/60 border-b border-amber-300/40 flex-shrink-0">
            <div className="flex items-center space-x-1.5 text-xs text-amber-950 font-medium">
              <Globe className="h-4 w-4 text-amber-800" />
              <span>Poster Language:</span>
            </div>
            
            <div className="flex items-center space-x-1 bg-white p-0.5 sm:p-1 rounded-lg border border-amber-300 shadow-sm">
              <button
                onClick={() => setLanguage("english")}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                  language === "english"
                    ? "bg-[#1b3b22] text-amber-300 shadow-sm"
                    : "text-stone-700 hover:bg-amber-100"
                }`}
              >
                English
              </button>
              <button
                onClick={() => setLanguage("kannada")}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                  language === "kannada"
                    ? "bg-[#1b3b22] text-amber-300 shadow-sm"
                    : "text-stone-700 hover:bg-amber-100"
                }`}
              >
                ಕನ್ನಡ (Kannada)
              </button>
            </div>
          </div>

          {/* Main Image Viewport — 100% complete poster visibility without top/bottom cropping */}
          <div className="relative flex-1 bg-[#f5f2e9] flex items-center justify-center p-1.5 sm:p-2.5 overflow-y-auto max-h-[70vh] sm:max-h-[75vh]">
            <img
              src={currentPoster}
              alt={currentAltText}
              className="max-w-full max-h-[66vh] sm:max-h-[72vh] w-auto h-auto object-contain cursor-pointer rounded shadow border border-amber-200/50"
              onClick={() => setIsZoomed(true)}
              title="Click to view full size"
            />
          </div>

          {/* Bottom Banner Controls */}
          <div className="p-2.5 sm:p-4 bg-gradient-to-t from-amber-100/80 to-white border-t border-amber-200/80 flex flex-col sm:flex-row items-center justify-between gap-2 flex-shrink-0">
            <div className="text-center sm:text-left">
              <p className="text-xs font-medium text-stone-800">
                🎁 <span className="font-semibold text-[#1b3b22]">Tata Tiago, Honda Activa & Silver Coins!</span>
              </p>
              <p className="text-[11px] text-stone-500 hidden sm:block">
                Visit our Malleshwaram & branch showrooms to enter the lucky draw.
              </p>
            </div>
            
            <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
              <button
                onClick={() => setIsZoomed(true)}
                className="sm:hidden px-3 py-1.5 text-xs bg-amber-200 text-amber-900 rounded-md font-medium flex items-center"
              >
                <Maximize2 className="h-3 w-3 mr-1" /> Zoom
              </button>
              <a href="/custom-jewellery" onClick={handleClose} className="w-full sm:w-auto">
                <Button size="sm" className="w-full bg-[#1b3b22] hover:bg-[#255230] text-amber-300 text-xs font-semibold border border-amber-400/40">
                  Explore Schemes <ChevronRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              </a>
              <Button
                variant="outline"
                size="sm"
                onClick={handleClose}
                className="w-full sm:w-auto text-xs text-stone-700 border-stone-300 hover:bg-stone-100 font-medium"
              >
                Close
              </Button>
            </div>
          </div>

        </div>
      </div>

      {/* Fullscreen High-Res Lightbox Modal */}
      {isZoomed && (
        <div 
          className="fixed inset-0 z-[120] bg-black/95 flex flex-col items-center justify-between p-3 sm:p-6 animate-fade-in"
          onClick={() => setIsZoomed(false)}
        >
          <div className="w-full flex items-center justify-between text-amber-200 text-sm max-w-5xl">
            <span className="font-medium">{currentAltText}</span>
            <button
              onClick={() => setIsZoomed(false)}
              className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          
          <div className="flex-1 flex items-center justify-center p-2 max-w-5xl max-h-[88vh]">
            <img
              src={currentPoster}
              alt={currentAltText}
              className="max-w-full max-h-full object-contain shadow-2xl rounded"
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          <p className="text-xs text-stone-400">Click anywhere to close full screen view</p>
        </div>
      )}
    </>
  );
};

export default PromotionalAdModal;
