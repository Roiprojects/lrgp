import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageBanner from "@/components/PageBanner";
import MobileLayout from "@/components/mobile/MobileLayout";
import { useIsPhone } from "@/hooks/use-mobile";
import { MapPin, Phone, Mail, Clock, Send, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import contactImage from "@/assets/contact-banner.jpg";
import shopStorefront from "@/assets/shop-storefront.png.asset.json";
import { AppDownloadSection, GooglePlayButton, AppStoreButton } from "@/components/AppDownloadSection";

const Contact = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Save enquiry to database
      const { error } = await supabase
        .from('enquiries')
        .insert([
          {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            message: `[CONTACT ENQUIRY] ${formData.message}`,
            product_name: formData.subject || 'Contact Form Enquiry',
            status: 'new'
          }
        ]);

      if (error) throw error;

      toast({
        title: "Thank you for your enquiry!",
        description: "We'll get back to you within 24 hours.",
      });

      // Reset form
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      });
    } catch (error) {
      console.error('Error submitting enquiry:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to submit enquiry. Please try again.",
      });
    }
  };

  const contactInfo = [
    {
      icon: MapPin,
      title: "Main Store Address",
      details: ["H.O. : #475, 6th Cross", "Sampige Road, Malleshwaram", "Bangalore - 560 003"]
    },
    {
      icon: Phone,
      title: "Phone Numbers",
      details: ["08364254131", "08023560129", "+91 81053 93504 WhatsApp number"]
    },
    {
      icon: Mail,
      title: "Email Addresses",
      details: ["lakshmirgp25@gmail.com"]
    },
    {
      icon: Clock,
      title: "Business Hours",
      details: ["Mon - Sun: 10:00 AM - 8:30 PM"]
    }
  ];

  const isPhone = useIsPhone();

  if (isPhone) {
    return (
      <MobileLayout>
        <div className="space-y-0">
          {/* Mobile Contact Content */}
          <div className="px-4 py-6">
            <div className="text-center mb-8">
              <h1 className="font-display text-2xl font-bold text-primary mb-2">
                Contact Us
              </h1>
              <p className="text-muted-foreground">
                Get in touch with us for any enquiries
              </p>
            </div>

            {/* Quick Contact Cards */}
            <div className="grid gap-4 mb-8">
              {contactInfo.map((info, index) => (
                <div key={index} className="bg-background border border-border rounded-lg p-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="inline-flex items-center justify-center w-10 h-10 bg-primary/10 rounded-full flex-shrink-0">
                      <info.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-primary text-sm mb-1">{info.title}</h3>
                      <div className="space-y-1">
                        {info.details.map((detail, idx) => (
                          <p key={idx} className="text-xs text-muted-foreground">{detail}</p>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Contact Form */}
            <div className="bg-background border border-border rounded-lg p-6 shadow-sm">
              <h3 className="font-display text-lg font-bold text-primary mb-4">
                Send us a Message
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1">
                    Full Name *
                  </label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter your full name"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-1">
                    Phone Number *
                  </label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Enter your phone number"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1">
                    Email Address *
                  </label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Enter your email address"
                  />
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-foreground mb-1">
                    Subject
                  </label>
                  <Input
                    id="subject"
                    name="subject"
                    type="text"
                    value={formData.subject}
                    onChange={handleInputChange}
                    placeholder="What's this about?"
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-foreground mb-1">
                    Message *
                  </label>
                  <Textarea
                    id="message"
                    name="message"
                    required
                    value={formData.message}
                    onChange={handleInputChange}
                    placeholder="Tell us how we can help you..."
                    className="min-h-[100px]"
                  />
                </div>

                <Button type="submit" className="w-full">
                  <Send className="h-4 w-4 mr-2" />
                  Send Message
                </Button>
              </form>
            </div>

            {/* Quick Actions */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.open('tel:08364254131', '_self')}
                className="text-xs"
              >
                <Phone className="h-3 w-3 mr-1" />
                Call Us
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.open('https://wa.me/918105393504', '_blank')}
                className="text-xs"
              >
                <Phone className="h-3 w-3 mr-1" />
                WhatsApp
              </Button>
            </div>

            {/* Mobile App Download Card */}
            <div className="mt-6">
              <AppDownloadSection 
                variant="card" 
                title="Get Our Mobile App"
                subtitle="Download the official Lakshmi Gold Palace app to check live gold rates, explore our jewelry, and manage your gold savings schemes."
              />
            </div>

            {/* Videos */}
            <div className="mt-6 grid grid-cols-1 gap-4">
              {['mPFNCX3hYtQ', 'WGPrV1-mAkw'].map((id) => (
                <div key={id} className="rounded-lg overflow-hidden shadow-sm border border-border bg-background">
                  <div className="relative w-full aspect-video">
                    <iframe
                      src={`https://www.youtube.com/embed/${id}`}
                      title={`YouTube video ${id}`}
                      className="absolute inset-0 w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      loading="lazy"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Shop Storefront Image */}
            <div className="mt-6 rounded-lg overflow-hidden shadow-sm border border-border">
              <img
                src={shopStorefront.url}
                alt="Lakshmi R Gold Palace  Storefront"
                className="w-full h-auto object-cover"
                loading="lazy"
              />
            </div>

            {/* Visit Our Main Store - Map */}
            <div className="mt-6">
              <h3 className="font-display text-lg font-bold text-primary mb-3 text-center">
                Visit Our Main Store
              </h3>
              <div className="rounded-lg overflow-hidden shadow-sm border border-border bg-background">
                <div className="relative w-full aspect-[4/3]">
                  <iframe
                    title="Lakshmi R Gold Palace  - Main Store Location"
                    src="https://www.google.com/maps?q=475+6th+Cross+Sampige+Road+Malleshwaram+Bangalore+560003&output=embed"
                    className="absolute inset-0 w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
                <div className="p-4 space-y-3">
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      H.O. : #475, 6th Cross, Sampige Road, Malleshwaram, Bangalore - 560 003
                    </p>
                  </div>
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() =>
                      window.open(
                        'https://www.google.com/maps/search/?api=1&query=475+6th+Cross+Sampige+Road+Malleshwaram+Bangalore+560003',
                        '_blank'
                      )
                    }
                  >
                    <MapPin className="h-4 w-4 mr-2" />
                    Get Directions
                  </Button>
                </div>
              </div>
            </div>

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
        <PageBanner
          pageLocation="contact"
          fallbackImage={contactImage}
          fallbackTitle="Contact Us"
          fallbackSubtitle="Get in touch with us for any enquiries, consultations, or to schedule a visit"
        />

        {/* Contact Information & Form */}
        <section className="py-16 md:py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="grid lg:grid-cols-2 gap-12">
                {/* Contact Information */}
                <div>
                  <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-8">
                    Get in Touch
                  </h2>
                  <p className="text-lg text-foreground/70 mb-8 leading-relaxed">
                    We're here to help you with all your jewelry needs. Whether you're looking for 
                    custom designs, have questions about our schemes, or want to schedule a consultation, 
                    we'd love to hear from you.
                  </p>

                  <div className="space-y-6">
                    {contactInfo.map((info, index) => (
                      <div key={index} className="flex items-start gap-4">
                        <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full flex-shrink-0">
                          <info.icon className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-primary mb-2">{info.title}</h3>
                          <div className="space-y-1">
                            {info.details.map((detail, idx) => (
                              <p key={idx} className="text-foreground/70">{detail}</p>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Quick Actions */}
                  <div className="mt-8 space-y-4">
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => window.open('tel:08364254131', '_self')}
                    >
                      <Phone className="h-4 w-4 mr-2" />
                      Call Main Store
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => window.open('https://wa.me/918105393504', '_blank')}
                    >
                      <Phone className="h-4 w-4 mr-2" />
                      WhatsApp: +91 81053 93504
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      asChild
                    >
                      <a href="/store-locator">
                        <MapPin className="h-4 w-4 mr-2" />
                        Find All Store Locations
                      </a>
                    </Button>
                  </div>

                  {/* App Download Box */}
                  <div className="mt-8 p-5 rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/5 via-background to-primary/5 shadow-sm">
                    <div className="flex items-center gap-2 mb-2 text-primary">
                      <Smartphone className="w-4 h-4 text-primary" />
                      <h4 className="font-semibold text-sm text-foreground">Download Our Mobile App</h4>
                    </div>
                    <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
                      Check live gold rates, explore catalog, and pay scheme instalments with ease.
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      <GooglePlayButton size="sm" />
                      <AppStoreButton size="sm" />
                    </div>
                  </div>
                </div>

                {/* Contact Form */}
                <div className="bg-background border border-border rounded-lg p-8 shadow-luxury">
                  <h3 className="font-display text-2xl font-bold text-primary mb-6">
                    Send us a Message
                  </h3>
                  
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="name" className="block text-sm font-medium text-foreground mb-2">
                          Full Name *
                        </label>
                        <Input
                          id="name"
                          name="name"
                          type="text"
                          required
                          value={formData.name}
                          onChange={handleInputChange}
                          placeholder="Enter your full name"
                        />
                      </div>
                      <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-2">
                          Phone Number *
                        </label>
                        <Input
                          id="phone"
                          name="phone"
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="Enter your phone number"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                        Email Address *
                      </label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="Enter your email address"
                      />
                    </div>

                    <div>
                      <label htmlFor="subject" className="block text-sm font-medium text-foreground mb-2">
                        Subject
                      </label>
                      <Input
                        id="subject"
                        name="subject"
                        type="text"
                        value={formData.subject}
                        onChange={handleInputChange}
                        placeholder="What's this about?"
                      />
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-sm font-medium text-foreground mb-2">
                        Message *
                      </label>
                      <Textarea
                        id="message"
                        name="message"
                        required
                        value={formData.message}
                        onChange={handleInputChange}
                        placeholder="Tell us how we can help you..."
                        className="min-h-[120px]"
                      />
                    </div>

                    <Button type="submit" className="w-full" size="lg">
                      <Send className="h-4 w-4 mr-2" />
                      Send Message
                    </Button>
                  </form>

                  <div className="mt-6 p-4 bg-primary/5 rounded-lg">
                    <p className="text-sm text-foreground/70">
                      <strong>Response Time:</strong> We typically respond to all enquiries within 24 hours. 
                      For urgent matters, please call us directly.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* App Download Section */}
        <AppDownloadSection />

        {/* Map Section */}
        <section className="py-16 md:py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-12">
                <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-4">
                  Visit Our Main Store
                </h2>
                <p className="text-lg text-foreground/70">
                  Located in the heart of Bangalore's jewelry district
                </p>
              </div>

              {/* Embedded Google Map */}
              <div className="bg-background rounded-lg shadow-luxury overflow-hidden">
                <div className="aspect-[16/9] w-full">
                  <iframe
                    title="Lakshmi R Gold Palace  - Main Store Location"
                    src="https://www.google.com/maps?q=475+6th+Cross+Sampige+Road+Malleshwaram+Bangalore+560003&output=embed"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    allowFullScreen
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-border">
                  <p className="text-sm text-foreground/70 flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                    H.O. : #475, 6th Cross, Sampige Road, Malleshwaram, Bangalore - 560 003
                  </p>
                  <Button
                    onClick={() => window.open('https://www.google.com/maps/search/?api=1&query=475+6th+Cross+Sampige+Road+Malleshwaram+Bangalore+560003', '_blank')}
                    className="inline-flex items-center gap-2"
                    size="sm"
                  >
                    <MapPin className="h-4 w-4" />
                    Get Directions
                  </Button>
                </div>
              </div>


              {/* Shop Storefront Image */}
              <div className="mt-8 rounded-lg overflow-hidden shadow-luxury">
                <img
                  src={shopStorefront.url}
                  alt="Lakshmi R Gold Palace  Storefront"
                  className="w-full h-auto object-cover"
                  loading="lazy"
                />
              </div>

              {/* Videos */}
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                {['mPFNCX3hYtQ', 'WGPrV1-mAkw'].map((id) => (
                  <div key={id} className="rounded-lg overflow-hidden shadow-luxury bg-background">
                    <div className="relative w-full aspect-video">
                      <iframe
                        src={`https://www.youtube.com/embed/${id}`}
                        title={`YouTube video ${id}`}
                        className="absolute inset-0 w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        loading="lazy"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 md:py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-12">
                <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-4">
                  Frequently Asked Questions
                </h2>
                <p className="text-lg text-foreground/70">
                  Quick answers to common questions
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold text-primary mb-2">What are your store hours?</h3>
                    <p className="text-foreground/70 text-sm">We're open Monday-Friday 10AM-8PM, Saturday 10AM-9PM, and Sunday 11AM-7PM.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-primary mb-2">Do you offer custom jewelry design?</h3>
                    <p className="text-foreground/70 text-sm">Yes! We specialize in custom designs. Our expert team will work with you to create your perfect piece.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-primary mb-2">What payment methods do you accept?</h3>
                    <p className="text-foreground/70 text-sm">We accept cash, cards, UPI, and offer flexible payment schemes for larger purchases.</p>
                  </div>
                </div>
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold text-primary mb-2">Do you provide certificates for gold purity?</h3>
                    <p className="text-foreground/70 text-sm">Absolutely! All our gold jewelry comes with proper hallmarking and purity certificates.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-primary mb-2">Is there parking available?</h3>
                    <p className="text-foreground/70 text-sm">Yes, we have dedicated parking spaces for our customers at all store locations.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-primary mb-2">Do you offer jewelry repair services?</h3>
                    <p className="text-foreground/70 text-sm">Yes, we provide comprehensive repair and maintenance services for all types of jewelry.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Contact;