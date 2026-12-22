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

interface PageContent {
  id: string;
  page_slug: string;
  section_type: string;
  title: string;
  subtitle: string;
  content: string;
  image_url: string;
  button_text: string;
  button_url: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

const PageManagement = () => {
  const [pageContents, setPageContents] = useState<PageContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editingContent, setEditingContent] = useState<PageContent | null>(null);
  const [viewingContent, setViewingContent] = useState<PageContent | null>(null);
  const [formData, setFormData] = useState({
    page_slug: "",
    section_type: "",
    title: "",
    subtitle: "",
    content: "",
    image_url: "",
    button_text: "",
    button_url: "",
    sort_order: 0,
    is_active: true,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const { toast } = useToast();

  const pageOptions = [
    { value: "home", label: "Home Page" },
    { value: "about", label: "About Page" },
    { value: "custom-jewellery", label: "Custom Jewellery" },
    { value: "store-locator", label: "Store Locator" },
    { value: "shopping", label: "Shopping" },
    { value: "contact", label: "Contact" },
  ];

  const sectionTypes = [
    { value: "hero", label: "Hero Section" },
    { value: "feature", label: "Feature Section" },
    { value: "testimonial", label: "Testimonial" },
    { value: "cta", label: "Call to Action" },
    { value: "gallery", label: "Gallery" },
    { value: "content", label: "Content Block" },
  ];

  useEffect(() => {
    fetchPageContents();
  }, []);

  const fetchPageContents = async () => {
    try {
      const { data, error } = await supabase
        .from('page_content')
        .select('*')
        .order('page_slug', { ascending: true })
        .order('sort_order', { ascending: true });

      if (error) throw error;
      setPageContents((data || []).map((d: any) => ({ ...d, content: typeof d.content === 'string' ? d.content : JSON.stringify(d.content || '') })));
    } catch (error) {
      console.error('Error fetching page contents:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch page contents",
      });
    } finally {
      setLoading(false);
    }
  };

  const uploadImage = async (file: File): Promise<string> => {
    const { uploadToB2 } = await import('@/lib/b2Upload');
    return uploadToB2(file, 'pages');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = formData.image_url;
      
      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      }

      const contentData = {
        page_name: formData.page_slug,
        section_name: formData.section_type,
        page_slug: formData.page_slug,
        section_type: formData.section_type,
        title: formData.title,
        subtitle: formData.subtitle,
        content: formData.content,
        image_url: imageUrl,
        button_text: formData.button_text,
        button_url: formData.button_url,
        sort_order: formData.sort_order,
        is_active: formData.is_active,
      };

      let result;
      if (editingContent) {
        result = await supabase
          .from('page_content')
          .update(contentData)
          .eq('id', editingContent.id);
      } else {
        result = await supabase
          .from('page_content')
          .insert([contentData]);
      }

      if (result.error) throw result.error;

      toast({
        title: "Success",
        description: `Page content ${editingContent ? 'updated' : 'created'} successfully`,
      });

      setDialogOpen(false);
      resetForm();
      fetchPageContents();
    } catch (error) {
      console.error('Error saving page content:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save page content",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (content: PageContent) => {
    setEditingContent(content);
    setFormData({
      page_slug: content.page_slug,
      section_type: content.section_type,
      title: content.title || "",
      subtitle: content.subtitle || "",
      content: content.content || "",
      image_url: content.image_url || "",
      button_text: content.button_text || "",
      button_url: content.button_url || "",
      sort_order: content.sort_order,
      is_active: content.is_active,
    });
    setDialogOpen(true);
  };

  const handleView = (content: PageContent) => {
    setViewingContent(content);
    setViewDialogOpen(true);
  };

  const handleDelete = async (contentId: string) => {
    if (!confirm('Are you sure you want to delete this page content?')) return;

    try {
      const { error } = await supabase
        .from('page_content')
        .delete()
        .eq('id', contentId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Page content deleted successfully",
      });
      fetchPageContents();
    } catch (error) {
      console.error('Error deleting page content:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete page content",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      page_slug: "",
      section_type: "",
      title: "",
      subtitle: "",
      content: "",
      image_url: "",
      button_text: "",
      button_url: "",
      sort_order: 0,
      is_active: true,
    });
    setEditingContent(null);
    setImageFile(null);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-display font-bold">Page Management</h1>
            <p className="text-muted-foreground">Manage website page content and sections</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="h-4 w-4 mr-2" />
                Add Content
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingContent ? 'Edit Page Content' : 'Add New Page Content'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Page</label>
                    <Select 
                      value={formData.page_slug} 
                      onValueChange={(value) => setFormData({...formData, page_slug: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select page" />
                      </SelectTrigger>
                      <SelectContent>
                        {pageOptions.map((page) => (
                          <SelectItem key={page.value} value={page.value}>
                            {page.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Section Type</label>
                    <Select 
                      value={formData.section_type} 
                      onValueChange={(value) => setFormData({...formData, section_type: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select section type" />
                      </SelectTrigger>
                      <SelectContent>
                        {sectionTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Title</label>
                    <Input
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      placeholder="Section title"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Subtitle</label>
                    <Input
                      value={formData.subtitle}
                      onChange={(e) => setFormData({...formData, subtitle: e.target.value})}
                      placeholder="Section subtitle"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Content</label>
                  <Textarea
                    value={formData.content}
                    onChange={(e) => setFormData({...formData, content: e.target.value})}
                    placeholder="Section content..."
                    rows={5}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Image</label>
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

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Button Text</label>
                    <Input
                      value={formData.button_text}
                      onChange={(e) => setFormData({...formData, button_text: e.target.value})}
                      placeholder="Button text (optional)"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Button URL</label>
                    <Input
                      value={formData.button_url}
                      onChange={(e) => setFormData({...formData, button_url: e.target.value})}
                      placeholder="Button URL (optional)"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Sort Order</label>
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

                <div className="flex justify-end space-x-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Saving...' : editingContent ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* View Content Dialog */}
        <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Page Content Details</DialogTitle>
            </DialogHeader>
            {viewingContent && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-medium">Page</h3>
                    <p className="text-muted-foreground">
                      {pageOptions.find(page => page.value === viewingContent.page_slug)?.label}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-medium">Section Type</h3>
                    <p className="text-muted-foreground">
                      {sectionTypes.find(type => type.value === viewingContent.section_type)?.label}
                    </p>
                  </div>
                </div>
                {viewingContent.title && (
                  <div>
                    <h3 className="font-medium">Title</h3>
                    <p className="text-muted-foreground">{viewingContent.title}</p>
                  </div>
                )}
                {viewingContent.subtitle && (
                  <div>
                    <h3 className="font-medium">Subtitle</h3>
                    <p className="text-muted-foreground">{viewingContent.subtitle}</p>
                  </div>
                )}
                {viewingContent.content && (
                  <div>
                    <h3 className="font-medium">Content</h3>
                    <p className="text-muted-foreground whitespace-pre-wrap">{viewingContent.content}</p>
                  </div>
                )}
                {viewingContent.image_url && (
                  <div>
                    <h3 className="font-medium">Image</h3>
                    <img 
                      src={viewingContent.image_url} 
                      alt={viewingContent.title}
                      className="w-full h-64 object-cover rounded-lg"
                    />
                  </div>
                )}
                {viewingContent.button_text && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-medium">Button Text</h3>
                      <p className="text-muted-foreground">{viewingContent.button_text}</p>
                    </div>
                    <div>
                      <h3 className="font-medium">Button URL</h3>
                      <p className="text-muted-foreground">{viewingContent.button_url}</p>
                    </div>
                  </div>
                )}
                <div className="flex items-center space-x-4">
                  <Badge variant={viewingContent.is_active ? "default" : "secondary"}>
                    {viewingContent.is_active ? "Active" : "Inactive"}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    Sort Order: {viewingContent.sort_order}
                  </span>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <div className="grid gap-4">
          {loading ? (
            <div className="text-center py-8">Loading page contents...</div>
          ) : pageContents.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">No page content found. Create your first content section!</p>
              </CardContent>
            </Card>
          ) : (
            pageContents.map((content) => (
              <Card key={content.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {content.image_url ? (
                        <img 
                          src={content.image_url} 
                          alt={content.title}
                          className="h-16 w-24 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="h-16 w-24 bg-gray-200 rounded-lg flex items-center justify-center">
                          <ImageIcon className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-semibold text-lg">{content.title || 'Untitled'}</h3>
                        <p className="text-muted-foreground text-sm">
                          {pageOptions.find(page => page.value === content.page_slug)?.label} - {sectionTypes.find(type => type.value === content.section_type)?.label}
                        </p>
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge variant={content.is_active ? "default" : "secondary"}>
                            {content.is_active ? "Active" : "Inactive"}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            Order: {content.sort_order}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleView(content)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(content)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(content.id)}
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

export default PageManagement;