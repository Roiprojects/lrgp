// Force rebuild - synced from GitHub
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BannerSlider from "@/components/BannerSlider";
import Hero from "@/components/Hero";
import About from "@/components/About";
import FeaturedProducts from "@/components/FeaturedProducts";
import NewArrivals from "@/components/NewArrivals";
import Collections from "@/components/Collections";
import SareeCollections from "@/components/SareeCollections";
import SilverCollections from "@/components/SilverCollections";
import FashionCollections from "@/components/FashionCollections";
import WhyChooseUs from "@/components/WhyChooseUs";
import Testimonials from "@/components/Testimonials";
import VisitStore from "@/components/VisitStore";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import ChatGPTWidget from "@/components/ChatGPTWidget";
import MobileLayout from "@/components/mobile/MobileLayout";
import MobileHero from "@/components/mobile/MobileHero";
import MobileCategoryGrid from "@/components/mobile/MobileCategoryGrid";
import MobileCollections from "@/components/mobile/MobileCollections";
import MobileSareeCollections from "@/components/mobile/MobileSareeCollections";
import MobileSilverCollections from "@/components/mobile/MobileSilverCollections";
import MobileFashionCollections from "@/components/mobile/MobileFashionCollections";
import MobileHeritage from "@/components/mobile/MobileHeritage";
import MobileAbout from "@/components/mobile/MobileAbout";
import MobileWhyChooseUs from "@/components/mobile/MobileWhyChooseUs";
import MobileTestimonials from "@/components/mobile/MobileTestimonials";
import MobileVisitStore from "@/components/mobile/MobileVisitStore";
import { AppDownloadSection } from "@/components/AppDownloadSection";
import { useIsMobile } from "@/hooks/use-mobile";

const Index = () => {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <MobileLayout>
        <div className="space-y-0">
          <MobileHero />
          <MobileHeritage />
          <MobileAbout />
          <MobileCategoryGrid />
          <MobileCollections />
          <MobileSareeCollections />
          <MobileSilverCollections />
          <MobileFashionCollections />
          <MobileWhyChooseUs />
          <MobileTestimonials />
          <AppDownloadSection />
          <MobileVisitStore />
        </div>
      </MobileLayout>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <BannerSlider />
        <Hero />
        <FeaturedProducts />
        <About />
        <NewArrivals />
        <Collections />
        <SareeCollections />
        <SilverCollections />
        <FashionCollections />
        <WhyChooseUs />
        <Testimonials />
        <AppDownloadSection />
        <VisitStore />
      </main>
      <Footer />
      <WhatsAppFloat />
      <ChatGPTWidget />
    </div>
  );
};

export default Index;
