import { Card } from "@/components/ui/card";
import { Shield, Award, Eye, Palette, Hammer, Store } from "lucide-react";

const MobileWhyChooseUs = () => {
  const features = [
    {
      icon: Shield,
      title: "Trusted Legacy",
      description: "Generations of trust"
    },
    {
      icon: Award,
      title: "Hallmarked Purity",
      description: "BIS certified gold"
    },
    {
      icon: Eye,
      title: "Transparent Pricing",
      description: "No hidden charges"
    },
    {
      icon: Palette,
      title: "Custom Designs",
      description: "Unique style"
    },
    {
      icon: Hammer,
      title: "Expert Craftsmanship",
      description: "Skilled artisans"
    },
    {
      icon: Store,
      title: "Premium Experience",
      description: "Expert guidance"
    }
  ];

  return (
    <section className="px-4 py-6 bg-background">
      <div className="text-center mb-6">
        <h2 className="text-xl font-display font-bold text-primary mb-2">
          Why Choose Us
        </h2>
        <p className="text-sm text-muted-foreground">
          Experience the difference with trusted luxury jewelry
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {features.map((feature, index) => (
          <Card key={index} className="p-4 text-center">
            <feature.icon className="h-6 w-6 text-primary mx-auto mb-2" />
            <h4 className="font-semibold text-sm text-primary mb-1">{feature.title}</h4>
            <p className="text-xs text-muted-foreground">{feature.description}</p>
          </Card>
        ))}
      </div>
    </section>
  );
};

export default MobileWhyChooseUs;