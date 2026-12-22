import { Card } from "@/components/ui/card";
import { Star, Quote } from "lucide-react";
import { useState, useEffect } from "react";

const MobileTestimonials = () => {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  
  const testimonials = [
    {
      name: "Priya Sharma",
      location: "Bangalore",
      text: "Beautiful jewelry with excellent craftsmanship. The team helped me design the perfect bridal set.",
      rating: 5
    },
    {
      name: "Rajesh Kumar",
      location: "Mumbai",
      text: "Trusted family jeweler for over 20 years. Quality and service are always exceptional.",
      rating: 5
    },
    {
      name: "Anita Desai",
      location: "Chennai",
      text: "Love their custom designs! They brought my vision to life perfectly.",
      rating: 5
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="px-4 py-6 bg-muted/10">
      <div className="text-center mb-6">
        <h2 className="text-xl font-display font-bold text-primary mb-2">
          Customer Stories
        </h2>
        <p className="text-sm text-muted-foreground">
          What our customers say about us
        </p>
      </div>

      <div className="relative h-48">
        {testimonials.map((testimonial, index) => (
          <Card 
            key={index} 
            className={`absolute inset-0 p-4 transition-all duration-500 ${
              index === currentTestimonial 
                ? 'opacity-100 transform translate-x-0' 
                : 'opacity-0 transform translate-x-full'
            }`}
          >
            <div className="text-center h-full flex flex-col justify-center">
              <Quote className="h-6 w-6 text-primary mx-auto mb-3 opacity-50" />
              <p className="text-sm text-muted-foreground mb-4 italic">
                "{testimonial.text}"
              </p>
              <div className="space-y-2">
                <div className="flex justify-center space-x-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <div>
                  <p className="font-semibold text-sm text-primary">{testimonial.name}</p>
                  <p className="text-xs text-muted-foreground">{testimonial.location}</p>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex justify-center space-x-2 mt-4">
        {testimonials.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentTestimonial(index)}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentTestimonial ? "bg-primary" : "bg-muted-foreground/30"
            }`}
          />
        ))}
      </div>
    </section>
  );
};

export default MobileTestimonials;