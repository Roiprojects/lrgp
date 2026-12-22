import { Shield, Award, Eye, Palette, Hammer, Store } from "lucide-react";

const WhyChooseUs = () => {
  const features = [
    {
      icon: Shield,
      title: "Trusted Legacy",
      description: "Generations of trust and authentic craftsmanship"
    },
    {
      icon: Award,
      title: "Hallmarked Purity",
      description: "BIS certified gold with guaranteed purity standards"
    },
    {
      icon: Eye,
      title: "Transparency in Pricing",
      description: "Clear, honest pricing with no hidden charges"
    },
    {
      icon: Palette,
      title: "Personalized Designs",
      description: "Custom jewelry tailored to your unique style"
    },
    {
      icon: Hammer,
      title: "Superior Craftsmanship",
      description: "Skilled artisans creating masterpieces with precision"
    },
    {
      icon: Store,
      title: "In-Store Experience",
      description: "Premium shopping experience with expert guidance"
    }
  ];

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-primary mb-4">
            Why Choose LAKSHMI R GOLD PALACE LLP
          </h2>
          <p className="text-lg text-muted-foreground font-body max-w-2xl mx-auto">
            Experience the difference that comes with choosing a trusted name in luxury jewelry
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="group relative p-6 bg-card rounded-2xl border border-border hover:shadow-elegant transition-all duration-300 hover:-translate-y-2"
            >
              {/* Icon */}
              <div className="w-16 h-16 bg-gradient-luxury rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <feature.icon className="h-8 w-8 text-primary-foreground" />
              </div>
              
              {/* Content */}
              <h3 className="text-xl font-display font-semibold text-primary mb-3">
                {feature.title}
              </h3>
              <p className="text-muted-foreground font-body leading-relaxed">
                {feature.description}
              </p>
              
              {/* Decorative Element */}
              <div className="absolute top-4 right-4 w-8 h-8 bg-accent/10 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
          ))}
        </div>

        {/* Bottom Accent */}
        <div className="flex items-center justify-center mt-12">
          <div className="w-16 h-px bg-border"></div>
          <div className="w-2 h-2 bg-accent rounded-full mx-4"></div>
          <div className="w-16 h-px bg-border"></div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;