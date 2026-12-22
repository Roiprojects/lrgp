import React from "react";
import { Smartphone, Sparkles, ShieldCheck, Zap, Bell, Gift } from "lucide-react";

export const APP_LINKS = {
  googlePlay: "https://play.google.com/store/apps/details?id=com.dikshitech.lakshmigp",
  appStore: "https://apps.apple.com/us/app/lakshmi-gold-palace/id6801409873",
};

export const GooglePlayButton: React.FC<{ className?: string; size?: "sm" | "md" | "lg" }> = ({
  className = "",
  size = "md",
}) => {
  const isSm = size === "sm";
  return (
    <a
      href={APP_LINKS.googlePlay}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Download on Google Play Store"
      className={`inline-flex items-center gap-3 bg-neutral-950 hover:bg-black text-white px-4 py-2.5 rounded-xl border border-neutral-800 hover:border-amber-500/50 shadow-lg hover:shadow-amber-500/10 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] ${
        isSm ? "py-2 px-3 text-xs" : ""
      } ${className}`}
    >
      {/* Official Google Play SVG */}
      <svg className={`${isSm ? "w-5 h-5" : "w-6 h-6"} shrink-0`} viewBox="0 0 24 24">
        <path fill="#4285F4" d="M3.609 1.814L13.792 12 3.61 22.186c-.37-.36-.61-.88-.61-1.476V3.29c0-.596.24-1.116.609-1.476z"/>
        <path fill="#34A853" d="M17.156 8.636l-3.364 3.364L3.609 1.814c.26-.26.6-.424.99-.424.36 0 .69.13.95.35l11.607 6.896z"/>
        <path fill="#EA4335" d="M17.156 15.364L5.549 22.26c-.26.22-.59.35-.95.35-.39 0-.73-.164-.99-.424l10.183-10.186 3.364 3.364z"/>
        <path fill="#FBBC04" d="M20.94 10.77l-3.784-2.134-3.364 3.364 3.364 3.364 3.784-2.134c.73-.41 1.06-.98 1.06-1.23 0-.25-.33-.82-1.06-1.23z"/>
      </svg>
      <div className="text-left leading-tight">
        <span className="text-[10px] uppercase font-semibold text-white/70 block tracking-wider">
          GET IT ON
        </span>
        <span className={`${isSm ? "text-xs" : "text-sm"} font-bold text-white block tracking-wide`}>
          Google Play
        </span>
      </div>
    </a>
  );
};

export const AppStoreButton: React.FC<{ className?: string; size?: "sm" | "md" | "lg" }> = ({
  className = "",
  size = "md",
}) => {
  const isSm = size === "sm";
  return (
    <a
      href={APP_LINKS.appStore}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Download on Apple App Store"
      className={`inline-flex items-center gap-3 bg-neutral-950 hover:bg-black text-white px-4 py-2.5 rounded-xl border border-neutral-800 hover:border-amber-500/50 shadow-lg hover:shadow-amber-500/10 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] ${
        isSm ? "py-2 px-3 text-xs" : ""
      } ${className}`}
    >
      {/* Official Apple Logo SVG */}
      <svg className={`${isSm ? "w-5 h-5" : "w-6 h-6"} shrink-0 fill-current`} viewBox="0 0 24 24">
        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.63-.77 1.06-1.85.94-2.93-.91.04-2.02.61-2.67 1.38-.57.66-1.07 1.76-.94 2.82 1.02.08 2.05-.51 2.67-1.27z" />
      </svg>
      <div className="text-left leading-tight">
        <span className="text-[10px] font-semibold text-white/70 block tracking-wider">
          Download on the
        </span>
        <span className={`${isSm ? "text-xs" : "text-sm"} font-bold text-white block tracking-wide`}>
          App Store
        </span>
      </div>
    </a>
  );
};

interface AppDownloadSectionProps {
  variant?: "full" | "card" | "compact";
  title?: string;
  subtitle?: string;
  className?: string;
}

export const AppDownloadSection: React.FC<AppDownloadSectionProps> = ({
  variant = "full",
  title = "Download Our Mobile App",
  subtitle = "Experience Lakshmi Gold Palace on your fingertips. Check live gold rates, manage savings schemes, and explore our newest collections anytime, anywhere.",
  className = "",
}) => {
  if (variant === "compact") {
    return (
      <div className={`flex flex-wrap items-center gap-3 ${className}`}>
        <GooglePlayButton size="sm" />
        <AppStoreButton size="sm" />
      </div>
    );
  }

  if (variant === "card") {
    return (
      <div
        className={`bg-gradient-to-br from-amber-500/10 via-background to-primary/5 border border-amber-500/20 rounded-2xl p-6 shadow-luxury relative overflow-hidden ${className}`}
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />
        
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2.5 text-primary">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-semibold tracking-wider uppercase text-amber-700 dark:text-amber-400">
                Official App
              </span>
              <h4 className="font-display font-bold text-lg text-foreground leading-tight">
                {title}
              </h4>
            </div>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            {subtitle}
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <GooglePlayButton size="sm" />
            <AppStoreButton size="sm" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className={`py-14 md:py-20 relative overflow-hidden ${className}`}>
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-br from-primary/95 via-primary to-primary-glow text-white p-8 md:p-12 shadow-2xl relative overflow-hidden border border-amber-400/30">
          {/* Subtle background glow circles */}
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-amber-400/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Info & CTA */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-200 text-xs font-medium">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Available on Android & iOS</span>
              </div>

              <h2 className="text-2xl md:text-4xl font-display font-bold text-white tracking-tight">
                {title}
              </h2>

              <p className="text-white/80 text-base md:text-lg leading-relaxed max-w-xl">
                {subtitle}
              </p>

              {/* Benefits Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2 border border-white/10 text-xs">
                  <Zap className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Live Gold Rates</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2 border border-white/10 text-xs">
                  <Gift className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Jewelry Schemes</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2 border border-white/10 text-xs">
                  <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>100% Certified</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap justify-center lg:justify-start gap-4">
                <GooglePlayButton />
                <AppStoreButton />
              </div>
            </div>

            {/* Right Column: Visual Mockup / Badge Box */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-sm bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 text-center space-y-4 shadow-xl">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-amber-400 to-amber-200 flex items-center justify-center text-primary shadow-lg">
                  <Smartphone className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white font-display">
                    Lakshmi Gold Palace
                  </h3>
                  <p className="text-xs text-white/70 mt-1">
                    Your Trusted Jewelry Companion
                  </p>
                </div>
                <div className="pt-2 border-t border-white/15 flex justify-around text-center text-xs">
                  <div>
                    <div className="text-amber-300 font-bold text-sm">4.8 ★</div>
                    <div className="text-white/60 text-[10px]">User Rating</div>
                  </div>
                  <div className="w-px bg-white/15" />
                  <div>
                    <div className="text-amber-300 font-bold text-sm">Instant</div>
                    <div className="text-white/60 text-[10px]">Gold Updates</div>
                  </div>
                  <div className="w-px bg-white/15" />
                  <div>
                    <div className="text-amber-300 font-bold text-sm">Direct</div>
                    <div className="text-white/60 text-[10px]">Scheme Pay</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AppDownloadSection;
