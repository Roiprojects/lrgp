import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileLayout from "@/components/mobile/MobileLayout";
import { useIsPhone } from "@/hooks/use-mobile";
import { Quote, Award, Heart, Users } from "lucide-react";
import founderImage from "@/assets/new-founder-banner.jpg";
import logoImage from "@/assets/logo-lrgp.png";

// Shared founder story content. Strings prefixed with "**" render as bold standalone lines.
const founderStory: Array<{ type: "p" | "bold-line"; text: string; emphasis?: boolean }> = [
  { type: "p", text: "There are jewellers who inherit a business." },
  { type: "p", text: "Then there are jewellers who inherit a craft." },
  {
    type: "p",
    text: "Lakshmi R Gold Palace  was founded by a man who inherited neither wealth nor privilege, but something far more enduring—the timeless art of jewellery making.",
  },
  {
    type: "p",
    text: "Mr. K. P. Nanjundi, born Kullachar Nanjundachar in Bengaluru, belongs to the proud Vishwakarma community, a community whose history is inseparable from the story of Indian craftsmanship. Revered as the descendants of Lord Vishwakarma, the divine architect and celestial craftsman, generations of Vishwakarma artisans have devoted their lives to creating temples, sculptures, metalwork and exquisite jewellery that have become part of India's cultural heritage.",
  },
  {
    type: "p",
    text: "Within the Vishwakarma tradition, craftsmanship is not simply taught—it is lived. Knowledge is passed from the steady hands of one generation to the eager hands of the next. Every technique is earned through patience, discipline and years of practice. Every ornament reflects not only artistic skill but also the honour and responsibility of the craftsman who creates it.",
  },
  {
    type: "p",
    text: "It was within this proud tradition that Mr. Nanjundi first learned the art of jewellery making from his father, a respected goldsmith. Long before he became an entrepreneur, he understood that the true value of a jeweller is never measured by the weight of gold he sells, but by the trust he earns from every customer.",
  },
  { type: "p", text: "Life, however, had different plans." },
  {
    type: "p",
    text: "The untimely loss of his father brought responsibilities that few young men are ever asked to shoulder. While continuing his education, Mr. Nanjundi worked tirelessly to support his family, determined that hardship would never define his future. There were years of struggle, sacrifice and perseverance, but he never allowed life's challenges to diminish his belief in honest work or his passion for the craft he had inherited.",
  },
  {
    type: "p",
    text: "Those years shaped the principles that continue to guide Lakshmi R Gold Palace  today—that quality must never be compromised, trust must never be broken, and every customer deserves to be treated with honesty and respect.",
  },
  {
    type: "p",
    text: "Driven by these values, Mr. Nanjundi established Lakshmi R Gold Palace  with a vision that was simple yet profound: to create a jewellery house where every family could purchase with complete confidence, knowing that every ornament reflected genuine craftsmanship, transparent pricing and uncompromising quality.",
  },
  {
    type: "p",
    text: "What began as the dream of a young Vishwakarma craftsman has grown into one of Karnataka's respected jewellery brands. Today, Lakshmi R Gold Palace  proudly serves thousands of families through its jewellery and silk showrooms, becoming a trusted part of weddings, celebrations and life's most treasured moments.",
  },
  { type: "p", text: "Yet, success has never distanced Mr. Nanjundi from his roots." },
  {
    type: "p",
    text: "His journey has always been about preserving the heritage that shaped him. As the State President of the Akhila Karnataka Vishwakarma Mahasabha, he has dedicated himself to the welfare, education and empowerment of the Vishwakarma community, working to ensure that its rich traditions continue to inspire future generations of artisans.",
  },
  {
    type: "p",
    text: "His commitment to society also led him into public service, where he had the privilege of serving as a Member of the Karnataka Legislative Council from 2018 to 2024. Throughout his public life, he remained guided by the same principles that built his business—integrity, responsibility and service to the community.",
  },
  { type: "p", text: "Today, every Lakshmi R Gold Palace  showroom carries forward more than a business." },
  { type: "p", text: "It carries forward a tradition." },
  { type: "p", text: "A tradition shaped by generations of Vishwakarma craftsmen." },
  { type: "p", text: "A tradition strengthened through perseverance and honest work." },
  { type: "p", text: "A tradition built upon a simple belief that has never changed—" },
  { type: "bold-line", text: "Gold is precious." },
  { type: "bold-line", text: "Craftsmanship is priceless." },
  { type: "bold-line", text: "But above all, trust is the greatest treasure a jeweller can ever earn." },
  { type: "p", text: "That belief lives in every ornament we create." },
  { type: "p", text: "It lives in every promise we make." },
  { type: "p", text: "And it will continue to guide Lakshmi R Gold Palace  for generations to come." },
];

// Render a paragraph with selected phrases bolded for emphasis.
const emphasisTerms = [
  "Lakshmi R Gold Palace ",
  "Lakshmi R Gold Palace ",
  "Mr. K. P. Nanjundi",
  "Kullachar Nanjundachar",
  "Vishwakarma community",
  "Lord Vishwakarma",
  "State President of the Akhila Karnataka Vishwakarma Mahasabha",
  "Member of the Karnataka Legislative Council from 2018 to 2024",
];

const renderEmphasized = (text: string) => {
  // Sort by length desc so longer phrases match first.
  const terms = [...emphasisTerms].sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  const parts = text.split(pattern);
  return parts.map((part, i) =>
    terms.includes(part) ? (
      <strong key={i} className="font-semibold text-primary">
        {part}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    )
  );
};

