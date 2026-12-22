import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Volume2, VolumeX } from "lucide-react";

import mainFounderBanner from "@/assets/main-founder-banner.png";
import founderStoreVideo from "@/assets/video-lrgp-founder-store.mp4";
import jewelleryShowroomVideo from "@/assets/video-lrgp-jewellery-showroom.mp4";

const BannerSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const videoRef1 = useRef<HTMLVideoElement>(null);
  const videoRef2 = useRef<HTMLVideoElement>(null);
  const touchStartX = useRef<number | null>(null);

  const totalSlides = 3;

  // Auto-slide: 6s on image banner, 12s on video banners
  useEffect(() => {
    if (isPaused) return;
    const duration = currentSlide === 0 ? 6000 : 12000;
    const timer = setTimeout(() => {
      setCurrentSlide((prev) => (prev + 1) % totalSlides);
    }, duration);
    return () => clearTimeout(timer);
  }, [currentSlide, isPaused, totalSlides]);

  // Handle video play/pause on slide change
  useEffect(() => {
    if (currentSlide === 1 && videoRef1.current) {
      videoRef1.current.currentTime = 0;
      videoRef1.current.play().catch(() => {});
    } else if (videoRef1.current) {
      videoRef1.current.pause();
    }

    if (currentSlide === 2 && videoRef2.current) {
      videoRef2.current.currentTime = 0;
      videoRef2.current.play().catch(() => {});
    } else if (videoRef2.current) {
      videoRef2.current.pause();
    }
  }, [currentSlide]);

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  };

  const toggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMuted((prev) => {
      const next = !prev;
      if (videoRef1.current) videoRef1.current.muted = next;
      if (videoRef2.current) videoRef2.current.muted = next;
      return next;
    });
  };

  // Touch swipe support for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) handleNext();
      else handlePrev();
    }
    touchStartX.current = null;
  };

  return (
    <section
      className="relative w-full overflow-hidden bg-black select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Slides Container - responsive aspect ratio */}
      <div className="relative w-full aspect-[16/9] sm:aspect-[2.1/1] md:aspect-[2.4/1] min-h-[240px] sm:min-h-[360px] md:min-h-[460px] lg:min-h-[520px] max-h-[620px] flex items-stretch">
        
        {/* ========================================================================= */}
        {/* SLIDE 1: Main Founder Banner (Maroon Luxury Edition)                      */}
        {/* ========================================================================= */}
        <div
          className={`absolute inset-0 w-full h-full transition-opacity duration-700 ease-in-out flex items-center justify-center bg-[#3b0914] ${
            currentSlide === 0 ? "opacity-100 z-10 pointer-events-auto" : "opacity-0 z-0 pointer-events-none"
          }`}
        >
          <Link to="/about" className="block w-full h-full relative group">
            <img
              src={mainFounderBanner}
              alt="Lakshmi R Gold Palace - Trust & Service"
              className="w-full h-full object-cover object-center"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
            <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors pointer-events-none" />
          </Link>
        </div>

        {/* ========================================================================= */}
        {/* SLIDE 2: Full Screen Video 1 (Founder Store Video - No Text)              */}
        {/* ========================================================================= */}
        <div
          className={`absolute inset-0 w-full h-full transition-opacity duration-700 ease-in-out bg-black flex items-center justify-center ${
            currentSlide === 1 ? "opacity-100 z-10 pointer-events-auto" : "opacity-0 z-0 pointer-events-none"
          }`}
        >
          <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-black">
            <video
              ref={videoRef1}
              src={founderStoreVideo}
              loop
              muted={isMuted}
              playsInline
              preload="auto"
              className="w-full h-full object-cover object-center"
            />

            {/* Sound Toggle Button */}
            <button
              onClick={toggleSound}
              type="button"
              aria-label={isMuted ? "Unmute video" : "Mute video"}
              title={isMuted ? "Unmute video" : "Mute video"}
              className="absolute bottom-4 right-4 md:bottom-6 md:right-8 p-2.5 md:p-3 rounded-full bg-black/70 hover:bg-[#d4af37] text-white hover:text-black transition-colors backdrop-blur-md z-30 shadow-xl border border-white/20"
            >
              {isMuted ? <VolumeX className="h-4 w-4 md:h-5 md:w-5" /> : <Volume2 className="h-4 w-4 md:h-5 md:w-5" />}
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SLIDE 3: Full Screen Video 2 (Jewellery Showroom Video - No Text)         */}
        {/* ========================================================================= */}
        <div
          className={`absolute inset-0 w-full h-full transition-opacity duration-700 ease-in-out bg-black flex items-center justify-center ${
            currentSlide === 2 ? "opacity-100 z-10 pointer-events-auto" : "opacity-0 z-0 pointer-events-none"
          }`}
        >
          <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-black">
            <video
              ref={videoRef2}
              src={jewelleryShowroomVideo}
              loop
              muted={isMuted}
              playsInline
              preload="auto"
              className="w-full h-full object-cover object-center"
            />

            {/* Sound Toggle Button */}
            <button
              onClick={toggleSound}
              type="button"
              aria-label={isMuted ? "Unmute video" : "Mute video"}
              title={isMuted ? "Unmute video" : "Mute video"}
              className="absolute bottom-4 right-4 md:bottom-6 md:right-8 p-2.5 md:p-3 rounded-full bg-black/70 hover:bg-[#d4af37] text-white hover:text-black transition-colors backdrop-blur-md z-30 shadow-xl border border-white/20"
            >
              {isMuted ? <VolumeX className="h-4 w-4 md:h-5 md:w-5" /> : <Volume2 className="h-4 w-4 md:h-5 md:w-5" />}
            </button>
          </div>
        </div>

      </div>

      {/* Navigation Arrows */}
      <button
        onClick={handlePrev}
        type="button"
        aria-label="Previous Slide"
        className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-20 p-2 md:p-3 rounded-full bg-black/50 hover:bg-[#d4af37] text-white hover:text-black backdrop-blur-md border border-white/20 hover:border-[#d4af37] transition-all transform hover:scale-110 shadow-lg"
      >
        <ChevronLeft className="h-5 w-5 md:h-6 md:w-6" />
      </button>

      <button
        onClick={handleNext}
        type="button"
        aria-label="Next Slide"
        className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-20 p-2 md:p-3 rounded-full bg-black/50 hover:bg-[#d4af37] text-white hover:text-black backdrop-blur-md border border-white/20 hover:border-[#d4af37] transition-all transform hover:scale-110 shadow-lg"
      >
        <ChevronRight className="h-5 w-5 md:h-6 md:w-6" />
      </button>

      {/* Slide Indicators / Dots */}
      <div className="absolute bottom-3 md:bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center space-x-2.5">
        {[0, 1, 2].map((idx) => (
          <button
            key={idx}
            onClick={() => setCurrentSlide(idx)}
            type="button"
            aria-label={`Go to slide ${idx + 1}`}
            className={`transition-all duration-300 rounded-full ${
              currentSlide === idx
                ? "w-8 md:w-10 h-2.5 bg-[#d4af37] shadow-[0_0_10px_rgba(212,175,55,0.7)]"
                : "w-2.5 h-2.5 bg-white/50 hover:bg-white/80"
            }`}
          />
        ))}
      </div>
    </section>
  );
};

export default BannerSlider;
