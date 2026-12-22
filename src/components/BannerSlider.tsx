import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Volume2, VolumeX } from "lucide-react";

import mainFounderBanner from "@/assets/main-founder-banner.png";
import founderStoreVideo from "@/assets/video-lrgp-founder-store.mp4";
import jewelleryShowroomVideo from "@/assets/video-lrgp-jewellery-showroom.mp4";

const SCHEME_1_IMAGE = "/lovable-uploads/schemes/1774855772222_d666jzl.jpeg";
const SCHEME_2_IMAGE = "/lovable-uploads/schemes/1774867811045_o0aicsm.jpeg";

const BannerSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const videoRef1 = useRef<HTMLVideoElement>(null);
  const videoRef2 = useRef<HTMLVideoElement>(null);
  const touchStartX = useRef<number | null>(null);

  const totalSlides = 5;

  // Auto-slide: 6s on image banners (0, 3, 4), 12s on video banners (1, 2)
  useEffect(() => {
    if (isPaused) return;
    const isVideoSlide = currentSlide === 1 || currentSlide === 2;
    const duration = isVideoSlide ? 12000 : 6000;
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
      {/* Horizontal Sliding Track Container */}
      <div className="relative w-full aspect-[16/9] sm:aspect-[2.1/1] md:aspect-[2.4/1] min-h-[240px] sm:min-h-[360px] md:min-h-[460px] lg:min-h-[520px] max-h-[620px] overflow-hidden">
        <div
          className="flex w-full h-full transition-transform duration-700 ease-in-out will-change-transform"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {/* ========================================================================= */}
          {/* SLIDE 1: Main Founder Banner (Maroon Luxury Edition)                      */}
          {/* ========================================================================= */}
          <div className="w-full h-full flex-shrink-0 relative flex items-center justify-center bg-[#3b0914]">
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
          <div className="w-full h-full flex-shrink-0 relative bg-black flex items-center justify-center overflow-hidden">
            <video
              ref={videoRef1}
              src={founderStoreVideo}
              loop
              muted={isMuted}
              playsInline
              preload="auto"
              className="w-full h-full object-cover object-center"
            />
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

          {/* ========================================================================= */}
          {/* SLIDE 3: Full Screen Video 2 (Jewellery Showroom Video - No Text)         */}
          {/* ========================================================================= */}
          <div className="w-full h-full flex-shrink-0 relative bg-black flex items-center justify-center overflow-hidden">
            <video
              ref={videoRef2}
              src={jewelleryShowroomVideo}
              loop
              muted={isMuted}
              playsInline
              preload="auto"
              className="w-full h-full object-cover object-center"
            />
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

          {/* ========================================================================= */}
          {/* SLIDE 4: Aishwarya Gold Savings Scheme No. 1 Banner                       */}
          {/* ========================================================================= */}
          <div className="w-full h-full flex-shrink-0 relative flex items-center justify-center bg-[#183834] overflow-hidden">
            <Link
              to="/custom-jewellery/318f7bd2-791d-447f-9e74-69402a50e647"
              className="block w-full h-full relative group"
              aria-label="Aishwarya Gold Savings Scheme No. 1"
            >
              {/* Soft matching ambient backdrop so sides look seamless on ultrawide displays */}
              <img
                src={SCHEME_1_IMAGE}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-55 pointer-events-none"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0e2623]/65 via-transparent to-[#0e2623]/65 pointer-events-none" />
              <div className="relative z-10 w-full h-full flex items-center justify-center p-2 sm:p-3 md:p-4">
                <img
                  src={SCHEME_1_IMAGE}
                  alt="Lakshmi R Golds Palace LLP - Aishwarya Gold Savings Scheme No. 1"
                  className="max-w-full max-h-full w-auto h-full object-contain rounded-lg shadow-[0_16px_45px_rgba(0,0,0,0.45)] transition-transform duration-500 group-hover:scale-[1.015]"
                  loading="eager"
                  decoding="async"
                />
              </div>
            </Link>
          </div>

          {/* ========================================================================= */}
          {/* SLIDE 5: Aishwarya Gold Jewellery Purchase Scheme No. 2 Banner            */}
          {/* ========================================================================= */}
          <div className="w-full h-full flex-shrink-0 relative flex items-center justify-center bg-[#3a2809] overflow-hidden">
            <Link
              to="/custom-jewellery/0198930b-c790-438a-99d9-6f7e574c8d5b"
              className="block w-full h-full relative group"
              aria-label="Aishwarya Gold Jewellery Purchase Scheme No. 2"
            >
              {/* Soft matching ambient golden backdrop so sides look seamless on ultrawide displays */}
              <img
                src={SCHEME_2_IMAGE}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-55 pointer-events-none"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#2c1d05]/65 via-transparent to-[#2c1d05]/65 pointer-events-none" />
              <div className="relative z-10 w-full h-full flex items-center justify-center p-2 sm:p-3 md:p-4">
                <img
                  src={SCHEME_2_IMAGE}
                  alt="Lakshmi R Golds Palace LLP - Aishwarya Gold Jewellery Purchase Scheme No. 2"
                  className="max-w-full max-h-full w-auto h-full object-contain rounded-lg shadow-[0_16px_45px_rgba(0,0,0,0.45)] transition-transform duration-500 group-hover:scale-[1.015]"
                  loading="eager"
                  decoding="async"
                />
              </div>
            </Link>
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
        {Array.from({ length: totalSlides }, (_, idx) => (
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
