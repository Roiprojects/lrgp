import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Facebook, 
  Instagram, 
  Twitter, 
  MapPin, 
  Phone, 
  Mail, 
  Clock,
  Heart,
  Sparkles,
  ArrowRight,
  Send
} from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useNavigate } from "react-router-dom";
import { GooglePlayButton, AppStoreButton } from "@/components/AppDownloadSection";

const Footer = () => {
  const navigate = useNavigate();
  const { settings } = useSiteSettings();
  const quickLinks = [
    { name: "About Us", href: "#" },
    { name: "Our Story", href: "#" },
    { name: "Collections", href: "#" },
    { name: "Custom Jewelry", href: "#" },
    { name: "Store Locator", href: "#" },
  ];

  const policies = [
    { name: "Terms & Conditions", href: "/terms" },
    { name: "Size Guide", href: "/size-guide" },
  ];

  const socialLinks = [
    { name: "Facebook", icon: Facebook, href: settings.facebook_url || "#" },
    { name: "Instagram", icon: Instagram, href: settings.instagram_url || "https://www.instagram.com/lakshmirgoldpalace" },
    { name: "Twitter", icon: Twitter, href: settings.twitter_url || "#" },
  ];

  return (
    <footer className="bg-gradient-to-br from-primary via-primary-glow to-secondary text-primary-foreground relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-20 h-20 bg-accent rounded-full animate-float"></div>
        <div className="absolute bottom-20 right-20 w-16 h-16 bg-accent rounded-full animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/4 w-12 h-12 bg-accent rounded-full animate-float" style={{ animationDelay: '4s' }}></div>
        <div className="absolute bottom-10 left-1/2 w-8 h-8 bg-accent rounded-full animate-float" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* Newsletter Section */}
      <div className="border-b border-white/20 relative z-10">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto text-center animate-slide-up">
            <div className="flex items-center justify-center mb-6">
              <Sparkles className="h-8 w-8 text-accent mr-3 animate-spin" style={{ animationDuration: '3s' }} />
              <h3 className="text-3xl md:text-4xl font-display font-bold">
                Stay Connected
              </h3>
              <Sparkles className="h-8 w-8 text-accent ml-3 animate-spin" style={{ animationDuration: '3s', animationDirection: 'reverse' }} />
            </div>
            
            <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
              Be the first to know about our latest collections, exclusive offers, and jewelry care tips.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <Input
                type="email"
                placeholder="Enter your email address"
                className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:bg-white/20 transition-all duration-300 flex-1"
              />
              <Button 
                className="bg-accent hover:bg-accent/90 text-primary font-semibold px-6 whitespace-nowrap group transition-all duration-300 hover:scale-105"
              >
                Subscribe
                <Send className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
              </Button>
            </div>

            <div className="flex items-center justify-center gap-4 mt-8">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-accent flex items-center justify-center transition-all duration-300 hover:scale-110"
                >
                  <social.icon className="h-5 w-5 text-white" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-16 relative z-10">
        <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-12">
          {/* Company Info */}
          <div className="lg:col-span-1 animate-slide-left">
            <div className="flex items-center mb-6">
              <Heart className="h-8 w-8 text-accent mr-3 animate-pulse" />
              <h4 className="text-2xl font-display font-bold">Lakshmi R Golds Palace&nbsp;</h4>
            </div>
            
            <p className="text-primary-foreground/80 mb-6 leading-relaxed">
              Three generations of trust, craftsmanship, and excellence in fine jewelry. 
              Creating timeless pieces that celebrate life's precious moments.
            </p>
            
            <div className="space-y-4">
              <div className="flex items-center group">
                <MapPin className="h-5 w-5 text-accent mr-3 group-hover:scale-110 transition-transform duration-300" />
                <span className="text-sm">H.O. : #475, 6th Cross, Sampige Road, Malleshwaram, Bangalore - 560 003</span>
              </div>
              
              <div className="flex items-start group">
                <Phone className="h-5 w-5 text-accent mr-3 mt-0.5 group-hover:scale-110 transition-transform duration-300" />
                <div className="flex flex-col text-sm space-y-1">
                  <a href="tel:08364254131" className="hover:text-accent transition-colors">08364254131 - Malleshwaram</a>
                  <a href="tel:08023560129" className="hover:text-accent transition-colors">08023560129 - Hubli / Dharwad</a>
                  <a href="tel:08041552030" className="hover:text-accent transition-colors">08041552030 - Ramanagara</a>
                </div>
              </div>
              
              <div className="flex items-center group">
                <Mail className="h-5 w-5 text-accent mr-3 group-hover:scale-110 transition-transform duration-300" />
                <a href="mailto:lakshmirgp25@gmail.com" className="text-sm hover:text-accent transition-colors">
                  lakshmirgp25@gmail.com
                </a>
              </div>
              
              <div className="flex items-center group">
                <Clock className="h-5 w-5 text-accent mr-3 group-hover:scale-110 transition-transform duration-300" />
                <span className="text-sm">Mon - Sun: 10:00 AM - 8:30 PM</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <h4 className="text-xl font-display font-semibold mb-6 relative">
              Quick Links
              <div className="absolute -bottom-2 left-0 w-12 h-0.5 bg-accent"></div>
            </h4>
            
            <ul className="space-y-3">
              {quickLinks.map((link, index) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-primary-foreground/80 hover:text-accent transition-all duration-300 flex items-center group"
                  >
                    <ArrowRight className="h-4 w-4 mr-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
                    <span className="group-hover:translate-x-2 transition-transform duration-300">
                      {link.name}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies */}
          <div className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <h4 className="text-xl font-display font-semibold mb-6 relative">
              Policies & Support
              <div className="absolute -bottom-2 left-0 w-12 h-0.5 bg-accent"></div>
            </h4>
            
            <ul className="space-y-3">
              {policies.map((policy, index) => (
                <li key={policy.name}>
                  <a
                    href={policy.href}
                    className="text-primary-foreground/80 hover:text-accent transition-all duration-300 flex items-center group"
                  >
                    <ArrowRight className="h-4 w-4 mr-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
                    <span className="group-hover:translate-x-2 transition-transform duration-300">
                      {policy.name}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Social Media & Contact */}
          <div className="animate-slide-right">
            <h4 className="text-xl font-display font-semibold mb-6 relative">
              Connect With Us
              <div className="absolute -bottom-2 left-0 w-12 h-0.5 bg-accent"></div>
            </h4>
            
            <p className="text-primary-foreground/80 mb-6">
              Follow us on social media for the latest updates, styling tips, and exclusive previews.
            </p>
            
            <div className="flex space-x-4 mb-8">
              {socialLinks.map((social, index) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-12 h-12 bg-white/10 hover:bg-accent hover:text-primary rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 group backdrop-blur-sm"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <social.icon className="h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
                </a>
              ))}
            </div>

            {/* Mobile App Download */}
            <div className="mb-6 p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <h5 className="font-display font-semibold mb-1 text-sm text-white flex items-center gap-2">
                Download Our Mobile App
              </h5>
              <p className="text-xs text-primary-foreground/75 mb-3 leading-relaxed">
                Check live rates & schemes on Android and iOS.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <GooglePlayButton size="sm" className="w-full sm:w-auto justify-center" />
                <AppStoreButton size="sm" className="w-full sm:w-auto justify-center" />
              </div>
            </div>

            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <h5 className="font-display font-semibold mb-3 text-lg">Visit Our Showroom</h5>
              <p className="text-sm text-primary-foreground/80 mb-5 leading-relaxed">
                Experience our collections in person and enjoy personalized service from our jewelry experts.
              </p>
              <button
                onClick={() => navigate('/store-locator')}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold text-white cursor-pointer transition-all duration-300 hover:shadow-[0_0_20px_rgba(212,175,55,0.5)] hover:scale-105"
                style={{ backgroundColor: '#D4AF37' }}
              >
                <MapPin className="h-4 w-4" />
                Visit Our Store
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/20 py-6 relative z-10">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center space-x-2 animate-fade-up">
              <span className="text-sm text-primary-foreground/80">
                © 2024 Lakshmi R Golds Palace&nbsp;. All rights reserved.
              </span>
              <Heart className="h-4 w-4 text-accent animate-pulse" />
            </div>
            
            <div className="flex space-x-6 text-sm animate-fade-up">
              <a href="/privacy" className="text-primary-foreground/80 hover:text-accent transition-colors duration-300">
                Privacy Policy
              </a>
              <a href="/terms" className="text-primary-foreground/80 hover:text-accent transition-colors duration-300">
                Terms of Service
              </a>
              <a href="/shipping-policy" className="text-primary-foreground/80 hover:text-accent transition-colors duration-300">
                Shipping Policy
              </a>
              <a href="/return-policy" className="text-primary-foreground/80 hover:text-accent transition-colors duration-300">
                Return Policy
              </a>
              <a href="/size-guide" className="text-primary-foreground/80 hover:text-accent transition-colors duration-300">
                Size Guide
              </a>
              <a href="/sitemap" className="text-primary-foreground/80 hover:text-accent transition-colors duration-300">
                Sitemap
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;