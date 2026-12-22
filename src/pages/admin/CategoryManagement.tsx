import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Image as ImageIcon, Download, Upload, X, Loader2 } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { exportRowsToCsv } from '@/lib/spreadsheet';

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  parent_id: string | null;
  sort_order: number;
  is_active: boolean;
  show_in_premium_collection: boolean;
  is_featured: boolean;
  created_at: string;
}

const DEFAULT_ADMIN_CATEGORIES: Category[] = [
  { id: "cat-haara", name: "Haara", slug: "haara", description: "Traditional gold haara collections with intricate temple designs", image_url: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600", parent_id: null, sort_order: 1, is_active: true, show_in_premium_collection: true, is_featured: true },
  { id: "cat-necklace", name: "Necklace", slug: "necklace", description: "Elegant gold necklaces for every occasion", image_url: "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=600", parent_id: null, sort_order: 2, is_active: true, show_in_premium_collection: true, is_featured: true },
  { id: "cat-chokers", name: "Chokers", slug: "chokers", description: "Stunning choker necklaces in gold and diamond", image_url: "https://images.unsplash.com/photo-1611591475140-1a6e9a66d0c2?w=600", parent_id: null, sort_order: 3, is_active: true, show_in_premium_collection: true, is_featured: true },
  { id: "cat-bridal-set", name: "Bridal Set", slug: "bridal-set", description: "Complete bridal jewelry sets for your special day", image_url: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600", parent_id: null, sort_order: 4, is_active: true, show_in_premium_collection: true, is_featured: true },
  { id: "cat-studs", name: "Earrings & Studs", slug: "studs", description: "Beautiful earrings and studs in traditional & modern designs", image_url: "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=600", parent_id: null, sort_order: 5, is_active: true, show_in_premium_collection: false, is_featured: true },
  { id: "cat-chain", name: "Chains", slug: "chain", description: "Classic gold chains in various weights and patterns", image_url: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600", parent_id: null, sort_order: 6, is_active: true, show_in_premium_collection: false, is_featured: false },
  { id: "cat-bangles", name: "Bangles", slug: "bangles", description: "Exquisite gold bangles with detailed craftsmanship", image_url: "https://images.unsplash.com/photo-1611591475140-1a6e9a66d0c2?w=600", parent_id: null, sort_order: 7, is_active: true, show_in_premium_collection: true, is_featured: true },
  { id: "cat-pendants", name: "Pendants", slug: "pendants", description: "Divine and stylish gold pendants", image_url: "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=600", parent_id: null, sort_order: 8, is_active: true, show_in_premium_collection: false, is_featured: false },
  { id: "cat-bracelets", name: "Bracelets", slug: "bracelets", description: "Modern and traditional gold bracelets", image_url: "https://images.unsplash.com/photo-1611591475140-1a6e9a66d0c2?w=600", parent_id: null, sort_order: 9, is_active: true, show_in_premium_collection: false, is_featured: false },
  { id: "cat-rings", name: "Rings", slug: "rings", description: "Statement gold rings for women and men", image_url: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600", parent_id: null, sort_order: 10, is_active: true, show_in_premium_collection: false, is_featured: false },
  { id: "cat-mangalsutra", name: "Mangalsutra", slug: "mangalsutra", description: "Sacred mangalsutras in traditional and lightweight styles", image_url: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600", parent_id: null, sort_order: 11, is_active: true, show_in_premium_collection: false, is_featured: false },
  { id: "cat-925-silver", name: "925 Silver", slug: "925-silver", description: "Pure 925 sterling silver jewelry and articles", image_url: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600", parent_id: null, sort_order: 12, is_active: true, show_in_premium_collection: false, is_featured: false }
];

const CategoryManagement = () => {
  const [categories, setCategories] = useState<Category[]>(DEFAULT_ADMIN_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    parent_id: "",
    image_url: "",
    sort_order: 0,
    is_active: true,
    show_in_premium_collection: false,
    is_featured: false,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true });

      if (!error && data && data.length > 0) {
        setCategories(data);
      } else {
        setCategories(DEFAULT_ADMIN_CATEGORIES);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategories(DEFAULT_ADMIN_CATEGORIES);
    } finally {
      setLoading(false);
    }
  };

  const generateSlug = (name: string) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  };

  const uploadImage = async (file: File): Promise<string> => {
    const { uploadToB2 } = await import('@/lib/b2Upload');
    return uploadToB2(file, 'categories');
  };

  const handleInstantImageUpload = async (file: File) => {
    setUploadingImage(true);
    try {
      const publicUrl = await uploadImage(file);
      setFormData(prev => ({ ...prev, image_url: publicUrl }));
      setImageFile(null);
      toast({
        title: "Image Uploaded",
        description: "Category image uploaded successfully",
      });
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        variant: "destructive",
        title: "Upload Failed",
        description: "Failed to upload category image",
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = formData.image_url;
      
      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      }

      const categoryData = {
        name: formData.name,
        slug: formData.slug || generateSlug(formData.name),
        description: formData.description,
        parent_id: formData.parent_id || null,
        image_url: imageUrl,
        sort_order: formData.sort_order,
        is_active: formData.is_active,
        show_in_premium_collection: formData.show_in_premium_collection,
        is_featured: formData.is_featured,
      };

      let result;
      if (editingCategory) {
        result = await supabase
          .from('categories')
          .update(categoryData)
          .eq('id', editingCategory.id);
      } else {
        result = await supabase
          .from('categories')
          .insert([categoryData]);
      }

      if (result.error) throw result.error;

      toast({
        title: "Success",
        description: `Category ${editingCategory ? 'updated' : 'created'} successfully`,
      });

      setDialogOpen(false);
      resetForm();
      fetchCategories();
    } catch (error) {
      console.error('Error saving category:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save category",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug || generateSlug(category.name),
      description: category.description || "",
      parent_id: category.parent_id || "",
      image_url: category.image_url || "",
      sort_order: category.sort_order,
      is_active: category.is_active,
      show_in_premium_collection: category.show_in_premium_collection || false,
      is_featured: category.is_featured || false,
    });
    setDialogOpen(true);
  };

  const handleDelete = async (categoryId: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return;

    try {
      // Check if category has products
      const { data: products, error: productError } = await supabase
        .from('products')
        .select('id')
        .or(`category_id.eq.${categoryId},subcategory_id.eq.${categoryId},sub_subcategory_id.eq.${categoryId}`)
        .limit(1);

      if (productError) throw productError;

      if (products && products.length > 0) {
        toast({
          variant: "destructive",
          title: "Cannot delete category",
          description: "This category has products associated with it. Please remove or reassign the products first.",
        });
        return;
      }

      // Check if category has child categories
      const { data: childCategories, error: childError } = await supabase
        .from('categories')
        .select('id')
        .eq('parent_id', categoryId)
        .limit(1);

      if (childError) throw childError;

      if (childCategories && childCategories.length > 0) {
        toast({
          variant: "destructive",
          title: "Cannot delete category",
          description: "This category has subcategories. Please delete the subcategories first.",
        });
        return;
      }

      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', categoryId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Category deleted successfully",
      });
      fetchCategories();
    } catch (error) {
      console.error('Error deleting category:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete category",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      slug: "",
      description: "",
      parent_id: "",
      image_url: "",
      sort_order: 0,
      is_active: true,
      show_in_premium_collection: false,
      is_featured: false,
    });
    setEditingCategory(null);
    setImageFile(null);
  };

  const getParentCategories = () => {
    return categories.filter(cat => !cat.parent_id);
  };

  const getCategoryHierarchy = (category: Category) => {
    const parent = categories.find(cat => cat.id === category.parent_id);
    if (parent) {
      return `${parent.name} > ${category.name}`;
    }
    return category.name;
  };

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (category.description && category.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleExportCategories = () => {
    try {
      const exportData = categories.map(category => {
        const parent = categories.find(cat => cat.id === category.parent_id);
        return {
          'Category Name': category.name,
          'Slug': category.slug,
          'Description': category.description || '',
          'Parent Category': parent ? parent.name : '',
          'Image Path': category.image_url || '',
          'Sort Order': category.sort_order,
          'Is Active': category.is_active ? 'Yes' : 'No',
          'Premium Collection': category.show_in_premium_collection ? 'Yes' : 'No',
          'Is Featured': category.is_featured ? 'Yes' : 'No',
          'Created At': new Date(category.created_at).toLocaleString(),
        };
      });

      exportRowsToCsv(
        exportData,
        `categories_export_${new Date().toISOString().split('T')[0]}.csv`
      );
      
      toast({
        title: "Success",
        description: "Categories exported successfully",
      });
    } catch (error) {
      console.error('Error exporting categories:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to export categories",
      });
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-display font-bold">Category Management</h1>
            <p className="text-muted-foreground">Organize your jewelry products</p>
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={handleExportCategories}
              variant="outline"
              disabled={categories.length === 0}
            >
              <Download className="h-4 w-4 mr-2" />
              Export to Excel
            </Button>
            <Button 
              onClick={() => {
                console.log('Add Category clicked');
                resetForm();
                setDialogOpen(true);
              }}
              className="bg-primary hover:bg-primary/90"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Category
            </Button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Input
              placeholder="Search categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-4 w-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="grid gap-4">
          {loading ? (
            <div className="text-center py-8">Loading categories...</div>
          ) : filteredCategories.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">
                  {searchQuery ? "No categories found matching your search." : "No categories found. Create your first category!"}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredCategories.map((category) => (
              <Card key={category.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {category.image_url ? (
                        <img 
                          src={category.image_url} 
                          alt={category.name}
                          className="h-16 w-16 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="h-16 w-16 bg-gray-200 rounded-lg flex items-center justify-center">
                          <ImageIcon className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-semibold text-lg">{getCategoryHierarchy(category)}</h3>
                        {category.description && (
                          <p className="text-muted-foreground text-sm">{category.description}</p>
                        )}
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge variant={category.is_active ? "default" : "secondary"}>
                            {category.is_active ? "Active" : "Inactive"}
                          </Badge>
                          {category.show_in_premium_collection && (
                            <Badge variant="outline" className="text-xs">
                              Premium
                            </Badge>
                          )}
                          {category.is_featured && (
                            <Badge variant="outline" className="text-xs bg-yellow-100 text-yellow-800">
                              Featured
                            </Badge>
                          )}
                          <span className="text-xs text-muted-foreground">
                            Order: {category.sort_order}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          console.log('Edit clicked for category:', category.id);
                          handleEdit(category);
                        }}
                        className="hover:bg-primary/10"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          console.log('Delete clicked for category:', category.id);
                          handleDelete(category.id);
                        }}
                        className="hover:bg-destructive/10"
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

      {/* Add/Edit Category Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => {
        console.log('Dialog state changing to:', open);
        setDialogOpen(open);
        if (!open) {
          resetForm();
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? 'Edit Category' : 'Add New Category'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium block mb-1">Category Name *</label>
                <Input
                  value={formData.name}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormData(prev => ({
                      ...prev,
                      name: val,
                      slug: editingCategory ? prev.slug : generateSlug(val),
                    }));
                  }}
                  placeholder="e.g., Gold Necklaces"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">URL Slug</label>
                <Input
                  value={formData.slug}
                  onChange={(e) => setFormData({...formData, slug: generateSlug(e.target.value)})}
                  placeholder="e.g., gold-necklaces"
                  className="font-mono text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium block mb-1">Parent Category</label>
              <Select 
                value={formData.parent_id || "none"} 
                onValueChange={(value) => setFormData({...formData, parent_id: value === "none" ? "" : value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select parent (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None (Main Category)</SelectItem>
                  {getParentCategories().map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium block mb-1">Description</label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Category description..."
                rows={3}
              />
            </div>

            <div className="space-y-2 p-3.5 rounded-lg border bg-gray-50/70">
              <label className="text-sm font-medium block">Category Image (Upload or URL)</label>
              <div className="flex flex-wrap items-center gap-2">
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-md border bg-white hover:bg-primary hover:text-white text-xs font-semibold text-primary border-primary/30 transition-colors">
                  {uploadingImage ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      <span>Upload Image</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingImage}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleInstantImageUpload(file);
                      e.target.value = "";
                    }}
                  />
                </label>
                {formData.image_url && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setFormData(prev => ({ ...prev, image_url: "" }))}
                    className="text-red-500 hover:text-red-600 h-8 text-xs"
                  >
                    <X className="h-3.5 w-3.5 mr-1" /> Remove
                  </Button>
                )}
              </div>
              <Input
                value={formData.image_url}
                onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                placeholder="Or paste image URL (https://... or /lovable-uploads/...)"
                className="text-xs bg-white"
              />
              {formData.image_url && (
                <div className="mt-2 relative inline-block">
                  <img 
                    src={formData.image_url} 
                    alt="Category preview" 
                    className="h-24 w-24 object-cover rounded-lg border shadow-sm"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium block mb-1">Sort Order</label>
                <Input
                  type="number"
                  value={formData.sort_order}
                  onChange={(e) => setFormData({...formData, sort_order: parseInt(e.target.value) || 0})}
                />
              </div>
              <div className="flex items-center space-x-2 pt-6">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                />
                <label htmlFor="is_active" className="text-sm font-medium">Active</label>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="show_in_premium_collection"
                  checked={formData.show_in_premium_collection}
                  onCheckedChange={(checked) => 
                    setFormData({...formData, show_in_premium_collection: checked as boolean})
                  }
                />
                <label htmlFor="show_in_premium_collection" className="text-sm font-medium">
                  Show in Premium Collection (Shop by Category)
                </label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="is_featured"
                  checked={formData.is_featured}
                  onCheckedChange={(checked) => 
                    setFormData({...formData, is_featured: checked as boolean})
                  }
                />
                <label htmlFor="is_featured" className="text-sm font-medium">
                  Mark as Featured Collection
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => {
                  console.log('Cancel clicked');
                  setDialogOpen(false);
                }}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={loading}
                className="bg-primary hover:bg-primary/90"
              >
                {loading ? 'Saving...' : editingCategory ? 'Update Category' : 'Create Category'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default CategoryManagement;