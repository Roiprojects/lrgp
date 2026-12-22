import { useState, useEffect } from "react";
import { Plus, Edit, Trash2, Upload, X, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import AdminLayout from "@/components/admin/AdminLayout";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

// Import saree product images for fallback display
import sareeBaranasi1 from "@/assets/saree-prod-banarasi-1.jpg";
import sareeBaranasi2 from "@/assets/saree-prod-banarasi-2.jpg";
import sareeKanchi1 from "@/assets/saree-prod-kanchi-1.jpg";
import sareeKanchi2 from "@/assets/saree-prod-kanchi-2.jpg";
import sareeMysore1 from "@/assets/saree-prod-mysore-1.jpg";
import sareeMysore2 from "@/assets/saree-prod-mysore-2.jpg";
import sareePatola1 from "@/assets/saree-prod-patola-1.jpg";
import sareePatola2 from "@/assets/saree-prod-patola-2.jpg";
import sareeCotton1 from "@/assets/saree-prod-cotton-1.jpg";
import sareeCotton2 from "@/assets/saree-prod-cotton-2.jpg";
import sareeDesigner1 from "@/assets/saree-prod-designer-1.jpg";
import sareeDesigner2 from "@/assets/saree-prod-designer-2.jpg";
import sareeFancy1 from "@/assets/saree-prod-fancy-1.jpg";
import sareeFancy2 from "@/assets/saree-prod-fancy-2.jpg";
import sareeSemiKanchi1 from "@/assets/saree-prod-semikanchi-1.jpg";
import sareeSemiKanchi2 from "@/assets/saree-prod-semikanchi-2.jpg";
import sareeSemiMysore1 from "@/assets/saree-prod-semimysore-1.jpg";
import sareeSemiMysore2 from "@/assets/saree-prod-semimysore-2.jpg";
import sareePureSilk1 from "@/assets/saree-prod-puresilk-1.jpg";
import sareePureSilk2 from "@/assets/saree-prod-puresilk-2.jpg";
import sareeGeorgette1 from "@/assets/saree-prod-georgette-1.jpg";
import sareeGeorgette2 from "@/assets/saree-prod-georgette-2.jpg";
import sareeChettinad1 from "@/assets/saree-prod-chettinad-1.jpg";
import sareeChettinad2 from "@/assets/saree-prod-chettinad-2.jpg";

const sareeProductImageMap: Record<string, string> = {
  "royal-banarasi-bridal": sareeBaranasi1,
  "gold-tissue-banarasi": sareeBaranasi2,
  "purple-kanchi-silk": sareeKanchi1,
  "maroon-kanchi-pattu": sareeKanchi2,
  "royal-blue-mysore-silk": sareeMysore1,
  "green-mysore-crepe": sareeMysore2,
  "green-patola-silk": sareePatola1,
  "red-rajkot-patola": sareePatola2,
  "peach-cotton-handloom": sareeCotton1,
  "white-khadi-cotton": sareeCotton2,
  "golden-designer-party": sareeDesigner1,
  "black-sequin-designer": sareeDesigner2,
  "purple-fancy-silk": sareeFancy1,
  "pink-fancy-saree": sareeFancy2,
  "maroon-semi-kanchivaram": sareeSemiKanchi1,
  "green-semi-kanchivaram": sareeSemiKanchi2,
  "pink-semi-mysore-silk": sareeSemiMysore1,
  "yellow-semi-mysore-silk": sareeSemiMysore2,
  "navy-pure-silk": sareePureSilk1,
  "wine-pure-silk": sareePureSilk2,
  "red-georgette-saree": sareeGeorgette1,
  "black-georgette-saree": sareeGeorgette2,
  "blue-chettinad-cotton": sareeChettinad1,
  "brown-chettinad-cotton": sareeChettinad2,
};

interface SareeProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  short_description: string;
  saree_category_id: string;
  price: number;
  fabric: string;
  color: string;
  pattern: string;
  occasion: string;
  care_instructions: string;
  main_image: string;
  gallery_images: string[];
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  meta_title: string;
  meta_description: string;
  created_at: string;
  updated_at: string;
}

interface SareeCategory {
  id: string;
  name: string;
  slug: string;
}

import { DEFAULT_SAREE_PRODUCTS, DEFAULT_SAREE_CATEGORIES } from "@/data/sareeData";