const StoryContent = ({ size = "desktop" }: { size?: "desktop" | "mobile" }) => {
  const pClass =
    size === "desktop"
      ? "text-base md:text-lg text-foreground/80 leading-relaxed"
      : "text-sm text-muted-foreground leading-relaxed";
  const boldClass =
    size === "desktop"
      ? "text-lg md:text-xl font-display font-bold text-primary text-center"
      : "text-base font-display font-bold text-primary text-center";

  return (
    <div className={size === "desktop" ? "space-y-5" : "space-y-3"}>
      {founderStory.map((block, idx) =>
        block.type === "bold-line" ? (
          <p key={idx} className={boldClass}>
            {block.text}
          </p>
        ) : (
          <p key={idx} className={pClass}>
            {renderEmphasized(block.text)}
          </p>
        )
      )}
    </div>
  );
};

const OurFounder = () => {
  const isPhone = useIsPhone();

  if (isPhone) {
    return (
      <MobileLayout>
        <div className="px-4 py-6">
          <div className="text-center mb-6">
            <h1 className="font-display text-2xl font-bold text-primary mb-2">Our Founder</h1>
            <p className="text-sm text-muted-foreground italic">
              A Legacy Crafted by Hand. A Reputation Earned by Trust.
            </p>
          </div>

          {/* Founder Profile */}
          <div className="bg-background border border-border rounded-lg p-5 shadow-sm mb-6">
            <div className="text-center">
              <div className="w-28 h-28 mx-auto mb-3 bg-primary/5 rounded-full overflow-hidden">
                <img src={logoImage} alt="Mr. K. P. Nanjundi" className="w-full h-full object-cover" decoding="async" />
              </div>
              <h2 className="font-display text-xl font-bold text-primary mb-1">Mr. K. P. Nanjundi</h2>
              <p className="text-xs text-muted-foreground">Founder, Lakshmi R Gold Palace </p>
            </div>
          </div>

          {/* Story */}
          <div className="bg-background border border-border rounded-lg p-5 shadow-sm">
            <StoryContent size="mobile" />
          </div>
        </div>
      </MobileLayout>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="w-full">
        {/* Hero Section */}
        <section className="relative bg-gradient-primary text-white overflow-hidden min-h-[320px] md:min-h-[420px] lg:min-h-[520px]">
          <div className="absolute inset-0">
            <img src={founderImage} alt="Our Founder" className="w-full h-full object-cover object-center" fetchpriority="high" decoding="async" />
            <div className="absolute inset-0 bg-primary/80"></div>
          </div>
          <div className="container mx-auto px-4 relative z-10 py-16 md:py-24">
            <div className="max-w-4xl text-left">
              <h1 className="font-display text-3xl md:text-5xl lg:text-6xl font-bold mb-6">Our Founder</h1>
              <p className="text-lg md:text-xl opacity-90 leading-relaxed italic">
                A Legacy Crafted by Hand. A Reputation Earned by Trust.
              </p>
            </div>
          </div>
        </section>

        {/* Founder Introduction */}
        <section className="py-16 md:py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="grid md:grid-cols-5 gap-12 items-start">
                <div className="md:col-span-2 md:sticky md:top-24">
                  <div className="bg-gradient-subtle rounded-lg p-8 shadow-elegant">
                    <div className="aspect-[3/4] bg-primary/5 rounded-lg overflow-hidden mb-6">
                      <img src={logoImage} alt="Mr. K. P. Nanjundi - Founder" className="w-full h-full object-cover" decoding="async" />
                    </div>
                    <div className="text-center">
                      <h3 className="font-display text-xl font-bold text-primary mb-1">Mr. K. P. Nanjundi</h3>
                      <p className="text-foreground/70 text-sm">Founder &amp; Visionary</p>
                      <p className="text-foreground/60 text-xs mt-1">Lakshmi R Gold Palace </p>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-3 animate-fade-in">
                  <h2 className="font-display text-2xl md:text-3xl font-bold text-primary mb-8 leading-tight">
                    A Legacy Crafted by Hand.
                    <span className="block">A Reputation Earned by Trust.</span>
                  </h2>
                  <StoryContent size="desktop" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Founding Principles */}
        <section className="py-16 md:py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-12">
                <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-4">
                  Founding Principles
                </h2>
                <p className="text-lg text-foreground/70 max-w-2xl mx-auto">
                  The values that continue to guide Lakshmi R Gold Palace 
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {[
                  { icon: Heart, title: "Customer Devotion", text: "Every family treated with honesty, respect and the warmth of trusted relationships." },
                  { icon: Award, title: "Uncompromising Quality", text: "Genuine craftsmanship, transparent pricing and ornaments worthy of generations." },
                  { icon: Users, title: "Generational Trust", text: "A jeweller's greatest treasure—the trust earned from every customer, every day." },
                ].map(({ icon: Icon, title, text }) => (
                  <div key={title} className="text-center group">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-6 group-hover:bg-primary transition-all duration-300">
                      <Icon className="h-8 w-8 text-primary group-hover:text-white transition-colors" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-primary mb-3">{title}</h3>
                    <p className="text-foreground/70 leading-relaxed">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Legacy Continues */}
        <section className="py-16 md:py-20 bg-primary text-white">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <Quote className="h-10 w-10 mx-auto mb-6 opacity-80" />
              <h2 className="font-display text-2xl md:text-3xl font-bold mb-6 leading-relaxed">
                Gold is precious. Craftsmanship is priceless.
                <span className="block mt-2">
                  But above all, trust is the greatest treasure a jeweller can ever earn.
                </span>
              </h2>
              <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
                <a href="/about" className="bg-white text-primary px-8 py-3 rounded-lg font-semibold hover:bg-white/90 transition-all duration-300 inline-block">
                  Learn About Our Heritage
                </a>
                <a href="/contact" className="border border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-primary transition-all duration-300 inline-block">
                  Visit Our Store
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default OurFounder;
