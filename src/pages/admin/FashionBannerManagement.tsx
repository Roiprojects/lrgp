import { useState, useEffect } from "react";
import { Plus, Edit, Trash2, Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AdminLayout from "@/components/admin/AdminLayout";
import { useToast } from "@/hooks/use-toast";
import { uploadToB2 } from "@/lib/b2Upload";
import {
  fashionCmsService,
  FashionBanner,
  FashionCategory,
  onFashionCmsUpdated,
} from "@/services/fashionCmsService";

interface FashionBannerManagementProps {
  embedded?: boolean;
}

const FashionBannerManagement = ({ embedded = false }: FashionBannerManagementProps) => {
  const { toast } = useToast();
  const [banners, setBanners] = useState<FashionBanner[]>([]);
  const [categories, setCategories] = useState<FashionCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<FashionBanner | null>(null);
  const [formData, setFormData] = useState<Partial<FashionBanner>>({
    page_slug: "main",
    name: "",
    title: "",
    subtitle: "",
    image_desktop: "",
    cta_link: "/fashion",
    is_active: true,
    sort_order: 1,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [bans, cats] = await Promise.all([
        fashionCmsService.getBanners(),
        fashionCmsService.getCategories(),
      ]);
      setBanners(bans || []);
      setCategories(cats || []);
    } catch (e) {
      console.error("Failed loading fashion banners:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    return onFashionCmsUpdated(loadData);
  }, []);

  const handleOpenDialog = (b?: FashionBanner) => {
    if (b) {
      setEditingBanner(b);
      setFormData({ ...b });
    } else {
      setEditingBanner(null);
      setFormData({
        page_slug: "men",
        name: "Men's Collection Banner",
        title: "MEN'S COLLECTION",
        subtitle: "Luxury Ethnic Kurtas & Tailored Formal Shirts",
        image_desktop:
          "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=1600",
        cta_link: "/fashion/men",
        is_active: true,
        sort_order: banners.length + 1,
      });
    }
    setIsDialogOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToB2(file, "fashion-banners");
      setFormData((prev) => ({ ...prev, image_desktop: url, image_mobile: url }));
      toast({ title: "Banner Image Uploaded" });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Upload Failed",
        description: err?.message || "Failed to upload banner image.",
      });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await fashionCmsService.saveBanner({
        ...formData,
        id: editingBanner?.id,
      });
      toast({
        title: editingBanner ? "Banner Updated" : "Banner Created",
        description: "Fashion banner saved and synced to the storefront.",
      });
      setIsDialogOpen(false);
      await loadData();
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: err?.message || "Failed to save fashion banner.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this fashion banner?")) return;
    try {
      await fashionCmsService.deleteBanner(id);
      toast({ title: "Banner Deleted" });
      await loadData();
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Delete Failed",
        description: err?.message || "Could not delete banner.",
      });
    }
  };

  const content = (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-gray-900">
            Fashion Banner Management
          </h1>
          <p className="text-gray-600 text-sm mt-1">
            Manage category hero banners for Fashion Main, Men, Women, Kids, Baby, Sarees, and Accessories
          </p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="bg-primary text-primary-foreground">
          <Plus className="h-4 w-4 mr-2" />
          Add Fashion Banner
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active Banners ({banners.length})</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Preview</TableHead>
                <TableHead>Section Slot</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Subtitle</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Loading banners...
                  </TableCell>
                </TableRow>
              ) : (
                banners.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell>
                      <img src={b.image_desktop} alt="" className="h-12 w-24 object-cover rounded border" />
                    </TableCell>
                    <TableCell className="font-bold uppercase text-xs text-primary">{b.page_slug}</TableCell>
                    <TableCell className="font-medium text-sm">{b.title}</TableCell>
                    <TableCell className="text-xs text-gray-500 max-w-xs truncate">{b.subtitle}</TableCell>
                    <TableCell>
                      {b.is_active !== false ? (
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                      ) : (
                        <Badge variant="outline" className="text-gray-500">Inactive</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button variant="ghost" size="sm" onClick={() => handleOpenDialog(b)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(b.id)} className="text-red-500">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingBanner ? "Edit Banner" : "Add New Banner"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Section Slot</Label>
              <Select
                value={formData.page_slug || "main"}
                onValueChange={(v) =>
                  setFormData({
                    ...formData,
                    page_slug: v,
                    cta_link: v === "main" ? "/fashion" : `/fashion/${v}`,
                  })
                }
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="main">Fashion Main Hero</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.slug}>
                      {cat.name} Page
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Banner Title</Label>
              <Input
                required
                value={formData.title || ""}
                onChange={(e) => setFormData({ ...formData, title: e.target.value, name: e.target.value })}
              />
            </div>

            <div>
              <Label>Subtitle</Label>
              <Input
                value={formData.subtitle || ""}
                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Banner Image (Upload or URL)</Label>
              <div className="flex items-center gap-2">
                <Input
                  required
                  value={formData.image_desktop || ""}
                  onChange={(e) => setFormData({ ...formData, image_desktop: e.target.value })}
                />
                <label className="cursor-pointer px-3 py-2 rounded-md border bg-gray-50 hover:bg-gray-100 text-xs font-medium inline-flex items-center gap-1 flex-shrink-0">
                  {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  <span>Upload</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
              {formData.image_desktop && (
                <img
                  src={formData.image_desktop}
                  alt="Preview"
                  className="h-24 w-full object-cover rounded-md border"
                />
              )}
            </div>

            <div>
              <Label>Link Route</Label>
              <Input
                value={formData.cta_link || ""}
                onChange={(e) => setFormData({ ...formData, cta_link: e.target.value })}
              />
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-md border bg-gray-50">
              <Label>Active</Label>
              <Switch
                checked={formData.is_active !== false}
                onCheckedChange={(v) => setFormData({ ...formData, is_active: v })}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving || uploading} className="bg-primary text-primary-foreground">
                {saving ? "Saving..." : "Save Banner"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );

  return embedded ? content : <AdminLayout>{content}</AdminLayout>;
};

export default FashionBannerManagement;
