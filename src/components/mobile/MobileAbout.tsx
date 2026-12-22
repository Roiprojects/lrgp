import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Users, Award, Shield, Clock } from "lucide-react";

const MobileAbout = () => {
  const features = [
    {
      icon: Award,
      title: "Heritage",
      description: "Generations of expertise"
    },
    {
      icon: Shield,
      title: "Authentic", 
      description: "Certified genuine metals"
    },
    {
      icon: Users,
      title: "Personal",
      description: "Expert guidance"
    },
    {
      icon: Clock,
      title: "Quality",
      description: "Premium materials"
    }
  ];

  return (
    <section className="px-4 py-6 bg-muted/20">
      <div className="text-center mb-6">
        <h2 className="text-xl font-display font-bold text-primary mb-2">
          Our Story
        </h2>
        <p className="text-sm text-muted-foreground">
          Three generations of excellence in jewelry making
        </p>
      </div>

      <div className="space-y-4 mb-6">
        <p className="text-sm text-muted-foreground leading-relaxed">
          Since 1952, LAKSHMI R GOLD PALACE LLP has been synonymous with trust, quality, and craftsmanship. 
          Our legacy spans three generations of master jewelers, each adding their unique touch to our traditions.
        </p>
        
        <p className="text-sm text-muted-foreground leading-relaxed">
          We combine time-honored techniques with contemporary designs, creating jewelry that tells your story 
          while honoring our rich heritage.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        {features.map((feature, index) => (
          <Card key={index} className="p-3 text-center">
            <feature.icon className="h-6 w-6 text-primary mx-auto mb-2" />
            <h4 className="font-semibold text-sm text-primary">{feature.title}</h4>
            <p className="text-xs text-muted-foreground">{feature.description}</p>
          </Card>
        ))}
      </div>

      <div className="text-center">
        <Button size="sm" className="w-full" asChild>
          <a href="/about">Learn More About Us</a>
        </Button>
      </div>
    </section>
  );
};

export default MobileAbout;