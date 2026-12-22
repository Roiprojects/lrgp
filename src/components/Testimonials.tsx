import { Card, CardContent } from "@/components/ui/card";
import { Star, Quote, Sparkles } from "lucide-react";

const Testimonials = () => {
  const testimonials = [
    {
      id: 1,
      name: "Priya Sharma",
      location: "Hubli",
      rating: 5,
      text: "The bridal jewelry collection is absolutely stunning! The craftsmanship and attention to detail exceeded my expectations. My wedding set was perfect.",
      category: "Bridal"
    },
    {
      id: 2,
      name: "Rajesh Kumar", 
      location: "Ramanagara",
      rating: 5,
      text: "Excellent service and genuine products. The team helped me choose the perfect anniversary gift for my wife. Highly recommended!",
      category: "Diamond"
    },
    {
      id: 3,
      name: "Meera Patel",
      location: "Bangalore", 
      rating: 5,
      text: "Love their traditional gold collection. Each piece reflects heritage and quality. The customer service is outstanding too.",
      category: "Traditional"
    }
  ];


  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center space-x-2 text-primary mb-4">
            <Sparkles className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wider font-body">
              Customer Stories
            </span>
            <Sparkles className="h-5 w-5" />
          </div>
          
          <h2 className="text-3xl md:text-5xl font-display font-bold text-foreground mb-6">
            Loved by
            <span className="block bg-gradient-luxury bg-clip-text text-transparent">
              Thousands
            </span>
          </h2>
          
          <p className="text-lg text-muted-foreground font-body max-w-2xl mx-auto">
            See what our valued customers have to say about their experience with 
            LAKSHMI R GOLD PALACE LLP.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card 
              key={testimonial.id}
              className="group hover:shadow-luxury transition-all duration-500 hover:scale-105 border-border/50 hover:border-primary/30"
              style={{ animationDelay: `${index * 0.2}s` }}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex space-x-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-accent text-accent" />
                    ))}
                  </div>
                  <Quote className="h-6 w-6 text-primary/30" />
                </div>
                
                <p className="text-muted-foreground font-body mb-6 leading-relaxed">
                  "{testimonial.text}"
                </p>
                
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-lg font-display font-bold text-foreground">
                      {testimonial.name}
                    </h4>
                    <p className="text-sm text-muted-foreground font-body">
                      {testimonial.location}
                    </p>
                  </div>
                  
                  <div className="text-right">
                    <span className="bg-gradient-luxury text-primary-foreground px-3 py-1 rounded-full text-xs font-medium">
                      {testimonial.category}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;