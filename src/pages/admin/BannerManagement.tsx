import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Eye, Image as ImageIcon } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";

interface Banner {
  id: string;
  title: string;
  subtitle: string;
  image_url: string;
  link_url: string;
  page_location: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  alt_text?: string;
  meta_title?: string;
  meta_description?: string;
  priority?: number;
}

const BannerManagement = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [viewingBanner, setViewingBanner] = useState<Banner | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    image_url: "",
    link_url: "",
    page_location: "",
    sort_order: 0,
    is_active: true,
    alt_text: "",
    meta_title: "",
    meta_description: "",
    priority: 0,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const { toast } = useToast();

  const pageLocations = [
    { value: "home", label: "Home Page" },
    { value: "about", label: "About Page" },
    { value: "contact", label: "Contact Page" },
    { value: "shopping", label: "Shopping Page" },
    { value: "custom", label: "Custom Jewellery" },
    { value: "store", label: "Store Locator" },
  ];

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      const { data, error } = await supabase
        .from('banners')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) throw error;
      setBanners(data || []);
    } catch (error) {
      console.error('Error fetching banners:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch banners",
      });
    } finally {
      setLoading(false);
    }
  };

  const uploadImage = async (file: File): Promise<string> => {
    const { uploadToB2 } = await import('@/lib/b2Upload');
    return uploadToB2(file, 'banners');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = formData.image_url;
      
      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      }

      const bannerData = {
        title: formData.title,
        subtitle: formData.subtitle,
        image_url: imageUrl,
        link_url: formData.link_url,
        page_location: formData.page_location,
        sort_order: formData.sort_order,
        is_active: formData.is_active,
        alt_text: formData.alt_text,
        meta_title: formData.meta_title,
        meta_description: formData.meta_description,
        priority: formData.priority,
      };

      let result;
      if (editingBanner) {
        result = await supabase
          .from('banners')
          .update(bannerData)
          .eq('id', editingBanner.id);
      } else {
        result = await supabase
          .from('banners')
          .insert([bannerData]);
      }

      if (result.error) throw result.error;

      toast({
        title: "Success",
        description: `Banner ${editingBanner ? 'updated' : 'created'} successfully`,
      });

      setDialogOpen(false);
      resetForm();
      fetchBanners();
    } catch (error) {
      console.error('Error saving banner:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save banner",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (banner: Banner) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title,
      subtitle: banner.subtitle || "",
      image_url: banner.image_url || "",
      link_url: banner.link_url || "",
      page_location: banner.page_location,
      sort_order: banner.sort_order,
      is_active: banner.is_active,
      alt_text: banner.alt_text || "",
      meta_title: banner.meta_title || "",
      meta_description: banner.meta_description || "",
      priority: banner.priority || 0,
    });
    setDialogOpen(true);
  };

  const handleView = (banner: Banner) => {
    setViewingBanner(banner);
    setViewDialogOpen(true);
  };

  const handleDelete = async (bannerId: string) => {
    if (!confirm('Are you sure you want to delete this banner?')) return;

    try {
      const { error } = await supabase
        .from('banners')
        .delete()
        .eq('id', bannerId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Banner deleted successfully",
      });
      fetchBanners();
    } catch (error) {
      console.error('Error deleting banner:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete banner",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      subtitle: "",
      image_url: "",
      link_url: "",
      page_location: "",
      sort_order: 0,
      is_active: true,
      alt_text: "",
      meta_title: "",
      meta_description: "",
      priority: 0,
    });
    setEditingBanner(null);
    setImageFile(null);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-display font-bold">Banner Management</h1>
            <p className="text-muted-foreground">Manage website banners and promotional content</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="h-4 w-4 mr-2" />
                Add Banner
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingBanner ? 'Edit Banner' : 'Add New Banner'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Title</label>
                    <Input
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      placeholder="Banner title"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Page Location</label>
                    <Select 
                      value={formData.page_location} 
                      onValueChange={(value) => setFormData({...formData, page_location: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select page" />
                      </SelectTrigger>
                      <SelectContent>
                        {pageLocations.map((location) => (
                          <SelectItem key={location.value} value={location.value}>
                            {location.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium">Subtitle</label>
                  <Input
                    value={formData.subtitle}
                    onChange={(e) => setFormData({...formData, subtitle: e.target.value})}
                    placeholder="Banner subtitle (optional)"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Link URL</label>
                  <Input
                    value={formData.link_url}
                    onChange={(e) => setFormData({...formData, link_url: e.target.value})}
                    placeholder="https://example.com (optional)"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Banner Image</label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  />
                  {formData.image_url && (
                    <div className="mt-2">
                      <img 
                        src={formData.image_url} 
                        alt="Current" 
                        className="h-32 w-full object-cover rounded"
                      />
                    </div>
                  )}
                </div>

                {/* SEO Fields */}
                <div className="border-t pt-4">
                  <h3 className="text-lg font-semibold mb-3">SEO Settings</h3>
                  
                  <div>
                    <label className="text-sm font-medium">Alt Text</label>
                    <Input
                      value={formData.alt_text}
                      onChange={(e) => setFormData({...formData, alt_text: e.target.value})}
                      placeholder="Alt text for SEO and accessibility"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div>
                      <label className="text-sm font-medium">Meta Title</label>
                      <Input
                        value={formData.meta_title}
                        onChange={(e) => setFormData({...formData, meta_title: e.target.value})}
                        placeholder="Meta title for SEO"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Meta Description</label>
                      <Input
                        value={formData.meta_description}
                        onChange={(e) => setFormData({...formData, meta_description: e.target.value})}
                        placeholder="Meta description for SEO"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 mt-4">
                    <div>
                      <label className="text-sm font-medium">Priority</label>
                      <Input
                        type="number"
                        value={formData.priority}
                        onChange={(e) => setFormData({...formData, priority: parseInt(e.target.value) || 0})}
                        placeholder="Banner priority (0-10)"
                        min="0"
                        max="10"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Sort Order</label>
                      <Input
                        type="number"
                        value={formData.sort_order}
                        onChange={(e) => setFormData({...formData, sort_order: parseInt(e.target.value) || 0})}
                        placeholder="Sort order"
                        min="0"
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
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Saving...' : editingBanner ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* View Banner Dialog */}
        <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Banner Details</DialogTitle>
            </DialogHeader>
            {viewingBanner && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-medium">Title</h3>
                    <p className="text-muted-foreground">{viewingBanner.title}</p>
                  </div>
                  <div>
                    <h3 className="font-medium">Page Location</h3>
                    <p className="text-muted-foreground">
                      {pageLocations.find(loc => loc.value === viewingBanner.page_location)?.label}
                    </p>
                  </div>
                </div>
                {viewingBanner.subtitle && (
                  <div>
                    <h3 className="font-medium">Subtitle</h3>
                    <p className="text-muted-foreground">{viewingBanner.subtitle}</p>
                  </div>
                )}
                {viewingBanner.link_url && (
                  <div>
                    <h3 className="font-medium">Link URL</h3>
                    <p className="text-muted-foreground">{viewingBanner.link_url}</p>
                  </div>
                )}
                {viewingBanner.image_url && (
                  <div>
                    <h3 className="font-medium">Banner Image</h3>
                    <img 
                      src={viewingBanner.image_url} 
                      alt={viewingBanner.title}
                      className="w-full h-64 object-cover rounded-lg"
                    />
                  </div>
                )}
                <div className="flex items-center space-x-4">
                  <Badge variant={viewingBanner.is_active ? "default" : "secondary"}>
                    {viewingBanner.is_active ? "Active" : "Inactive"}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    Sort Order: {viewingBanner.sort_order}
                  </span>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <div className="grid gap-4">
          {loading ? (
            <div className="text-center py-8">Loading banners...</div>
          ) : banners.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">No banners found. Create your first banner!</p>
              </CardContent>
            </Card>
          ) : (
            banners.map((banner) => (
              <Card key={banner.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {banner.image_url ? (
                        <img 
                          src={banner.image_url} 
                          alt={banner.title}
                          className="h-16 w-24 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="h-16 w-24 bg-gray-200 rounded-lg flex items-center justify-center">
                          <ImageIcon className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-semibold text-lg">{banner.title}</h3>
                        {banner.subtitle && (
                          <p className="text-muted-foreground text-sm">{banner.subtitle}</p>
                        )}
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge variant={banner.is_active ? "default" : "secondary"}>
                            {banner.is_active ? "Active" : "Inactive"}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {pageLocations.find(loc => loc.value === banner.page_location)?.label}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleView(banner)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(banner)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(banner.id)}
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

export default BannerManagement;