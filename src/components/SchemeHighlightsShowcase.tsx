import React from "react";
import {
  Calendar,
  Gift,
  IndianRupee,
  Coins,
  Gem,
  ShieldCheck,
  ArrowRight,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { APP_LINKS } from "@/components/AppDownloadSection";

interface SchemeHighlightsShowcaseProps {
  onSelectScheme?: (index: number) => void;
}

const MinimalSilverCoinMark: React.FC = () => (
  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border border-white/30 bg-white/[0.06] flex items-center justify-center flex-shrink-0 p-2">
    <div className="w-full h-full rounded-full border border-dashed border-accent/60 flex flex-col items-center justify-center text-center px-1.5">
      <svg
        viewBox="0 0 64 36"
        className="w-9 h-5 text-accent mb-1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M32 6 C28 14, 27 22, 32 28 C37 22, 36 14, 32 6 Z" />
        <path d="M32 28 C23 24, 17 17, 19 10 C25 13, 29 19, 32 28 Z" />
        <path d="M32 28 C41 24, 47 17, 45 10 C39 13, 35 19, 32 28 Z" />
        <path d="M32 28 C19 28, 10 23, 9 16 C16 17, 24 22, 32 28 Z" />
        <path d="M32 28 C45 28, 54 23, 55 16 C48 17, 40 22, 32 28 Z" />
      </svg>
      <span className="font-display text-xs sm:text-sm font-bold text-white leading-none">
        2 GMS
      </span>
      <span className="text-[9px] font-semibold tracking-[0.14em] text-accent uppercase mt-1 leading-none">
        Silver Coin
      </span>
      <span className="text-[7.5px] tracking-[0.12em] text-white/70 uppercase mt-0.5 leading-none">
        Lakshmi R
      </span>
    </div>
  </div>
);

const SchemeHighlightsShowcase: React.FC<SchemeHighlightsShowcaseProps> = ({
  onSelectScheme,
}) => {
  return (
    <section className="py-16 md:py-20 bg-[#f8f7f2] border-y border-border/70">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto space-y-10">
          {/* ============================================================
              1. EDITORIAL HEADER — MATCHES SITE OLIVE & WHITE THEME
          ============================================================ */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-border">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                <span className="h-[1px] w-7 bg-primary" />
                <span>Hallmark Gold Savings Plans</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl md:text-[2.75rem] font-bold text-foreground leading-[1.15] tracking-tight">
                Hallmark Jewellery at Just{" "}
                <span className="text-primary">9% – 12%</span> Wastage
              </h2>
              <p className="font-body text-sm sm:text-base text-muted-foreground leading-relaxed">
                Choose between our 11-month bonus saving plan or daily gold weight accumulation — both with zero making charges.
              </p>
            </div>

            {/* Clean Matte HUID Verification Callout */}
            <div className="inline-flex items-center gap-3.5 px-5 py-3.5 rounded-xl bg-white border border-border self-start lg:self-end">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="leading-tight">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">
                  Get HUID With Every Purchase
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  100% BIS Hallmarked Purity Guarantee
                </p>
              </div>
            </div>
          </div>

          {/* ============================================================
              2. SIDE-BY-SIDE MATTE ARCHITECTURAL SCHEME CARDS
          ============================================================ */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            {/* -------- PLAN 01: AISHWARYA LAKSHMI SCHEME -------- */}
            <article className="bg-white rounded-2xl border border-border hover:border-primary/40 transition-colors duration-200 flex flex-col justify-between overflow-hidden">
              <div>
                {/* Subtle Matte Olive Accent Rule */}
                <div className="h-1 w-full bg-primary" />

                <div className="p-6 sm:p-8 space-y-6">
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        Plan 01 • 11 Month Saving Scheme
                      </span>
                      <h3 className="font-display text-2xl sm:text-[1.65rem] font-bold text-foreground mt-1.5 leading-snug">
                        Aishwarya Lakshmi Scheme
                      </h3>
                    </div>
                    <span className="shrink-0 px-3 py-1 rounded-md bg-primary/10 text-primary text-[11px] font-semibold tracking-wide">
                      12th Month Bonus
                    </span>
                  </div>

                  {/* Clean Flat Metric Strip */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-[#f8f7f2] border border-border/80 px-4 py-3.5">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                        Monthly Start
                      </p>
                      <p className="font-display text-2xl font-bold text-primary mt-0.5">
                        ₹1,000+
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#f8f7f2] border border-border/80 px-4 py-3.5">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                        Wastage &amp; Making
                      </p>
                      <p className="font-display text-2xl font-bold text-primary mt-0.5">
                        12% <span className="font-body text-xs font-medium text-muted-foreground">/ 0% Making</span>
                      </p>
                    </div>
                  </div>

                  {/* Clean Feature List */}
                  <ul className="divide-y divide-border/70 border-t border-border/70">
                    <li className="flex items-start gap-3.5 py-4">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <p className="font-body text-sm sm:text-[15px] text-foreground leading-relaxed">
                        An <strong className="font-semibold text-primary">11-month saving scheme</strong> — pay{" "}
                        <strong className="font-semibold text-foreground">₹1,000 or more</strong> every month.
                      </p>
                    </li>

                    <li className="flex items-start gap-3.5 py-4">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Gift className="w-4 h-4" />
                      </div>
                      <p className="font-body text-sm sm:text-[15px] text-foreground leading-relaxed">
                        After completing 11 regular monthly instalments, receive the{" "}
                        <strong className="font-semibold text-primary">12th month BONUS</strong> free.
                      </p>
                    </li>

                    <li className="flex items-start gap-3.5 pt-4">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                        <IndianRupee className="w-4 h-4" />
                      </div>
                      <p className="font-body text-sm sm:text-[15px] text-foreground leading-relaxed">
                        Purchase jewellery by paying only{" "}
                        <strong className="font-semibold text-primary">12% wastage</strong> with{" "}
                        <strong className="font-semibold text-primary">no making charges</strong>.
                      </p>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Flat Matte Action Bar */}
              <div className="px-6 sm:px-8 py-5 bg-[#faf9f5] border-t border-border/80 flex flex-wrap items-center gap-3">
                {onSelectScheme && (
                  <Button
                    type="button"
                    onClick={() => onSelectScheme(0)}
                    className="flex-1 sm:flex-none bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg shadow-none font-medium px-5"
                  >
                    Enroll in Scheme 1
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  asChild
                  className="flex-1 sm:flex-none bg-white border-border hover:border-primary hover:bg-primary/5 text-foreground hover:text-primary rounded-lg shadow-none font-medium px-4"
                >
                  <a
                    href={APP_LINKS.googlePlay}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Download className="mr-2 w-4 h-4" />
                    Download App
                  </a>
                </Button>
              </div>
            </article>

            {/* -------- PLAN 02: AISHWARYA GOLD ACCUMULATED SCHEME -------- */}
            <article className="bg-white rounded-2xl border border-border hover:border-primary/40 transition-colors duration-200 flex flex-col justify-between overflow-hidden">
              <div>
                {/* Subtle Matte Olive Accent Rule */}
                <div className="h-1 w-full bg-primary" />

                <div className="p-6 sm:p-8 space-y-6">
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        Plan 02 • Weight Accumulation Plan
                      </span>
                      <h3 className="font-display text-2xl sm:text-[1.65rem] font-bold text-foreground mt-1.5 leading-snug">
                        Aishwarya Gold Accumulated Scheme
                      </h3>
                    </div>
                    <span className="shrink-0 px-3 py-1 rounded-md bg-primary text-primary-foreground text-[11px] font-semibold tracking-wide">
                      Only 9% Wastage
                    </span>
                  </div>

                  {/* Clean Flat Metric Strip */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-[#f8f7f2] border border-border/80 px-4 py-3.5">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                        Gold Credit
                      </p>
                      <p className="font-display text-2xl font-bold text-primary mt-0.5">
                        Daily Rate
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#f8f7f2] border border-border/80 px-4 py-3.5">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                        Wastage &amp; Making
                      </p>
                      <p className="font-display text-2xl font-bold text-primary mt-0.5">
                        9% <span className="font-body text-xs font-medium text-muted-foreground">/ 0% Making</span>
                      </p>
                    </div>
                  </div>

                  {/* Clean Feature List */}
                  <ul className="divide-y divide-border/70 border-t border-border/70">
                    <li className="flex items-start gap-3.5 py-4">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Coins className="w-4 h-4" />
                      </div>
                      <p className="font-body text-sm sm:text-[15px] text-foreground leading-relaxed">
                        Your monthly amount is converted into{" "}
                        <strong className="font-semibold text-primary">GOLD</strong> at the prevailing gold rate of the day and credited directly to your account.
                      </p>
                    </li>

                    <li className="flex items-start gap-3.5 py-4">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Gem className="w-4 h-4" />
                      </div>
                      <p className="font-body text-sm sm:text-[15px] text-foreground leading-relaxed">
                        After 11 months, use the accumulated gold amount to purchase jewellery by paying only{" "}
                        <strong className="font-semibold text-primary">9% wastage</strong> with{" "}
                        <strong className="font-semibold text-primary">no making charges</strong>.
                      </p>
                    </li>

                    <li className="flex items-start gap-3.5 pt-4">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <p className="font-body text-sm sm:text-[15px] text-foreground leading-relaxed">
                        Protected against future gold rate increases with{" "}
                        <strong className="font-semibold text-foreground">100% HUID BIS hallmarked</strong> jewellery.
                      </p>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Flat Matte Action Bar */}
              <div className="px-6 sm:px-8 py-5 bg-[#faf9f5] border-t border-border/80 flex flex-wrap items-center gap-3">
                {onSelectScheme && (
                  <Button
                    type="button"
                    onClick={() => onSelectScheme(1)}
                    className="flex-1 sm:flex-none bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg shadow-none font-medium px-5"
                  >
                    Enroll in Scheme 2
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  asChild
                  className="flex-1 sm:flex-none bg-white border-border hover:border-primary hover:bg-primary/5 text-foreground hover:text-primary rounded-lg shadow-none font-medium px-4"
                >
                  <a
                    href={APP_LINKS.googlePlay}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Download className="mr-2 w-4 h-4" />
                    Download App
                  </a>
                </Button>
              </div>
            </article>
          </div>

          {/* ============================================================
              3. MATTE OLIVE REGISTRATION OFFER STRIP (2GMS SILVER COIN FREE)
          ============================================================ */}
          <div className="rounded-2xl bg-primary text-primary-foreground p-6 sm:p-8 md:p-10 border border-primary">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8">
              <div className="flex flex-col sm:flex-row items-center sm:items-center gap-5 sm:gap-7 text-center sm:text-left">
                <MinimalSilverCoinMark />
                <div className="space-y-2 max-w-xl">
                  <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
                    <span>Special Offer</span>
                    <span className="text-white/40">•</span>
                    <span className="text-white/85">As You Register To The Scheme</span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl md:text-[2.1rem] font-bold text-white leading-tight">
                    You Will Get <span className="text-accent">2gms Silver Coin</span> Free!
                  </h3>
                  <p className="font-body text-sm text-white/80 leading-relaxed">
                    Receive a complimentary 2 grams 999 fine silver coin from Lakshmi R Golds Palace upon scheme registration.
                  </p>
                </div>
              </div>

              {/* Clean Flat Matte White CTA (Zero Gloss) */}
              <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 w-full md:w-auto shrink-0">
                <Button
                  type="button"
                  asChild
                  className="bg-white hover:bg-[#f3f1e8] text-primary rounded-lg shadow-none font-semibold px-6 h-11"
                >
                  <a
                    href={APP_LINKS.googlePlay}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Download className="mr-2 w-4 h-4" />
                    Register via App
                  </a>
                </Button>
                {onSelectScheme && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onSelectScheme(0)}
                    className="bg-transparent border-white/35 text-white hover:bg-white/10 hover:text-white rounded-lg shadow-none font-medium px-6 h-11"
                  >
                    Enquire Online
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SchemeHighlightsShowcase;
