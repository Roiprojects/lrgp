
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Crown, Heart, Star, Award } from "lucide-react";
import heritageImage from "@/assets/new-heritage-banner.jpg";

const MobileHeritage = () => {
  return (
    <section className="px-4 py-6 bg-gradient-to-b from-background to-muted/20">
      <div className="text-center mb-4">
        <h2 className="text-xl font-display font-bold text-primary mb-2">
          Our Heritage
        </h2>
        <p className="text-sm text-muted-foreground">
          Generations of craftsmanship excellence
        </p>
      </div>

      <div className="relative h-48 rounded-lg overflow-hidden mb-4">
        <img
          src={heritageImage}
          alt="Heritage Collection"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-white font-display font-bold text-lg mb-1">
            Timeless Traditions
          </h3>
          <p className="text-white/90 text-sm">
            Preserving the art of fine jewelry making
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <Card className="p-3 text-center">
          <Crown className="h-6 w-6 text-primary mx-auto mb-2" />
          <h4 className="font-semibold text-sm">Royal Crafts</h4>
          <p className="text-xs text-muted-foreground">Traditional designs</p>
        </Card>
        <Card className="p-3 text-center">
          <Award className="h-6 w-6 text-primary mx-auto mb-2" />
          <h4 className="font-semibold text-sm">Premium Quality</h4>
          <p className="text-xs text-muted-foreground">Finest materials</p>
        </Card>
      </div>

      <div className="text-center">
        <Button size="sm" className="w-full" asChild>
          <a href="/about">Explore Our Story</a>
        </Button>
      </div>
    </section>
  );
};

export default MobileHeritage;
