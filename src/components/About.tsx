import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Award, Shield, Clock, Sparkles } from "lucide-react";


const About = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Award,
      title: "Heritage Craftsmanship",
      description: "Generations of expertise in traditional and contemporary jewelry making"
    },
    {
      icon: Shield,
      title: "Trust & Authenticity", 
      description: "Certified genuine metals and stones with lifetime warranty"
    },
    {
      icon: Users,
      title: "Personal Service",
      description: "Dedicated consultants for custom designs and expert guidance"
    },
    {
      icon: Clock,
      title: "Timeless Quality",
      description: "Premium materials and meticulous attention to every detail"
    }
  ];

  return (
    <section id="about" className="py-20 bg-card/30">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-primary">
                <Sparkles className="h-5 w-5" />
                <span className="text-sm font-medium uppercase tracking-wider font-body">
                  Our Story
                </span>
              </div>
              
              <h2 className="text-3xl md:text-5xl font-display font-bold text-foreground">
                A Legacy of
                <span className="block bg-gradient-luxury bg-clip-text text-transparent">
                  Fine Jewellery
                </span>
              </h2>
              
              <p className="text-lg text-muted-foreground font-body leading-relaxed">
                Founded with a vision to bring the finest jewelry to every celebration, 
                LAKSHMI R GOLD PALACE LLP has been a trusted name in the industry for over 
                three decades. Our commitment to quality, authenticity, and customer 
                satisfaction has made us a preferred destination for discerning jewelry lovers.
              </p>
              
              <p className="text-muted-foreground font-body leading-relaxed">
                From traditional gold ornaments that honor our heritage to contemporary 
                diamond pieces that reflect modern elegance, every creation tells a story 
                of passion, precision, and uncompromising quality.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                variant="elegant" 
                size="lg" 
                className="font-body"
                onClick={() => navigate("/store-locator")}
              >
                Visit Our Store
              </Button>

            </div>
          </div>

          {/* Features Grid */}
          <div className="space-y-8">
            <div className="text-center">
              <h3 className="text-2xl font-display font-bold text-foreground mb-2">
                Why Choose Us
              </h3>
              <p className="text-muted-foreground font-body">
                Trusted by thousands of satisfied customers
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {features.map((feature, index) => {
                const IconComponent = feature.icon;
                return (
                  <Card 
                    key={index}
                    className="group hover:shadow-elegant transition-all duration-300 hover:border-primary/30"
                  >
                    <CardContent className="p-6 text-center">
                      <div className="w-14 h-14 bg-gradient-gold rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-gold">
                        <IconComponent className="h-7 w-7 text-primary" />
                      </div>
                      <h4 className="text-lg font-display font-bold text-foreground mb-2">
                        {feature.title}
                      </h4>
                      <p className="text-sm text-muted-foreground font-body">
                        {feature.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;