const SareeProductManagement = () => {
  const { toast } = useToast();
  const [products, setProducts] = useState<any[]>(DEFAULT_SAREE_PRODUCTS);
  const [categories, setCategories] = useState<any[]>(DEFAULT_SAREE_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<SareeProduct | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    short_description: "",
    saree_category_id: "",
    price: 0,
    fabric: "",
    color: "",
    pattern: "",
    occasion: "",
    care_instructions: "",
    main_image: "",
    gallery_images: [] as string[],
    is_featured: false,
    is_active: true,
    sort_order: 0,
    meta_title: "",
    meta_description: ""
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('saree_products')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error || !data || data.length === 0) {
        setProducts(DEFAULT_SAREE_PRODUCTS);
      } else {
        setProducts(data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts(DEFAULT_SAREE_PRODUCTS);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('saree_categories')
        .select('id, name, slug')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (error || !data || data.length === 0) {
        setCategories(DEFAULT_SAREE_CATEGORIES);
      } else {
        setCategories(data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategories(DEFAULT_SAREE_CATEGORIES);
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
      ...(field === 'name' && { 
        slug: generateSlug(value),
        meta_title: value.length > 0 ? `${value} - Saree Collection` : ""
      })
    }));
  };

  const handleMainImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { uploadToB2 } = await import('@/lib/b2Upload');
      const publicUrl = await uploadToB2(file, 'saree-products');

      setFormData(prev => ({
        ...prev,
        main_image: publicUrl
      }));

      toast({
        title: "Success",
        description: "Main image uploaded successfully",
      });
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to upload image",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleGalleryUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    setUploadingGallery(true);
    try {
      const uploadPromises = Array.from(files).map(async (file) => {
        const { uploadToB2 } = await import('@/lib/b2Upload');
        return uploadToB2(file, 'saree-products');
      });

      const uploadedUrls = await Promise.all(uploadPromises);
      
      setFormData(prev => ({
        ...prev,
        gallery_images: [...prev.gallery_images, ...uploadedUrls]
      }));

      toast({
        title: "Success",
        description: "Gallery images uploaded successfully",
      });
    } catch (error) {
      console.error('Error uploading gallery images:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to upload gallery images",
      });
    } finally {
      setUploadingGallery(false);
    }
  };

  const removeGalleryImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      gallery_images: prev.gallery_images.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingProduct) {
        const { error } = await supabase
          .from('saree_products')
          .update(formData)
          .eq('id', editingProduct.id);

        if (error) throw error;
        
        toast({
          title: "Success",
          description: "Saree product updated successfully",
        });
      } else {
        const { error } = await supabase
          .from('saree_products')
          .insert([formData]);

        if (error) throw error;
        
        toast({
          title: "Success",
          description: "Saree product created successfully",
        });
      }

      setIsDialogOpen(false);
      setEditingProduct(null);
      resetForm();
      fetchProducts();
    } catch (error: any) {
      console.error('Error saving product:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to save saree product",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      slug: "",
      description: "",
      short_description: "",
      saree_category_id: "",
      price: 0,
      fabric: "",
      color: "",
      pattern: "",
      occasion: "",
      care_instructions: "",
      main_image: "",
      gallery_images: [],
      is_featured: false,
      is_active: true,
      sort_order: 0,
      meta_title: "",
      meta_description: ""
    });
  };

  const handleEdit = (product: SareeProduct) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      slug: product.slug,
      description: product.description || "",
      short_description: product.short_description || "",
      saree_category_id: product.saree_category_id,
      price: product.price || 0,
      fabric: product.fabric || "",
      color: product.color || "",
      pattern: product.pattern || "",
      occasion: product.occasion || "",
      care_instructions: product.care_instructions || "",
      main_image: product.main_image || "",
      gallery_images: product.gallery_images || [],
      is_featured: product.is_featured,
      is_active: product.is_active,
      sort_order: product.sort_order,
      meta_title: product.meta_title || "",
      meta_description: product.meta_description || ""
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this saree product?")) return;

    try {
      const { error } = await supabase
        .from('saree_products')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Saree product deleted successfully",
      });
      fetchProducts();
    } catch (error: any) {
      console.error('Error deleting product:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete saree product",
      });
    }
  };

  const openCreateDialog = () => {
    setEditingProduct(null);
    resetForm();
    setFormData(prev => ({
      ...prev,
      sort_order: products.length
    }));
    setIsDialogOpen(true);
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category?.name || 'Unknown';
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Saree Product Management</h1>
            <p className="text-muted-foreground">
              Manage your saree product catalog
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openCreateDialog}>
                <Plus className="h-4 w-4 mr-2" />
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingProduct ? "Edit Saree Product" : "Create Saree Product"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Product Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="slug">Slug *</Label>
                    <Input
                      id="slug"
                      value={formData.slug}
                      onChange={(e) => handleInputChange('slug', e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">Category *</Label>
                    <Select value={formData.saree_category_id} onValueChange={(value) => handleInputChange('saree_category_id', value)}>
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
                    <Label htmlFor="price">Price (₹) *</Label>
                    <Input
                      id="price"
                      type="number"
                      value={formData.price}
                      onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)}
                      required
                    />
                  </div>
                </div>

                {/* Product Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fabric">Fabric</Label>
                    <Input
                      id="fabric"
                      value={formData.fabric}
                      onChange={(e) => handleInputChange('fabric', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="color">Color</Label>
                    <Input
                      id="color"
                      value={formData.color}
                      onChange={(e) => handleInputChange('color', e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="pattern">Pattern</Label>
                    <Input
                      id="pattern"
                      value={formData.pattern}
                      onChange={(e) => handleInputChange('pattern', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="occasion">Occasion</Label>
                    <Input
                      id="occasion"
                      value={formData.occasion}
                      onChange={(e) => handleInputChange('occasion', e.target.value)}
                    />
                  </div>
                </div>

                {/* Descriptions */}
                <div>
                  <Label htmlFor="short_description">Short Description</Label>
                  <Textarea
                    id="short_description"
                    value={formData.short_description}
                    onChange={(e) => handleInputChange('short_description', e.target.value)}
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="description">Full Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    rows={4}
                  />
                </div>

                <div>
                  <Label htmlFor="care_instructions">Care Instructions</Label>
                  <Textarea
                    id="care_instructions"
                    value={formData.care_instructions}
                    onChange={(e) => handleInputChange('care_instructions', e.target.value)}
                    rows={2}
                  />
                </div>

                {/* Images */}
                <div>
                  <Label htmlFor="main_image">Main Image</Label>
                  <div className="mt-2">
                    <Input
                      id="main_image"
                      type="file"
                      accept="image/*"
                      onChange={handleMainImageUpload}
                      disabled={uploading}
                    />
                    {uploading && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Uploading image...
                      </p>
                    )}
                    {formData.main_image && (
                      <div className="mt-2 relative inline-block">
                        <img
                          src={formData.main_image}
                          alt="Main image preview"
                          className="w-32 h-32 object-cover rounded-lg"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute top-1 right-1"
                          onClick={() => handleInputChange('main_image', '')}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="gallery_images">Gallery Images</Label>
                  <div className="mt-2">
                    <Input
                      id="gallery_images"
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleGalleryUpload}
                      disabled={uploadingGallery}
                    />
                    {uploadingGallery && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Uploading gallery images...
                      </p>
                    )}
                    {formData.gallery_images.length > 0 && (
                      <div className="mt-3 grid grid-cols-4 gap-2">
                        {formData.gallery_images.map((image, index) => (
                          <div key={index} className="relative">
                            <img
                              src={image}
                              alt={`Gallery image ${index + 1}`}
                              className="w-20 h-20 object-cover rounded-lg"
                            />
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              className="absolute top-1 right-1 w-6 h-6 p-0"
                              onClick={() => removeGalleryImage(index)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* SEO & Settings */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="meta_title">Meta Title</Label>
                    <Input
                      id="meta_title"
                      value={formData.meta_title}
                      onChange={(e) => handleInputChange('meta_title', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="sort_order">Sort Order</Label>
                    <Input
                      id="sort_order"
                      type="number"
                      value={formData.sort_order}
                      onChange={(e) => handleInputChange('sort_order', parseInt(e.target.value) || 0)}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="meta_description">Meta Description</Label>
                  <Textarea
                    id="meta_description"
                    value={formData.meta_description}
                    onChange={(e) => handleInputChange('meta_description', e.target.value)}
                    rows={2}
                  />
                </div>

                <div className="flex items-center gap-6">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="is_featured"
                      checked={formData.is_featured}
                      onCheckedChange={(checked) => handleInputChange('is_featured', checked)}
                    />
                    <Label htmlFor="is_featured">Featured</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="is_active"
                      checked={formData.is_active}
                      onCheckedChange={(checked) => handleInputChange('is_active', checked)}
                    />
                    <Label htmlFor="is_active">Active</Label>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingProduct ? "Update" : "Create"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Saree Products ({products.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Image</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Fabric</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        {(product.main_image || sareeProductImageMap[product.slug]) ? (
                          <img
                            src={product.main_image || sareeProductImageMap[product.slug]}
                            alt={product.name}
                            className="w-12 h-12 object-cover rounded"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
                            <Upload className="h-4 w-4 text-muted-foreground" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{product.name}</div>
                        <div className="text-sm text-muted-foreground">{product.color}</div>
                        {product.is_featured && (
                          <Badge variant="secondary" className="mt-1">Featured</Badge>
                        )}
                      </TableCell>
                      <TableCell>{getCategoryName(product.saree_category_id)}</TableCell>
                      <TableCell>₹{product.price?.toLocaleString()}</TableCell>
                      <TableCell>{product.fabric}</TableCell>
                      <TableCell>
                        <Badge variant={product.is_active ? "default" : "secondary"}>
                          {product.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(`/saree-detail?id=${product.id}`, '_blank')}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(product)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(product.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {products.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        No saree products found. Create your first product!
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default SareeProductManagement;