import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Package, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { fashionCmsService, isProductVisibleOnStorefront } from "@/services/fashionCmsService";

interface SearchResult {
  id: string;
  name: string;
  type: 'gold' | 'silver' | 'saree' | 'fashion';
  category?: string;
  price?: number;
  image?: string;
  slug: string;
}

interface GlobalSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const GlobalSearch = ({ open, onOpenChange }: GlobalSearchProps) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      return;
    }

    const searchProducts = async () => {
      setLoading(true);
      try {
        const searchTerm = `%${query.toLowerCase()}%`;

        // Search gold products
        const { data: goldProducts } = await supabase
          .from('products')
          .select('id, name, slug, price, main_image, category_id')
          .or(`name.ilike.${searchTerm},description.ilike.${searchTerm}`)
          .eq('is_active', true)
          .limit(10);

        // Search silver products
        const { data: silverProducts } = await supabase
          .from('silver_products')
          .select('id, name, slug, price, main_image, silver_category_id')
          .or(`name.ilike.${searchTerm},description.ilike.${searchTerm}`)
          .eq('is_active', true)
          .limit(10);

        // Search saree products
        const { data: sareeProducts } = await supabase
          .from('saree_products')
          .select('id, name, slug, price, main_image, saree_category_id')
          .or(`name.ilike.${searchTerm},description.ilike.${searchTerm}`)
          .eq('is_active', true)
          .limit(10);

        // Search fashion products dynamically
        const qLower = query.toLowerCase();
        const fashionAll = await fashionCmsService.getProducts();
        const fashionMatches = (fashionAll || [])
          .filter((p) => isProductVisibleOnStorefront(p))
          .filter(
            (p) =>
              p.name.toLowerCase().includes(qLower) ||
              (p.sku && p.sku.toLowerCase().includes(qLower)) ||
              (p.brand_name && p.brand_name.toLowerCase().includes(qLower)) ||
              (p.description && p.description.toLowerCase().includes(qLower)) ||
              (Array.isArray(p.tags) && p.tags.some((t) => t.toLowerCase().includes(qLower)))
          )
          .slice(0, 10);

        const combined: SearchResult[] = [
          ...fashionMatches.map((p) => ({
            id: p.id,
            name: p.name,
            type: 'fashion' as const,
            category: p.category,
            price: p.offer_price && p.offer_price < p.price ? p.offer_price : p.price,
            image: p.main_image,
            slug: p.slug,
          })),
          ...(goldProducts || []).map(p => ({
            id: p.id,
            name: p.name,
            type: 'gold' as const,
            price: p.price,
            image: p.main_image,
            slug: p.slug
          })),
          ...(silverProducts || []).map(p => ({
            id: p.id,
            name: p.name,
            type: 'silver' as const,
            price: p.price,
            image: p.main_image,
            slug: p.slug
          })),
          ...(sareeProducts || []).map(p => ({
            id: p.id,
            name: p.name,
            type: 'saree' as const,
            price: p.price,
            image: p.main_image,
            slug: p.slug
          }))
        ];

        setResults(combined);
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(searchProducts, 300);
    return () => clearTimeout(debounce);
  }, [query]);

  const handleResultClick = (result: SearchResult) => {
    if (result.type === 'fashion') {
      navigate(`/fashion/product/${result.id}`);
    } else if (result.type === 'gold') {
      navigate(`/product-detail?id=${result.id}`);
    } else if (result.type === 'silver') {
      navigate(`/silver/${result.slug}`);
    } else {
      navigate(`/sarees/${result.slug}`);
    }
    onOpenChange(false);
    setQuery("");
  };

  const getTypeIcon = (type: string) => {
    if (type === 'saree') return <Sparkles className="h-4 w-4" />;
    return <Package className="h-4 w-4" />;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Search Products</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search for gold jewelry, silver items, sarees..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10"
              autoFocus
            />
          </div>

          <div className="max-h-96 overflow-y-auto space-y-2">
            {loading && (
              <div className="text-center py-8 text-muted-foreground">
                Searching...
              </div>
            )}
            
            {!loading && query.length >= 2 && results.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No products found matching "{query}"
              </div>
            )}

            {results.map((result) => (
              <div
                key={`${result.type}-${result.id}`}
                onClick={() => handleResultClick(result)}
                className="flex items-center gap-4 p-3 hover:bg-accent rounded-lg cursor-pointer transition-colors"
              >
                {result.image ? (
                  <img
                    src={result.image}
                    alt={result.name}
                    className="w-16 h-16 object-cover rounded"
                  />
                ) : (
                  <div className="w-16 h-16 bg-muted rounded flex items-center justify-center">
                    {getTypeIcon(result.type)}
                  </div>
                )}
                <div className="flex-1">
                  <h4 className="font-semibold">{result.name}</h4>
                </div>
                <Badge variant="outline" className="capitalize">
                  {result.type}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
