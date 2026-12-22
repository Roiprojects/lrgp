import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileLayout from "@/components/mobile/MobileLayout";
import { useIsPhone } from "@/hooks/use-mobile";
import { Sparkles, Heart, Award, Clock, CheckCircle, ArrowLeft, Loader2, Send, Download } from "lucide-react";
import { APP_LINKS, GooglePlayButton, AppStoreButton } from "@/components/AppDownloadSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface Scheme {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  features: string[] | null;
  benefits: string | null;
  duration: string | null;
  min_amount: string | null;
  scheme_type: string | null;
  image_url: string | null;
  is_active: boolean;
  sort_order: number;
}

const SchemeDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [scheme, setScheme] = useState<Scheme | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();
  const isPhone = useIsPhone();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  useEffect(() => {
    if (id) {
      fetchScheme();
      return onDatabaseUpdated(['jewelry_schemes'], fetchScheme);
    }
  }, [id]);

  const fetchScheme = async () => {
    try {
      const { data, error } = await supabase
        .from('jewelry_schemes')
        .select('*')
        .eq('id', id)
        .eq('is_active', true)
        .maybeSingle();

      if (error) throw error;
      setScheme(data);
      
      if (data) {
        document.title = `${data.title} | Lakshmi R Gold Palace `;
      }
    } catch (error: any) {
      console.error('Error fetching scheme:', error);
      toast({
        title: 'Error',
        description: 'Failed to load scheme details.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const { error } = await supabase
        .from('enquiries')
        .insert([{
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          message: formData.message,
          enquiry_type: 'custom_jewelry',
          scheme_id: scheme?.id,
          product_name: scheme?.title,
          status: 'new'
        }]);

      if (error) throw error;

      toast({
        title: 'Enrollment Request Submitted!',
        description: 'We will contact you shortly to complete your enrollment.',
      });

      setFormData({ name: '', email: '', phone: '', message: '' });
    } catch (error) {
      console.error('Error submitting enquiry:', error);
      toast({
        title: 'Error',
        description: 'Failed to submit your request. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!scheme) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold mb-4">Scheme Not Found</h1>
        <Button onClick={() => navigate('/custom-jewellery')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Schemes
        </Button>
      </div>
    );
  }

  const content = (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <div className="relative h-[40vh] md:h-[50vh] overflow-hidden">
        <div className="absolute inset-0">
          {scheme.image_url ? (
            <img src={scheme.image_url} alt={scheme.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/40" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center text-center px-4">
          <div className="animate-fade-up">
            <Button 
              variant="ghost" 
              className="text-white mb-4 hover:bg-white/20"
              onClick={() => navigate('/custom-jewellery')}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Schemes
            </Button>
            <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-4">
              {scheme.title}
            </h1>
            {scheme.subtitle && (
              <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto">
                {scheme.subtitle}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="bg-gradient-to-b from-background to-muted/30 py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12">
            {/* Scheme Details */}
            <div className="space-y-8">
              {scheme.description && (
                <div>
                  <h2 className="text-2xl font-display font-bold mb-4">About This Scheme</h2>
                  <p className="text-muted-foreground leading-relaxed">{scheme.description}</p>
                </div>
              )}

              {scheme.features && scheme.features.length > 0 && (
                <div>
                  <h2 className="text-2xl font-display font-bold mb-4">Features</h2>
                  <div className="space-y-3">
                    {scheme.features.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-3 bg-card rounded-lg border">
                        <CheckCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <span className="text-foreground">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {scheme.benefits && (
                <div className="bg-primary/5 rounded-xl p-6 border border-primary/20">
                  <div className="flex items-start gap-3">
                    <Award className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-primary mb-2">Benefits</h3>
                      <p className="text-foreground">{scheme.benefits}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                {scheme.duration && (
                  <div className="flex items-center gap-3 p-4 bg-card rounded-lg border">
                    <Clock className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">Duration</p>
                      <p className="font-semibold">{scheme.duration}</p>
                    </div>
                  </div>
                )}
                {scheme.min_amount && (
                  <div className="flex items-center gap-3 p-4 bg-card rounded-lg border">
                    <Heart className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">Starting From</p>
                      <p className="font-semibold">{scheme.min_amount}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Enrollment Form */}
            <div className="lg:sticky lg:top-8">
              <div className="bg-card rounded-2xl shadow-lg p-8 border">
                <div className="flex items-center gap-2 mb-6">
                  <Sparkles className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-display font-bold">Enroll Now</h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Full Name *</label>
                    <Input
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Phone Number *</label>
                    <Input
                      required
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="Enter your phone number"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Email Address *</label>
                    <Input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      placeholder="Enter your email address"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Message (Optional)</label>
                    <Textarea
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                      placeholder="Any questions or specific requirements?"
                      rows={4}
                    />
                  </div>

                  <div className="flex flex-col gap-3 pt-1">
                    <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                      {submitting ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="mr-2 h-4 w-4" />
                      )}
                      Submit Enrollment Request
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      className="w-full border-primary text-primary hover:bg-primary hover:text-primary-foreground font-semibold"
                      asChild
                    >
                      <a
                        href={APP_LINKS.googlePlay}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Download className="mr-2 h-4 w-4" />
                        Download App (Google Play)
                      </a>
                    </Button>
                  </div>
                </form>

                <div className="mt-5 pt-4 border-t border-border/60">
                  <p className="text-xs text-muted-foreground text-center mb-3">
                    Or enroll directly through our official mobile app:
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <GooglePlayButton size="sm" />
                    <AppStoreButton size="sm" />
                  </div>
                </div>

                <p className="text-xs text-muted-foreground mt-4 text-center">
                  Our team will contact you within 24 hours to complete your enrollment.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (isPhone) {
    return <MobileLayout>{content}</MobileLayout>;
  }

  return (
    <>
      <Header />
      {content}
      <Footer />
    </>
  );
};

export default SchemeDetail;
