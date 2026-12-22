import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CheckCircle, Home, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const ThankYou = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="w-full">
        <section className="py-20 bg-gradient-hero relative overflow-hidden">
          <div className="container mx-auto px-4 text-center">
            <div className="max-w-2xl mx-auto animate-scale-in">
              {/* Success Icon */}
              <div className="mb-8">
                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-12 w-12 text-green-600" />
                </div>
                <div className="w-16 h-1 bg-gradient-gold mx-auto"></div>
              </div>

              {/* Thank You Message */}
              <h1 className="text-4xl md:text-5xl font-display font-bold text-primary mb-6">
                Thank You!
              </h1>
              
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                Your enquiry has been submitted successfully. Our jewelry experts will contact you within 24 hours 
                to assist you with your requirements.
              </p>

              {/* Additional Info */}
              <div className="bg-white/50 backdrop-blur-sm rounded-lg p-6 mb-8 text-left">
                <h2 className="font-display text-xl font-semibold text-primary mb-4">What happens next?</h2>
                <ul className="space-y-3 text-muted-foreground">
                  <li className="flex items-start">
                    <div className="w-2 h-2 bg-accent rounded-full mt-2 mr-3 flex-shrink-0"></div>
                    Our jewelry consultant will review your enquiry details
                  </li>
                  <li className="flex items-start">
                    <div className="w-2 h-2 bg-accent rounded-full mt-2 mr-3 flex-shrink-0"></div>
                    You'll receive a call within 24 hours to discuss your requirements
                  </li>
                  <li className="flex items-start">
                    <div className="w-2 h-2 bg-accent rounded-full mt-2 mr-3 flex-shrink-0"></div>
                    We'll provide you with detailed product information and pricing
                  </li>
                  <li className="flex items-start">
                    <div className="w-2 h-2 bg-accent rounded-full mt-2 mr-3 flex-shrink-0"></div>
                    Visit our showroom for a personalized jewelry experience
                  </li>
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  size="lg" 
                  onClick={() => navigate("/")}
                  className="bg-gradient-luxury hover:shadow-gold transition-all duration-300"
                >
                  <Home className="h-5 w-5 mr-2" />
                  Back to Home
                </Button>
                <Button 
                  variant="outline" 
                  size="lg"
                  onClick={() => window.open("tel:+918025551234", "_self")}
                >
                  <Phone className="h-5 w-5 mr-2" />
                  Call Us Now
                </Button>
              </div>

              {/* Contact Info */}
              <div className="mt-12 p-6 bg-muted/30 rounded-lg">
                <p className="text-muted-foreground mb-2">Need immediate assistance?</p>
                <p className="font-display text-lg font-semibold text-primary">
                  Call us at: +91 80 2555 1234
                </p>
                <p className="text-muted-foreground">
                  Email: sales@shrilakshmigold.com
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default ThankYou;