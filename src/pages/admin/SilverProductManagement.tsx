import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Upload, ToggleLeft, ToggleRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface SilverCategory {
  id: string;
  name: string;
  slug: string;
}

interface SilverProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  short_description: string;
  price: number;
  weight: string;
  purity: string;
  features: string[];
  main_image: string;
  gallery_images: string[];
  silver_category_id: string;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  silver_categories?: SilverCategory;
}

import { DEFAULT_SILVER_PRODUCTS, DEFAULT_SILVER_CATEGORIES } from "@/data/silverData";

const SilverProductManagement = () => {
  const { toast } = useToast();
  const [products, setProducts] = useState<any[]>(DEFAULT_SILVER_PRODUCTS);
  const [categories, setCategories] = useState<any[]>(DEFAULT_SILVER_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<SilverProduct | null>(null);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    short_description: "",
    price: 0,
    weight: "",
    purity: "",
    features: [] as string[],
    main_image: "",
    gallery_images: [] as string[],
    silver_category_id: "",
    is_featured: false,
    is_active: true,
    sort_order: 0,
  });

  const [featuresInput, setFeaturesInput] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch categories
      const { data: categoriesData, error: categoriesError } = await supabase
        .from("silver_categories")
        .select("*")
        .eq("is_active", true)
        .order("name");

      if (categoriesError || !categoriesData || categoriesData.length === 0) {
        setCategories(DEFAULT_SILVER_CATEGORIES);
      } else {
        setCategories(categoriesData);
      }

      // Fetch products
      const { data: productsData, error: productsError } = await supabase
        .from("silver_products")
        .select(`
          *,
          silver_categories (
            id,
            name,
            slug
          )
        `)
        .order("sort_order", { ascending: true });

      if (productsError || !productsData || productsData.length === 0) {
        setProducts(DEFAULT_SILVER_PRODUCTS);
      } else {
        setProducts(productsData);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setCategories(DEFAULT_SILVER_CATEGORIES);
      setProducts(DEFAULT_SILVER_PRODUCTS);
    } finally {
      setLoading(false);
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();
  };

  const handleNameChange = (name: string) => {
    setFormData({
      ...formData,
      name,
      slug: generateSlug(name),
    });
  };

  const handleImageUpload = async (file: File, isGallery = false) => {
    try {
      setUploading(true);
      const { uploadToB2 } = await import('@/lib/b2Upload');
      const publicUrl = await uploadToB2(file, 'silver-products');

      if (isGallery) {
        setFormData({
          ...formData,
          gallery_images: [...formData.gallery_images, publicUrl]
        });
      } else {
        setFormData({ ...formData, main_image: publicUrl });
      }

      toast({
        title: "Success",
        description: "Image uploaded successfully",
      });
    } catch (error) {
      console.error("Error uploading image:", error);
      toast({
        title: "Error",
        description: "Failed to upload image",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      if (!formData.name || !formData.slug || !formData.silver_category_id) {
        toast({
          title: "Error",
          description: "Name, slug, and category are required",
          variant: "destructive",
        });
        return;
      }

      const featuresArray = featuresInput
        .split(",")
        .map(f => f.trim())
        .filter(f => f.length > 0);

      const productData = {
        ...formData,
        features: featuresArray
      };

      if (editingProduct) {
        const { error } = await supabase
          .from("silver_products")
          .update(productData)
          .eq("id", editingProduct.id);

        if (error) throw error;
        toast({
          title: "Success",
          description: "Silver product updated successfully",
        });
      } else {
        const { error } = await supabase
          .from("silver_products")
          .insert([productData]);

        if (error) throw error;
        toast({
          title: "Success",
          description: "Silver product created successfully",
        });
      }

      setDialogOpen(false);
      setEditingProduct(null);
      resetForm();
      fetchData();
    } catch (error) {
      console.error("Error saving product:", error);
      toast({
        title: "Error",
        description: "Failed to save silver product",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      slug: "",
      description: "",
      short_description: "",
      price: 0,
      weight: "",
      purity: "",
      features: [],
      main_image: "",
      gallery_images: [],
      silver_category_id: "",
      is_featured: false,
      is_active: true,
      sort_order: 0,
    });
    setFeaturesInput("");
  };

  const handleEdit = (product: SilverProduct) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      slug: product.slug,
      description: product.description || "",
      short_description: product.short_description || "",
      price: product.price || 0,
      weight: product.weight || "",
      purity: product.purity || "",
      features: product.features || [],
      main_image: product.main_image || "",
      gallery_images: product.gallery_images || [],
      silver_category_id: product.silver_category_id || "",
      is_featured: product.is_featured,
      is_active: product.is_active,
      sort_order: product.sort_order,
    });
    setFeaturesInput((product.features || []).join(", "));
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this silver product?")) return;

    try {
      const { error } = await supabase
        .from("silver_products")
        .delete()
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Silver product deleted successfully",
      });
      fetchData();
    } catch (error) {
      console.error("Error deleting product:", error);
      toast({
        title: "Error",
        description: "Failed to delete silver product",
        variant: "destructive",
      });
    }
  };

  const toggleActive = async (product: SilverProduct) => {
    try {
      const { error } = await supabase
        .from("silver_products")
        .update({ is_active: !product.is_active })
        .eq("id", product.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Silver product ${!product.is_active ? "activated" : "deactivated"}`,
      });
      fetchData();
    } catch (error) {
      console.error("Error toggling product status:", error);
      toast({
        title: "Error",
        description: "Failed to update silver product status",
        variant: "destructive",
      });
    }
  };

  const removeGalleryImage = (index: number) => {
    const newGalleryImages = formData.gallery_images.filter((_, i) => i !== index);
    setFormData({ ...formData, gallery_images: newGalleryImages });
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Silver Product Management</h1>
            <p className="text-muted-foreground">Manage silver jewelry products</p>
          </div>
          
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Silver Product
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingProduct ? "Edit Silver Product" : "Add Silver Product"}
                </DialogTitle>
                <DialogDescription>
                  Fill in the details for the silver product.
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Name *</label>
                    <Input
                      value={formData.name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="Product name"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Slug *</label>
                    <Input
                      value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                      placeholder="product-slug"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Category *</label>
                  <Select
                    value={formData.silver_category_id}
                    onValueChange={(value) => setFormData({ ...formData, silver_category_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium">Short Description</label>
                  <Input
                    value={formData.short_description}
                    onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                    placeholder="Brief description"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Description</label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Detailed description"
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium">Price (₹)</label>
                    <Input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Weight</label>
                    <Input
                      value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                      placeholder="e.g., 5-8 grams"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Purity</label>
                    <Input
                      value={formData.purity}
                      onChange={(e) => setFormData({ ...formData, purity: e.target.value })}
                      placeholder="e.g., 925 Sterling"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Features (comma separated)</label>
                  <Input
                    value={featuresInput}
                    onChange={(e) => setFeaturesInput(e.target.value)}
                    placeholder="Handcrafted, Sterling Silver, Antique Finish"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Main Image</label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload(file, false);
                    }}
                    disabled={uploading}
                  />
                  {formData.main_image && (
                    <div className="mt-2">
                      <img
                        src={formData.main_image}
                        alt="Main preview"
                        className="w-20 h-20 object-cover rounded"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium">Gallery Images</label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload(file, true);
                    }}
                    disabled={uploading}
                  />
                  {formData.gallery_images.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {formData.gallery_images.map((image, index) => (
                        <div key={index} className="relative">
                          <img
                            src={image}
                            alt={`Gallery ${index + 1}`}
                            className="w-16 h-16 object-cover rounded"
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            className="absolute -top-2 -right-2 h-6 w-6"
                            onClick={() => removeGalleryImage(index)}
                          >
                            ×
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium">Sort Order</label>
                  <Input
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={formData.is_featured}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_featured: checked })}
                    />
                    <label className="text-sm font-medium">Featured</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={formData.is_active}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                    />
                    <label className="text-sm font-medium">Active</label>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setDialogOpen(false);
                    setEditingProduct(null);
                    resetForm();
                  }}
                >
                  Cancel
                </Button>
                <Button onClick={handleSubmit} disabled={uploading}>
                  {uploading ? "Uploading..." : editingProduct ? "Update" : "Create"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4">
          {products.map((product) => (
            <Card key={product.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {product.main_image && (
                      <img
                        src={product.main_image}
                        alt={product.name}
                        className="w-16 h-16 object-cover rounded"
                      />
                    )}
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {product.name}
                        <Badge variant={product.is_active ? "default" : "secondary"}>
                          {product.is_active ? "Active" : "Inactive"}
                        </Badge>
                        {product.is_featured && <Badge variant="outline">Featured</Badge>}
                      </CardTitle>
                      <CardDescription>
                        {product.silver_categories?.name} | ₹{product.price?.toLocaleString()} | {product.weight}
                      </CardDescription>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleActive(product)}
                    >
                      {product.is_active ? (
                        <ToggleRight className="h-4 w-4" />
                      ) : (
                        <ToggleLeft className="h-4 w-4" />
                      )}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(product)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(product.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              {product.short_description && (
                <CardContent>
                  <p className="text-sm text-muted-foreground">{product.short_description}</p>
                  {product.features && product.features.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {product.features.map((feature, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export default SilverProductManagement;