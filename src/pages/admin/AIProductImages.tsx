import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sparkles,
  Image as ImageIcon,
  Loader2,
  CheckCircle,
  XCircle,
  RefreshCw,
  Wand2,
  Search,
  Plus,
  Edit3,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

type CollectionType = "products" | "silver_products" | "saree_products" | "fashion_products";

interface Product {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  short_description?: string;
  price?: number;
  weight?: string;
  fabric?: string;
  color?: string;
  features?: string[];
  main_image?: string;
  gallery_images?: string[];
  category_id?: string;
  silver_category_id?: string;
  saree_category_id?: string;
  subcategory_id?: string;
}

type GenerationStatus = "idle" | "generating" | "done" | "failed";

interface ProductWithStatus extends Product {
  genStatus: GenerationStatus;
  generatedImages: string[];
}

interface CategoryOption {
  id: string;
  name: string;
  slug?: string;
  parent_id?: string | null;
  parent_category_id?: string | null;
}

const AIProductImages = () => {
  const [selectedTable, setSelectedTable] = useState<CollectionType>("products");
  const [products, setProducts] = useState<ProductWithStatus[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [subcategories, setSubcategories] = useState<CategoryOption[]>([]);
  
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>("all");
  
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "missing" | "with_images">("all");

  // Edit URL Modal
  const [editProduct, setEditProduct] = useState<ProductWithStatus | null>(null);
  const [editImageUrl, setEditImageUrl] = useState("");

  // Add Product Modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    categoryId: "",
    subcategoryId: "",
    weightOrFabric: "",
    description: "",
    main_image: "",
  });

  const { toast } = useToast();

  useEffect(() => {
    setSelectedCategory("all");
    setSelectedSubcategory("all");
    fetchCategories();
    fetchProducts();
  }, [selectedTable]);

  const fetchCategories = async () => {
    try {
      if (selectedTable === "products") {
        const { data } = await supabase.from("categories").select("*").order("name");
        const allCats = data || [];
        setCategories(allCats.filter((c: any) => !c.parent_id));
        setSubcategories(allCats.filter((c: any) => Boolean(c.parent_id)));
      } else if (selectedTable === "silver_products") {
        const { data } = await supabase.from("silver_categories").select("*").order("name");
        setCategories(data || []);
        setSubcategories([]);
      } else if (selectedTable === "saree_products") {
        const { data } = await supabase.from("saree_categories").select("*").order("name");
        setCategories(data || []);
        setSubcategories([]);
      } else if (selectedTable === "fashion_products") {
        const { data: fc } = await supabase.from("fashion_categories").select("*").order("name");
        const { data: fs } = await supabase.from("fashion_subcategories").select("*").order("name");
        setCategories(fc || []);
        setSubcategories(fs || []);
      }
    } catch (e) {
      console.error("Error fetching categories:", e);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from(selectedTable)
        .select("*")
        .order("sort_order", { ascending: true });

      if (error) throw error;
      setProducts(
        (data || []).map((p: any) => ({
          ...p,
          genStatus: "idle" as GenerationStatus,
          generatedImages: [],
        }))
      );
    } catch (error: any) {
      console.error("Error fetching products:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to fetch products",
      });
    } finally {
      setLoading(false);
    }
  };

  const generateForProduct = async (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, genStatus: "generating" } : p))
    );

    try {
      const { data, error } = await supabase.functions.invoke("generate-product-images", {
        body: {
          table: selectedTable,
          product: {
            id: product.id,
            name: product.name,
            description: product.description,
            short_description: product.short_description,
            weight: product.weight,
            fabric: product.fabric,
            color: product.color,
            features: product.features,
            main_image: product.main_image,
            gallery_images: product.gallery_images,
          },
        },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      const generatedUrls = data?.imageUrls || [];
      const newMainImage = generatedUrls[0] || product.main_image;

      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                genStatus: "done",
                generatedImages: generatedUrls,
                main_image: newMainImage,
                gallery_images: [...(p.gallery_images || []), ...generatedUrls],
              }
            : p
        )
      );

      toast({
        title: "Success",
        description: `Generated ${generatedUrls.length} image(s) for ${product.name}`,
      });
    } catch (error: any) {
      console.error("Generation error:", error);
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, genStatus: "failed" } : p))
      );
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to generate images",
      });
    }
  };

  const generateAll = async () => {
    const missing = filteredProducts.filter(
      (p) => !p.main_image || p.main_image.trim() === ""
    );

    if (missing.length === 0) {
      toast({ title: "Info", description: "All displayed products already have images" });
      return;
    }

    setGenerating(true);
    setProgress({ current: 0, total: missing.length });

    for (let i = 0; i < missing.length; i++) {
      setProgress({ current: i + 1, total: missing.length });
      await generateForProduct(missing[i].id);
      if (i < missing.length - 1) {
        await new Promise((r) => setTimeout(r, 1200));
      }
    }

    setGenerating(false);
    toast({
      title: "Complete",
      description: `Processed ${missing.length} products`,
    });
  };

  const handleSaveManualImage = async () => {
    if (!editProduct) return;
    try {
      const { error } = await supabase
        .from(selectedTable)
        .update({ main_image: editImageUrl.trim() })
        .eq("id", editProduct.id);

      if (error) throw error;

      setProducts((prev) =>
        prev.map((p) =>
          p.id === editProduct.id ? { ...p, main_image: editImageUrl.trim() } : p
        )
      );
      toast({ title: "Updated", description: "Product image updated successfully" });
      setEditProduct(null);
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: err.message || "Failed to update image",
      });
    }
  };

  const handleCreateProduct = async () => {
    if (!newProduct.name.trim()) {
      toast({ variant: "destructive", title: "Validation Error", description: "Product name is required" });
      return;
    }

    setIsSavingProduct(true);
    try {
      const slug = newProduct.name
        .toLowerCase()
        .replace(/[^a-z0-9 -]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim();

      const basePayload: any = {
        name: newProduct.name.trim(),
        slug,
        description: newProduct.description.trim(),
        price: parseFloat(newProduct.price) || 0,
        main_image: newProduct.main_image.trim() || null,
        is_active: true,
        is_featured: true,
      };

      if (selectedTable === "products") {
        basePayload.category_id = newProduct.categoryId || null;
        basePayload.subcategory_id = newProduct.subcategoryId || null;
        basePayload.weight = newProduct.weightOrFabric || "25g";
      } else if (selectedTable === "silver_products") {
        basePayload.silver_category_id = newProduct.categoryId || null;
        basePayload.weight = newProduct.weightOrFabric || "50g";
      } else if (selectedTable === "saree_products") {
        basePayload.saree_category_id = newProduct.categoryId || null;
        basePayload.fabric = newProduct.weightOrFabric || "Pure Silk";
      } else if (selectedTable === "fashion_products") {
        basePayload.category_id = newProduct.categoryId || null;
        basePayload.subcategory_id = newProduct.subcategoryId || null;
      }

      const { data, error } = await supabase.from(selectedTable).insert([basePayload]);
      if (error) throw error;

      toast({ title: "Product Created", description: `Added ${newProduct.name} successfully!` });
      setIsAddOpen(false);
      setNewProduct({
        name: "",
        price: "",
        categoryId: "",
        subcategoryId: "",
        weightOrFabric: "",
        description: "",
        main_image: "",
      });
      fetchProducts();
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Create Failed",
        description: err.message || "Failed to add product",
      });
    } finally {
      setIsSavingProduct(false);
    }
  };

  // Filter subcategories for the selected category
  const filteredSubcategories = subcategories.filter((sub) => {
    if (selectedCategory === "all") return true;
    return sub.parent_id === selectedCategory || sub.parent_category_id === selectedCategory;
  });

  // Filter products
  const filteredProducts = products.filter((p) => {
    // Category match
    if (selectedCategory !== "all") {
      const matchCat =
        p.category_id === selectedCategory ||
        p.silver_category_id === selectedCategory ||
        p.saree_category_id === selectedCategory;
      if (!matchCat) return false;
    }

    // Subcategory match
    if (selectedSubcategory !== "all" && p.subcategory_id !== selectedSubcategory) {
      return false;
    }

    // Text search
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()));
    if (!matchesSearch) return false;

    // Image filter
    if (filterType === "missing") return !p.main_image || p.main_image.trim() === "";
    if (filterType === "with_images") return Boolean(p.main_image && p.main_image.trim() !== "");
    return true;
  });

  const productsWithoutImages = products.filter(
    (p) => !p.main_image || p.main_image.trim() === ""
  );

  const getStatusIcon = (status: GenerationStatus) => {
    switch (status) {
      case "generating":
        return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />;
      case "done":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: GenerationStatus) => {
    switch (status) {
      case "generating":
        return <Badge className="bg-blue-100 text-blue-700">Generating...</Badge>;
      case "done":
        return <Badge className="bg-green-100 text-green-700">Done</Badge>;
      case "failed":
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return null;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold flex items-center gap-2">
              <Sparkles className="h-8 w-8 text-primary" />
              AI Product Images & Studio
            </h1>
            <p className="text-muted-foreground mt-1">
              Generate category-accurate AI product images, manage catalogs & add new items
            </p>
          </div>

          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" onClick={fetchProducts} disabled={generating || loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button
              onClick={() => setIsAddOpen(true)}
              className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Plus className="h-4 w-4" />
              Add New Product
            </Button>
            <Button
              onClick={generateAll}
              disabled={generating || productsWithoutImages.length === 0}
              className="gap-2"
            >
              <Wand2 className="h-4 w-4" />
              Generate All ({productsWithoutImages.length} without images)
            </Button>
          </div>
        </div>

        {/* Collection Selector Tabs */}
        <Tabs
          value={selectedTable}
          onValueChange={(val: any) => setSelectedTable(val)}
          className="w-full"
        >
          <TabsList className="grid grid-cols-2 sm:grid-cols-4 max-w-2xl">
            <TabsTrigger value="products">Gold Products</TabsTrigger>
            <TabsTrigger value="silver_products">Silver Products</TabsTrigger>
            <TabsTrigger value="saree_products">Saree Products</TabsTrigger>
            <TabsTrigger value="fashion_products">Fashion Products</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Progress Bar during Batch Generation */}
        {generating && (
          <Card className="border-primary/50 bg-primary/5">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-primary">Generating AI Images...</span>
                  <span className="text-muted-foreground font-mono">
                    {progress.current} / {progress.total}
                  </span>
                </div>
                <Progress value={(progress.current / progress.total) * 100} />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Summary Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card
            className={`cursor-pointer transition-all ${filterType === "all" ? "ring-2 ring-primary" : ""}`}
            onClick={() => setFilterType("all")}
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Products
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{products.length}</p>
            </CardContent>
          </Card>
          <Card
            className={`cursor-pointer transition-all ${filterType === "with_images" ? "ring-2 ring-green-500" : ""}`}
            onClick={() => setFilterType("with_images")}
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                With Images
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-600">
                {products.length - productsWithoutImages.length}
              </p>
            </CardContent>
          </Card>
          <Card
            className={`cursor-pointer transition-all ${filterType === "missing" ? "ring-2 ring-orange-500" : ""}`}
            onClick={() => setFilterType("missing")}
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Without Images
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-orange-600">
                {productsWithoutImages.length}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Category & Search Filter Bar */}
        <div className="p-4 rounded-xl border bg-card space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by product name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* Category Dropdown */}
            <div className="flex items-center gap-2">
              <Label className="text-xs font-semibold uppercase text-muted-foreground whitespace-nowrap">
                Category:
              </Label>
              <Select
                value={selectedCategory}
                onValueChange={(val) => {
                  setSelectedCategory(val);
                  setSelectedSubcategory("all");
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories ({categories.length})</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Subcategory Dropdown (Gold & Fashion only) */}
            {subcategories.length > 0 ? (
              <div className="flex items-center gap-2">
                <Label className="text-xs font-semibold uppercase text-muted-foreground whitespace-nowrap">
                  Subcategory:
                </Label>
                <Select
                  value={selectedSubcategory}
                  onValueChange={(val) => setSelectedSubcategory(val)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="All Subcategories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Subcategories</SelectItem>
                    {filteredSubcategories.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="text-xs text-muted-foreground flex items-center justify-end">
                Showing {filteredProducts.length} filtered items
              </div>
            )}
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Loading products from database...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center space-y-3">
              <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto opacity-50" />
              <p className="text-muted-foreground font-medium">
                No products found matching your current filters.
              </p>
              <Button onClick={() => setIsAddOpen(true)} variant="outline" className="gap-2">
                <Plus className="h-4 w-4" />
                Add Your First Product Here
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map((product) => (
              <Card key={product.id} className="overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow">
                <div>
                  <div className="aspect-square bg-muted relative overflow-hidden group">
                    {product.main_image ? (
                      <img
                        src={product.main_image}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80";
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground/50 bg-secondary/30">
                        <ImageIcon className="h-12 w-12 mb-2" />
                        <span className="text-xs">No image assigned</span>
                      </div>
                    )}
                    {product.genStatus !== "idle" && (
                      <div className="absolute top-2 right-2 bg-background/90 backdrop-blur rounded p-1 shadow">
                        {getStatusIcon(product.genStatus)}
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4 space-y-2">
                    <div>
                      <h3 className="font-semibold text-sm line-clamp-1" title={product.name}>
                        {product.name}
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                        {product.short_description || product.description || "No description provided"}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      {getStatusBadge(product.genStatus)}
                      {(product.weight || product.fabric) && (
                        <span className="text-xs font-mono text-muted-foreground">
                          {product.weight || product.fabric}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </div>

                <div className="p-4 pt-0 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      size="sm"
                      variant={product.genStatus === "failed" ? "destructive" : "default"}
                      onClick={() => generateForProduct(product.id)}
                      disabled={product.genStatus === "generating" || generating}
                      className="gap-1.5"
                    >
                      {product.genStatus === "generating" ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Generating</span>
                        </>
                      ) : product.genStatus === "failed" ? (
                        <>
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span>Retry</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Generate AI</span>
                        </>
                      )}
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditProduct(product);
                        setEditImageUrl(product.main_image || "");
                      }}
                      className="gap-1.5"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit URL</span>
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Edit Image Modal */}
        <Dialog open={Boolean(editProduct)} onOpenChange={(open) => !open && setEditProduct(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Update Image - {editProduct?.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div>
                <Label htmlFor="image-url">Image URL</Label>
                <Input
                  id="image-url"
                  placeholder="https://..."
                  value={editImageUrl}
                  onChange={(e) => setEditImageUrl(e.target.value)}
                  className="mt-1"
                />
              </div>
              {editImageUrl && (
                <div className="space-y-1">
                  <Label>Preview</Label>
                  <div className="h-48 w-full rounded border bg-muted overflow-hidden flex items-center justify-center">
                    <img
                      src={editImageUrl}
                      alt="Preview"
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditProduct(null)}>
                Cancel
              </Button>
              <Button onClick={handleSaveManualImage}>Save Image</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Add Product Modal */}
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-primary" />
                Add New Product ({selectedTable.replace("_", " ").toUpperCase()})
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div>
                <Label htmlFor="prod-name">Product Name *</Label>
                <Input
                  id="prod-name"
                  placeholder="e.g. Royal Antique Bridal Necklace"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Category</Label>
                  <Select
                    value={newProduct.categoryId}
                    onValueChange={(val) => setNewProduct({ ...newProduct, categoryId: val, subcategoryId: "" })}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {subcategories.length > 0 ? (
                  <div>
                    <Label>Subcategory</Label>
                    <Select
                      value={newProduct.subcategoryId}
                      onValueChange={(val) => setNewProduct({ ...newProduct, subcategoryId: val })}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select Subcategory" />
                      </SelectTrigger>
                      <SelectContent>
                        {subcategories
                          .filter((s) => !newProduct.categoryId || s.parent_id === newProduct.categoryId || s.parent_category_id === newProduct.categoryId)
                          .map((s) => (
                            <SelectItem key={s.id} value={s.id}>
                              {s.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                ) : (
                  <div>
                    <Label>Price (₹)</Label>
                    <Input
                      type="number"
                      placeholder="e.g. 45000"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                {subcategories.length > 0 && (
                  <div>
                    <Label>Price (₹)</Label>
                    <Input
                      type="number"
                      placeholder="e.g. 45000"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                )}
                <div>
                  <Label>
                    {selectedTable === "saree_products" ? "Fabric Type" : "Weight / Specification"}
                  </Label>
                  <Input
                    placeholder={selectedTable === "saree_products" ? "e.g. Pure Mulberry Silk" : "e.g. 35.5g"}
                    value={newProduct.weightOrFabric}
                    onChange={(e) => setNewProduct({ ...newProduct, weightOrFabric: e.target.value })}
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="prod-desc">Description</Label>
                <Textarea
                  id="prod-desc"
                  placeholder="Detailed product features & craftsmanship..."
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  rows={3}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="prod-img">Initial Image URL (Optional - Or generate via AI after saving)</Label>
                <Input
                  id="prod-img"
                  placeholder="https://..."
                  value={newProduct.main_image}
                  onChange={(e) => setNewProduct({ ...newProduct, main_image: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleCreateProduct}
                disabled={isSavingProduct || !newProduct.name.trim()}
                className="bg-primary hover:bg-primary/90"
              >
                {isSavingProduct ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Create Product"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AIProductImages;
