import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Image as ImageIcon, Upload, Search, FileSpreadsheet } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useNavigate } from "react-router-dom";

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  short_description: string;
  price: number;
  weight: string;
  features: string[];
  category_id: string;
  subcategory_id: string;
  main_image: string;
  gallery_images: string[];
  is_featured: boolean;
  is_active: boolean;
  meta_title: string;
  meta_description: string;
  sort_order: number;
  created_at: string;
}

interface Category {
  id: string;
  name: string;
  parent_id: string | null;
}

const DEFAULT_ADMIN_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    name: "Royal Antique Gold Haara",
    slug: "royal-antique-gold-haara",
    category_id: "cat-haara",
    price: 185000,
    weight: "45.5g",
    main_image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600",
    description: "Traditional 22K antique gold long haara with Goddess Lakshmi temple medallion.",
    short_description: "22K Antique Temple Gold Haara",
    features: ["22K BIS Hallmarked", "Handcrafted Temple Medallion", "Lifetime Guarantee"],
    gallery_images: [],
    is_featured: true,
    is_active: true,
    sort_order: 1
  },
  {
    id: "prod-2",
    name: "Classic Temple Gold Necklace",
    slug: "classic-temple-gold-necklace",
    category_id: "cat-necklace",
    price: 145000,
    weight: "32.0g",
    main_image: "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=600",
    description: "Handcrafted 22K gold necklace with intricate floral & peacock carving.",
    short_description: "22K Gold Floral Necklace",
    features: ["22K BIS Hallmarked", "Peacock Design", "Adjustable Hook"],
    gallery_images: [],
    is_featured: true,
    is_active: true,
    sort_order: 2
  },
  {
    id: "prod-3",
    name: "Heritage Diamond & Gold Choker",
    slug: "heritage-diamond-gold-choker",
    category_id: "cat-chokers",
    price: 210000,
    weight: "38.2g",
    main_image: "https://images.unsplash.com/photo-1611591475140-1a6e9a66d0c2?w=600",
    description: "Luxury choker necklace studded with gemstones & sparkling diamonds.",
    short_description: "18K Gold Diamond Choker",
    features: ["VVS Diamonds", "18K Gold Base", "Uncut Emerald Accents"],
    gallery_images: [],
    is_featured: true,
    is_active: true,
    sort_order: 3
  },
  {
    id: "prod-4",
    name: "Grand Bridal Heritage Set",
    slug: "grand-bridal-heritage-set",
    category_id: "cat-bridal-set",
    price: 450000,
    weight: "110.0g",
    main_image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600",
    description: "Complete royal bridal collection including short choker, long haara, and jhumkas.",
    short_description: "22K Full Bridal Jewellery Set",
    features: ["Full Bridal Ensemble", "22K Hallmarked Gold", "Custom Velvet Box"],
    gallery_images: [],
    is_featured: true,
    is_active: true,
    sort_order: 4
  }
];

