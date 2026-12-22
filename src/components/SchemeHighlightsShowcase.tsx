import React from "react";
import {
  Calendar,
  Gift,
  IndianRupee,
  Coins,
  Gem,
  ShieldCheck,
  Sparkles,
  Download,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { APP_LINKS } from "@/components/AppDownloadSection";

interface SchemeHighlightsShowcaseProps {
  onSelectScheme?: (index: number) => void;
}

const SilverCoinEmblem: React.FC = () => (
  <div className="relative flex-shrink-0 group select-none">
    {/* Soft ambient metallic glow */}
    <div className="absolute -inset-2 rounded-full bg-gradient-to-tr from-amber-300/30 via-white/30 to-slate-200/20 blur-xl opacity-75 group-hover:opacity-100 transition-opacity duration-500" />
    <div className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-full p-1 bg-gradient-to-br from-white via-slate-300 to-slate-500 shadow-[0_12px_32px_rgba(0,0,0,0.45)] ring-2 ring-amber-300/50 transition-transform duration-500 group-hover:scale-105">
      <div className="w-full h-full rounded-full bg-[radial-gradient(circle_at_30%_25%,#ffffff_0%,#e5e7eb_35%,#cbd5e1_70%,#94a3b8_100%)] flex flex-col items-center justify-center p-2.5 border border-white/80 relative overflow-hidden">
        {/* Inner dotted coin ring */}
        <div className="absolute inset-1.5 rounded-full border border-dashed border-slate-500/60 pointer-events-none" />
        {/* Diagonal metallic shimmer */}
        <div className="absolute -inset-6 bg-gradient-to-tr from-transparent via-white/35 to-transparent rotate-12 pointer-events-none" />

        {/* Engraved Lotus SVG */}
        <svg
          viewBox="0 0 64 36"
          className="w-11 h-7 text-slate-700/85 drop-shadow-[0_1px_0_rgba(255,255,255,0.8)] mb-0.5 relative z-10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M32 6 C28 14, 27 22, 32 28 C37 22, 36 14, 32 6 Z" fill="rgba(148,163,184,0.22)" />
          <path d="M32 28 C23 24, 17 17, 19 10 C25 13, 29 19, 32 28 Z" fill="rgba(148,163,184,0.16)" />
          <path d="M32 28 C41 24, 47 17, 45 10 C39 13, 35 19, 32 28 Z" fill="rgba(148,163,184,0.16)" />
          <path d="M32 28 C19 28, 10 23, 9 16 C16 17, 24 22, 32 28 Z" />
          <path d="M32 28 C45 28, 54 23, 55 16 C48 17, 40 22, 32 28 Z" />
          <path d="M22 31 Q32 28 42 31" strokeWidth="1.4" />
        </svg>

        <div className="text-center relative z-10 leading-tight">
          <p className="font-royal text-[8.5px] sm:text-[9px] font-extrabold tracking-[0.12em] text-slate-800 uppercase drop-shadow-[0_1px_0_rgba(255,255,255,0.9)]">
            LAKSHMI R
          </p>
          <p className="font-royal text-[7.5px] sm:text-[8px] font-bold tracking-[0.08em] text-slate-700 uppercase">
            GOLDS PALACE
          </p>
          <span className="inline-block mt-1 px-1.5 py-0.5 rounded-full bg-slate-800/10 text-[7px] font-bold tracking-widest text-slate-800 uppercase">
            2 GMS • 999
          </span>
        </div>
      </div>
    </div>
  </div>
);

const SchemeHighlightsShowcase: React.FC<SchemeHighlightsShowcaseProps> = ({
  onSelectScheme,
}) => {
  return (
    <section className="relative py-16 md:py-20 overflow-hidden bg-gradient-to-b from-[#faf6ec] via-[#fdfbf6] to-background">
      {/* Subtle heritage ambient accents */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-300/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#6e1e26]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Outer Luxury Brochure Frame */}
        <div className="max-w-6xl mx-auto rounded-[28px] p-[2px] bg-gradient-to-br from-[#d9ad5b] via-[#8f6321] to-[#d9ad5b] shadow-[0_24px_70px_-20px_rgba(62,38,14,0.28)]">
          <div className="rounded-[26px] bg-gradient-to-b from-[#fffdf7] via-[#fcf7eb] to-[#f8f1e1] overflow-hidden">
            {/* ============================================================
                1. TOP ROYAL GOLD BANNER: HALLMARK JEWELLERY 9% - 12% WASTAGE
            ============================================================ */}
            <div className="relative bg-gradient-to-r from-[#2c1a0e] via-[#4a2b14] to-[#2c1a0e] px-5 sm:px-8 md:px-10 py-6 md:py-7 border-b-2 border-[#d4a548]/60 overflow-hidden">
              {/* Subtle metallic gold wave sheen */}
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(245,204,116,0.22),transparent_65%)] pointer-events-none" />

              <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-5 text-center lg:text-left">
                {/* Main Headline */}
                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-2 sm:gap-4 flex-wrap">
                  <span className="font-royal text-sm sm:text-base md:text-lg font-bold tracking-[0.18em] text-[#f3d68b] uppercase">
                    Hallmark Jewellery At Just
                  </span>

                  <div className="inline-flex items-baseline gap-2 px-4 py-1 rounded-full bg-gradient-to-r from-[#f8df95] via-[#e2b34c] to-[#f8df95] shadow-[0_4px_20px_rgba(226,179,76,0.45)] border border-amber-100/70">
                    <span className="font-royal text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#421217] leading-none">
                      9% – 12%
                    </span>
                    <span className="font-royal text-xs sm:text-sm font-extrabold tracking-[0.2em] text-[#3a200d] uppercase">
                      Wastage
                    </span>
                  </div>
                </div>

                {/* HUID Trust Seal */}
                <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-[#e7bf67]/45 shadow-inner">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#f8df95] to-[#b98324] flex items-center justify-center shadow-md flex-shrink-0">
                    <ShieldCheck className="w-5 h-5 text-[#2d1709]" />
                  </div>
                  <div className="text-left leading-tight">
                    <span className="block font-royal text-xs sm:text-sm font-extrabold tracking-[0.12em] text-[#fde6a6] uppercase">
                      Get HUID
                    </span>
                    <span className="block text-[11px] font-medium tracking-wider text-amber-100/90 uppercase">
                      With Every Purchase
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ============================================================
                2. TWO SIDE-BY-SIDE ROYAL SCHEME COMPARISON CARDS
            ============================================================ */}
            <div className="p-5 sm:p-8 md:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 relative">
                {/* Decorative vertical divider with central gold diamond on desktop */}
                <div className="hidden lg:flex flex-col items-center justify-center absolute left-1/2 top-4 bottom-4 -translate-x-1/2 pointer-events-none">
                  <div className="w-px flex-1 bg-gradient-to-b from-transparent via-[#c79a43]/55 to-transparent" />
                  <div className="my-2 w-8 h-8 rotate-45 rounded-sm bg-gradient-to-br from-[#f3d17b] to-[#9b6c1e] flex items-center justify-center shadow-md border border-amber-100">
                    <Sparkles className="w-3.5 h-3.5 -rotate-45 text-[#2c1a0e]" />
                  </div>
                  <div className="w-px flex-1 bg-gradient-to-b from-transparent via-[#c79a43]/55 to-transparent" />
                </div>

                {/* -------- LEFT CARD: AISHWARYA LAKSHMI SCHEME -------- */}
                <div className="group relative rounded-2xl bg-white/95 border border-[#e3c88d] shadow-[0_12px_36px_-12px_rgba(92,62,20,0.16)] hover:shadow-[0_20px_48px_-14px_rgba(92,62,20,0.26)] hover:border-[#c89639] transition-all duration-300 flex flex-col overflow-hidden">
                  {/* Top Ornamental Ribbon Header */}
                  <div className="bg-gradient-to-r from-[#3a2010] via-[#532d14] to-[#3a2010] px-6 py-4 border-b border-[#d4a548]/50 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[#f1cb6e] text-xs">★</span>
                      <h3 className="font-royal text-sm sm:text-base md:text-lg font-bold tracking-[0.12em] text-[#fce39c] uppercase">
                        Aishwarya Lakshmi Scheme
                      </h3>
                    </div>
                    <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-[#f5d47a]/20 border border-[#f5d47a]/40 text-[10px] font-bold tracking-widest text-[#fce39c] uppercase">
                      Scheme 01
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-6">
                    <div>
                      {/* Highlighted 11-Month Subheading */}
                      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#fdf3da] to-[#faf0d7] border border-[#e3c37a] mb-6">
                        <span className="font-royal text-xs sm:text-sm font-bold tracking-[0.14em] text-[#452612] uppercase">
                          An
                        </span>
                        <span className="font-display text-2xl sm:text-3xl font-extrabold text-[#9c1d26] leading-none">
                          11
                        </span>
                        <span className="font-royal text-xs sm:text-sm font-bold tracking-[0.14em] text-[#452612] uppercase">
                          Month Saving Scheme
                        </span>
                      </div>

                      {/* Bullet Highlights */}
                      <ul className="space-y-4">
                        <li className="flex items-start gap-4 p-3.5 rounded-xl bg-[#fcf9f1] border border-[#eedcb4]/80 hover:border-[#d4a548] transition-colors">
                          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#3b2210] to-[#61391c] text-[#f5d27a] flex items-center justify-center flex-shrink-0 shadow-md ring-2 ring-[#e4be67]/50">
                            <Calendar className="w-5 h-5" />
                          </div>
                          <div className="pt-0.5">
                            <p className="font-body text-sm sm:text-base text-[#2b1d12] leading-snug">
                              Pay{" "}
                              <strong className="font-display text-lg sm:text-xl font-bold text-[#7c1d24]">
                                ₹1,000
                              </strong>{" "}
                              or more every month
                            </p>
                          </div>
                        </li>

                        <li className="flex items-start gap-4 p-3.5 rounded-xl bg-[#fcf9f1] border border-[#eedcb4]/80 hover:border-[#d4a548] transition-colors">
                          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#3b2210] to-[#61391c] text-[#f5d27a] flex items-center justify-center flex-shrink-0 shadow-md ring-2 ring-[#e4be67]/50">
                            <Gift className="w-5 h-5" />
                          </div>
                          <div className="pt-0.5">
                            <p className="font-body text-sm sm:text-base text-[#2b1d12] leading-snug">
                              After 11 months, get{" "}
                              <strong className="font-royal text-sm sm:text-base font-extrabold text-[#3c2411] tracking-wide">
                                12th month BONUS
                              </strong>
                            </p>
                          </div>
                        </li>

                        <li className="flex items-start gap-4 p-3.5 rounded-xl bg-gradient-to-r from-[#fff8ea] to-[#fcf2dd] border border-[#e3bf73] shadow-sm">
                          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#8c1d25] to-[#5a1016] text-[#fde08d] flex items-center justify-center flex-shrink-0 shadow-md ring-2 ring-[#e4be67]/60">
                            <IndianRupee className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-body text-sm sm:text-base text-[#2b1d12] leading-relaxed">
                              Purchase jewellery by paying only{" "}
                              <span className="font-royal font-extrabold text-[#9c1d26] tracking-wide">
                                12% WASTAGE
                              </span>{" "}
                              with{" "}
                              <span className="font-royal font-extrabold text-[#9c1d26] tracking-wide">
                                NO MAKING CHARGES
                              </span>
                            </p>
                          </div>
                        </li>
                      </ul>
                    </div>

                    {onSelectScheme && (
                      <div className="pt-2 border-t border-[#eedcb4]/70 flex items-center justify-between gap-3">
                        <span className="text-xs font-semibold tracking-wider uppercase text-[#755320]">
                          1 Month Free Bonus
                        </span>
                        <Button
                          size="sm"
                          onClick={() => onSelectScheme(0)}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-full px-4"
                        >
                          Enroll Scheme 1
                          <ArrowRight className="ml-1.5 w-3.5 h-3.5" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {/* -------- RIGHT CARD: AISHWARYA GOLD ACCUMULATED SCHEME -------- */}
                <div className="group relative rounded-2xl bg-white/95 border border-[#e3c88d] shadow-[0_12px_36px_-12px_rgba(92,62,20,0.16)] hover:shadow-[0_20px_48px_-14px_rgba(92,62,20,0.26)] hover:border-[#c89639] transition-all duration-300 flex flex-col overflow-hidden">
                  {/* Top Ornamental Ribbon Header */}
                  <div className="bg-gradient-to-r from-[#3a2010] via-[#532d14] to-[#3a2010] px-6 py-4 border-b border-[#d4a548]/50 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[#f1cb6e] text-xs">★</span>
                      <h3 className="font-royal text-sm sm:text-base md:text-lg font-bold tracking-[0.11em] text-[#fce39c] uppercase">
                        Aishwarya Gold Accumulated Scheme
                      </h3>
                    </div>
                    <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-[#f5d47a]/20 border border-[#f5d47a]/40 text-[10px] font-bold tracking-widest text-[#fce39c] uppercase">
                      Scheme 02
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-6">
                    <div>
                      {/* Highlighted Gold Weight Subheading */}
                      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#fdf3da] to-[#faf0d7] border border-[#e3c37a] mb-6">
                        <Sparkles className="w-4 h-4 text-[#9c1d26]" />
                        <span className="font-royal text-xs sm:text-sm font-bold tracking-[0.14em] text-[#452612] uppercase">
                          Daily Gold Weight Accumulation
                        </span>
                      </div>

                      {/* Bullet Highlights */}
                      <ul className="space-y-4">
                        <li className="flex items-start gap-4 p-4 rounded-xl bg-[#fcf9f1] border border-[#eedcb4]/80 hover:border-[#d4a548] transition-colors">
                          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#d9a63c] via-[#b88321] to-[#7c5311] text-white flex items-center justify-center flex-shrink-0 shadow-md ring-2 ring-[#f3d689]/70">
                            <Coins className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-body text-sm sm:text-base text-[#2b1d12] leading-relaxed">
                              Monthly amount will be converted into{" "}
                              <strong className="font-royal font-extrabold text-[#8c5a0d] tracking-wider">
                                GOLD
                              </strong>{" "}
                              at the prevailing gold rate of the day and credited to your account.
                            </p>
                          </div>
                        </li>

                        <li className="flex items-start gap-4 p-4 rounded-xl bg-gradient-to-r from-[#fff8ea] to-[#fcf2dd] border border-[#e3bf73] shadow-sm">
                          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#8c1d25] to-[#5a1016] text-[#fde08d] flex items-center justify-center flex-shrink-0 shadow-md ring-2 ring-[#e4be67]/60">
                            <Gem className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-body text-sm sm:text-base text-[#2b1d12] leading-relaxed">
                              After 11 months, use the accumulated gold amount to purchase jewellery by paying only{" "}
                              <span className="font-royal font-extrabold text-[#9c1d26] tracking-wide">
                                9% WASTAGE
                              </span>{" "}
                              with{" "}
                              <span className="font-royal font-extrabold text-[#9c1d26] tracking-wide">
                                NO MAKING CHARGES
                              </span>
                            </p>
                          </div>
                        </li>
                      </ul>
                    </div>

                    {onSelectScheme && (
                      <div className="pt-2 border-t border-[#eedcb4]/70 flex items-center justify-between gap-3">
                        <span className="text-xs font-semibold tracking-wider uppercase text-[#755320]">
                          Only 9% Wastage • 0% Making
                        </span>
                        <Button
                          size="sm"
                          onClick={() => onSelectScheme(1)}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-full px-4"
                        >
                          Enroll Scheme 2
                          <ArrowRight className="ml-1.5 w-3.5 h-3.5" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* ============================================================
                3. ROYAL SPECIAL OFFER RIBBON: FREE 2GMS SILVER COIN
            ============================================================ */}
            <div className="px-5 sm:px-8 md:px-10 pb-6 sm:pb-8 md:pb-10">
              <div className="relative rounded-2xl bg-gradient-to-r from-[#2c150c] via-[#4a1a1c] to-[#2c150c] border-2 border-[#d8ab4e] p-6 sm:p-7 md:p-8 shadow-[0_18px_45px_-12px_rgba(44,21,12,0.55)] overflow-hidden">
                {/* Ambient gold glow & filigree accent lines */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(247,208,112,0.16),transparent_68%)] pointer-events-none" />
                <div className="absolute inset-2 rounded-xl border border-[#f3d17b]/25 pointer-events-none" />

                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8">
                  {/* Left: Ornate Special Offer Crest */}
                  <div className="flex-shrink-0">
                    <div className="relative px-6 py-4 rounded-2xl bg-gradient-to-b from-[#5d2023] to-[#321012] border-2 border-[#e5ba5c] shadow-[0_8px_24px_rgba(0,0,0,0.4)] text-center">
                      <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 bg-[#3d1715]">
                        <Sparkles className="w-4 h-4 text-[#f8db8c]" />
                      </div>
                      <span className="block font-royal text-base sm:text-lg font-extrabold tracking-[0.18em] text-[#fde6a6] leading-tight uppercase">
                        Special
                      </span>
                      <span className="block font-royal text-lg sm:text-xl font-extrabold tracking-[0.22em] text-white leading-tight uppercase mt-0.5">
                        Offer
                      </span>
                    </div>
                  </div>

                  {/* Center: Registration Offer Typography */}
                  <div className="text-center flex-1 space-y-1.5">
                    <p className="font-body text-xs sm:text-sm font-semibold tracking-[0.26em] text-amber-100/90 uppercase">
                      As You Register To The Scheme
                    </p>
                    <h4 className="font-royal text-xl sm:text-2xl md:text-3xl font-extrabold tracking-[0.06em] bg-gradient-to-r from-[#fff3c4] via-[#f4c95d] to-[#fff3c4] bg-clip-text text-transparent leading-tight">
                      YOU WILL GET 2GMS SILVER COIN
                    </h4>
                    <div className="flex items-center justify-center gap-3 pt-1">
                      <span className="h-[1px] w-10 sm:w-16 bg-gradient-to-r from-transparent to-[#f3cd72]" />
                      <span className="font-display italic text-3xl sm:text-4xl md:text-[2.6rem] font-bold tracking-[0.14em] text-white drop-shadow-[0_2px_10px_rgba(244,201,93,0.45)] leading-none">
                        FREE!
                      </span>
                      <span className="h-[1px] w-10 sm:w-16 bg-gradient-to-l from-transparent to-[#f3cd72]" />
                    </div>
                    <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                      <Button
                        size="sm"
                        asChild
                        className="bg-gradient-to-r from-[#f3cf74] via-[#e2b144] to-[#f3cf74] hover:brightness-105 text-[#2c150c] font-bold rounded-full px-5 shadow-lg"
                      >
                        <a
                          href={APP_LINKS.googlePlay}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Download className="mr-1.5 w-4 h-4" />
                          Register on App
                        </a>
                      </Button>
                    </div>
                  </div>

                  {/* Right: Engraved 2g Silver Coin Emblem */}
                  <SilverCoinEmblem />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SchemeHighlightsShowcase;