const ProductManagement = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>(DEFAULT_ADMIN_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    short_description: "",
    price: 0,
    weight: "",
    features: [] as string[],
    category_id: "",
    subcategory_id: "",
    main_image: "",
    gallery_images: [] as string[],
    is_featured: false,
    is_active: true,
    meta_title: "",
    meta_description: "",
    sort_order: 0,
  });
  const [featureInput, setFeatureInput] = useState("");
  const [mainImageFile, setMainImageFile] = useState<File | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('sort_order', { ascending: true });

      if (!error && data && data.length > 0) {
        setProducts(data);
      } else {
        setProducts(DEFAULT_ADMIN_PRODUCTS);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts(DEFAULT_ADMIN_PRODUCTS);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name, parent_id')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const generateSlug = (name: string) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  };

  const uploadImage = async (file: File): Promise<string> => {
    const { uploadToB2 } = await import('@/lib/b2Upload');
    return uploadToB2(file, 'products');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.category_id) {
      toast({
        variant: "destructive",
        title: "Category Required",
        description: "Please select a category before saving the product.",
      });
      return;
    }

    setLoading(true);

    try {
      let mainImageUrl = formData.main_image;
      
      if (mainImageFile) {
        mainImageUrl = await uploadImage(mainImageFile);
      }

      const productData = {
        name: formData.name,
        slug: generateSlug(formData.name),
        description: formData.description,
        short_description: formData.short_description,
        price: formData.price,
        weight: formData.weight,
        features: formData.features,
        category_id: formData.category_id || null,
        subcategory_id: formData.subcategory_id || null,
        main_image: mainImageUrl,
        gallery_images: formData.gallery_images,
        is_featured: formData.is_featured,
        is_active: formData.is_active,
        meta_title: formData.meta_title || formData.name,
        meta_description: formData.meta_description || formData.short_description,
        sort_order: formData.sort_order,
      };

      let result;
      if (editingProduct) {
        result = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingProduct.id);
      } else {
        result = await supabase
          .from('products')
          .insert([productData]);
      }

      if (result.error) throw result.error;

      toast({
        title: "Success",
        description: `Product ${editingProduct ? 'updated' : 'created'} successfully`,
      });

      setDialogOpen(false);
      resetForm();
      fetchProducts();
    } catch (error) {
      console.error('Error saving product:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save product",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || "",
      short_description: product.short_description || "",
      price: product.price || 0,
      weight: product.weight || "",
      features: product.features || [],
      category_id: product.category_id || "",
      subcategory_id: product.subcategory_id || "",
      main_image: product.main_image || "",
      gallery_images: product.gallery_images || [],
      is_featured: product.is_featured,
      is_active: product.is_active,
      meta_title: product.meta_title || "",
      meta_description: product.meta_description || "",
      sort_order: product.sort_order,
    });
    setDialogOpen(true);
  };

  const handleDelete = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Product deleted successfully",
      });
      fetchProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete product",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      short_description: "",
      price: 0,
      weight: "",
      features: [],
      category_id: "",
      subcategory_id: "",
      main_image: "",
      gallery_images: [],
      is_featured: false,
      is_active: true,
      meta_title: "",
      meta_description: "",
      sort_order: 0,
    });
    setEditingProduct(null);
    setMainImageFile(null);
    setFeatureInput("");
  };

  const addFeature = () => {
    if (featureInput.trim()) {
      setFormData({
        ...formData,
        features: [...formData.features, featureInput.trim()]
      });
      setFeatureInput("");
    }
  };

  const removeFeature = (index: number) => {
    setFormData({
      ...formData,
      features: formData.features.filter((_, i) => i !== index)
    });
  };

  const getMainCategories = () => {
    return categories.filter(cat => !cat.parent_id);
  };

  const getSubCategories = (parentId: string) => {
    return categories.filter(cat => cat.parent_id === parentId);
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category?.name || '';
  };

  const filteredProducts = products.filter(product => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      product.name.toLowerCase().includes(query) ||
      product.description?.toLowerCase().includes(query) ||
      getCategoryName(product.category_id).toLowerCase().includes(query)
    );
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-display font-bold">Product Management</h1>
            <p className="text-muted-foreground">Manage your jewelry products</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate('/admin/product-import')}>
              <FileSpreadsheet className="h-4 w-4 mr-2" />
              Import from Excel
            </Button>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Product
                </Button>
              </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Product Name</label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="e.g., Gold Wedding Ring"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Price (₹)</label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value) || 0})}
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Main Category <span className="text-red-500">*</span></label>
                    <Select
                      value={formData.category_id} 
                      onValueChange={(value) => setFormData({...formData, category_id: value, subcategory_id: ""})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {getMainCategories().map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Sub Category</label>
                    <Select 
                      value={formData.subcategory_id} 
                      onValueChange={(value) => setFormData({...formData, subcategory_id: value})}
                      disabled={!formData.category_id}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select subcategory" />
                      </SelectTrigger>
                      <SelectContent>
                        {getSubCategories(formData.category_id).map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Short Description</label>
                  <Textarea
                    value={formData.short_description}
                    onChange={(e) => setFormData({...formData, short_description: e.target.value})}
                    placeholder="Brief product description..."
                    rows={2}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Full Description</label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Detailed product description..."
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Weight</label>
                    <Input
                      value={formData.weight}
                      onChange={(e) => setFormData({...formData, weight: e.target.value})}
                      placeholder="e.g., 5.2g, 10 grams"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Sort Order</label>
                    <Input
                      type="number"
                      value={formData.sort_order}
                      onChange={(e) => setFormData({...formData, sort_order: parseInt(e.target.value) || 0})}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Features</label>
                  <div className="flex gap-2 mb-2">
                    <Input
                      value={featureInput}
                      onChange={(e) => setFeatureInput(e.target.value)}
                      placeholder="Add a product feature..."
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                    />
                    <Button type="button" onClick={addFeature}>Add</Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.features.map((feature, index) => (
                      <Badge key={index} variant="secondary" className="cursor-pointer" onClick={() => removeFeature(index)}>
                        {feature} ×
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Main Product Image</label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setMainImageFile(e.target.files?.[0] || null)}
                  />
                  {formData.main_image && (
                    <div className="mt-2">
                      <img 
                        src={formData.main_image} 
                        alt="Current" 
                        className="h-20 w-20 object-cover rounded"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Meta Title (SEO)</label>
                    <Input
                      value={formData.meta_title}
                      onChange={(e) => setFormData({...formData, meta_title: e.target.value})}
                      placeholder="SEO title..."
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Meta Description (SEO)</label>
                    <Input
                      value={formData.meta_description}
                      onChange={(e) => setFormData({...formData, meta_description: e.target.value})}
                      placeholder="SEO description..."
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-6">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="is_featured"
                      checked={formData.is_featured}
                      onChange={(e) => setFormData({...formData, is_featured: e.target.checked})}
                    />
                    <label htmlFor="is_featured" className="text-sm font-medium">Featured Product</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="is_active"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                    />
                    <label htmlFor="is_active" className="text-sm font-medium">Active</label>
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Saving...' : editingProduct ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Search Bar */}
        <Card>
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search products by name, description, or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          {loading ? (
            <div className="text-center py-8">Loading products...</div>
          ) : filteredProducts.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">
                  {products.length === 0 ? 'No products found. Create your first product!' : 'No products match your search.'}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredProducts.map((product) => (
              <Card key={product.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {product.main_image ? (
                        <img 
                          src={product.main_image} 
                          alt={product.name}
                          className="h-20 w-20 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="h-20 w-20 bg-gray-200 rounded-lg flex items-center justify-center">
                          <ImageIcon className="h-8 w-8 text-gray-400" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-semibold text-lg">{product.name}</h3>
                        {product.short_description && (
                          <p className="text-muted-foreground text-sm">{product.short_description}</p>
                        )}
                        <div className="flex items-center space-x-4 mt-2">
                          {product.price > 0 && (
                            <span className="text-lg font-bold text-primary">₹{product.price.toLocaleString()}</span>
                          )}
                          {product.weight && (
                            <span className="text-sm text-muted-foreground">Weight: {product.weight}</span>
                          )}
                        </div>
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge variant={product.is_active ? "default" : "secondary"}>
                            {product.is_active ? "Active" : "Inactive"}
                          </Badge>
                          {product.is_featured && (
                            <Badge variant="outline">Featured</Badge>
                          )}
                          {product.category_id && (
                            <Badge variant="outline">{getCategoryName(product.category_id)}</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(product)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(product.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default ProductManagement;