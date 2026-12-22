import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Edit,
  Trash2,
  Search,
  CheckCircle2,
  XCircle,
  Upload,
  X,
  Image as ImageIcon,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import AdminLayout from "@/components/admin/AdminLayout";
import {
  fashionCmsService,
  FashionCategory,
  FashionSubcategory,
  generateCategorySlug,
  ensureUniqueSubcategorySlug,
  subcategoryBelongsToCategory,
  onFashionCmsUpdated,
} from "@/services/fashionCmsService";

interface FashionSubcategoryManagementProps {
  embedded?: boolean;
}

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

interface SubcategoryFormState {
  id?: string;
  name: string;
  slug: string;
  parent_category_id: string;
  image_url: string;
  description: string;
  group_title: string;
  sort_order: number;
  is_active: boolean;
  show_on_homepage: boolean;
  is_featured: boolean;
  seo_title: string;
  seo_description: string;
}

const EMPTY_SUB_FORM: SubcategoryFormState = {
  name: "",
  slug: "",
  parent_category_id: "",
  image_url: "",
  description: "",
  group_title: "CLOTHING",
  sort_order: 1,
  is_active: true,
  show_on_homepage: false,
  is_featured: false,
  seo_title: "",
  seo_description: "",
};

const FashionSubcategoryManagement = ({ embedded = false }: FashionSubcategoryManagementProps) => {
  const { toast } = useToast();
  const [categories, setCategories] = useState<FashionCategory[]>([]);
  const [subcategories, setSubcategories] = useState<FashionSubcategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedParentFilter, setSelectedParentFilter] = useState("all");

  // Add / Edit Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [formData, setFormData] = useState<SubcategoryFormState>(EMPTY_SUB_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  // Image upload state
  const [uploadingImage, setUploadingImage] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Delete confirmation & product relationship protection state
  const [deleteTarget, setDeleteTarget] = useState<FashionSubcategory | null>(null);
  const [checkingDeps, setCheckingDeps] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [linkedProductsCount, setLinkedProductsCount] = useState(0);
  const [reassignSubId, setReassignSubId] = useState<string>("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cats, subs] = await Promise.all([
        fashionCmsService.getCategories(),
        fashionCmsService.getSubcategories(),
      ]);
      setCategories(cats || []);
      setSubcategories(subs || []);
    } catch (error: any) {
      console.error("Error loading subcategories", error);
      toast({
        title: "Load Failed",
        description: error?.message || "Could not load fashion subcategories.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const unsubscribe = onFashionCmsUpdated(() => {
      fetchData();
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    return () => {
      if (localPreviewUrl && localPreviewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  const clearLocalFileSelection = () => {
    if (localPreviewUrl && localPreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(localPreviewUrl);
    }
    setLocalPreviewUrl("");
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const getParentCategoryObj = (parentId: string): FashionCategory | undefined => {
    if (!parentId) return undefined;
    return categories.find(
      (c) =>
        c.id === parentId ||
        c.slug === parentId ||
        c.name.toLowerCase() === parentId.toLowerCase() ||
        c.id.replace("cat-", "") === parentId.replace("cat-", "")
    );
  };

  const getParentName = (parentId: string) => {
    if (!parentId) return "N/A";
    const found = getParentCategoryObj(parentId);
    return found ? found.name : parentId.replace("cat-", "").toUpperCase();
  };

  const handleOpenAdd = () => {
    clearLocalFileSelection();
    setFormError(null);
    setEditingSubId(null);
    setSlugManuallyEdited(false);

    const defaultParent =
      selectedParentFilter !== "all"
        ? selectedParentFilter
        : categories[0]?.id || "";
    const parentObj = getParentCategoryObj(defaultParent);
    const parentSubCount = parentObj
      ? subcategories.filter((s) => subcategoryBelongsToCategory(s, parentObj)).length
      : subcategories.length;

    setFormData({
      ...EMPTY_SUB_FORM,
      parent_category_id: defaultParent,
      sort_order: parentSubCount + 1,
    });
    setDialogOpen(true);
  };

  const handleOpenEdit = (sub: FashionSubcategory) => {
    clearLocalFileSelection();
    setFormError(null);
    setEditingSubId(sub.id);
    setSlugManuallyEdited(true);

    const matchedParent = categories.find((c) => subcategoryBelongsToCategory(sub, c));
    setFormData({
      id: sub.id,
      name: sub.name || "",
      slug: sub.slug || "",
      parent_category_id: matchedParent?.id || sub.parent_category_id || "",
      image_url: sub.image_url || "",
      description: sub.description || "",
      group_title: sub.group_title || "CLOTHING",
      sort_order: sub.sort_order ?? 1,
      is_active: sub.is_active !== undefined ? Boolean(sub.is_active) : true,
      show_on_homepage: Boolean(sub.show_on_homepage),
      is_featured: Boolean(sub.is_featured),
      seo_title: sub.seo_title || "",
      seo_description: sub.seo_description || "",
    });
    setDialogOpen(true);
  };

  const handleNameChange = (name: string) => {
    setFormError(null);
    const parentObj = getParentCategoryObj(formData.parent_category_id);
    setFormData((prev) => ({
      ...prev,
      name,
      slug: slugManuallyEdited
        ? prev.slug
        : ensureUniqueSubcategorySlug(
            name,
            subcategories,
            parentObj || prev.parent_category_id,
            editingSubId
          ),
    }));
  };

  const handleParentChange = (parentId: string) => {
    setFormError(null);
    const parentObj = getParentCategoryObj(parentId);
    setFormData((prev) => ({
      ...prev,
      parent_category_id: parentId,
      slug:
        !slugManuallyEdited && prev.name
          ? ensureUniqueSubcategorySlug(prev.name, subcategories, parentObj || parentId, editingSubId)
          : prev.slug,
    }));
  };

  const handleSlugChange = (value: string) => {
    setFormError(null);
    setSlugManuallyEdited(true);
    setFormData((prev) => ({
      ...prev,
      slug: generateCategorySlug(value),
    }));
  };

  const handleImageFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast({
        title: "Invalid Image Format",
        description: "Please upload a JPG, PNG, WEBP, or GIF image.",
        variant: "destructive",
      });
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      toast({
        title: "Image Too Large",
        description: "Maximum allowed image size is 5 MB.",
        variant: "destructive",
      });
      event.target.value = "";
      return;
    }

    if (localPreviewUrl && localPreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(localPreviewUrl);
    }
    const preview = URL.createObjectURL(file);
    setLocalPreviewUrl(preview);
    setSelectedFile(file);

    setUploadingImage(true);
    try {
      const { uploadToB2 } = await import("@/lib/b2Upload");
      const uploadedUrl = await uploadToB2(file, "fashion-subcategories");
      setFormData((prev) => ({ ...prev, image_url: uploadedUrl }));
      setSelectedFile(null);
      toast({
        title: "Image Uploaded",
        description: "Subcategory image uploaded and ready to save.",
      });
    } catch (err: any) {
      console.error("Subcategory image upload failed:", err);
      toast({
        title: "Image Upload Failed",
        description: err?.message || "Could not upload image. Please try another file or enter an image URL.",
        variant: "destructive",
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = () => {
    clearLocalFileSelection();
    setFormData((prev) => ({ ...prev, image_url: "" }));
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setFormError(null);

    const cleanName = formData.name.trim();
    if (!cleanName) {
      setFormError("Subcategory Name is required.");
      return;
    }
    if (!formData.parent_category_id) {
      setFormError("Parent Fashion Category is required.");
      return;
    }

    const cleanSlug = generateCategorySlug(formData.slug || cleanName);
    if (!cleanSlug) {
      setFormError("Please enter a valid Subcategory Slug.");
      return;
    }

    const parentCat = getParentCategoryObj(formData.parent_category_id);
    const duplicate = subcategories.find((existing) => {
      if (existing.id === editingSubId) return false;
      const sameParent = parentCat
        ? subcategoryBelongsToCategory(existing, parentCat)
        : existing.parent_category_id === formData.parent_category_id;
      if (!sameParent) return false;
      return (
        existing.name.trim().toLowerCase() === cleanName.toLowerCase() ||
        existing.slug.trim().toLowerCase() === cleanSlug.toLowerCase()
      );
    });

    if (duplicate) {
      const msg = `"${cleanName}" (or slug "${cleanSlug}") already exists under ${parentCat?.name || "this parent category"}.`;
      setFormError(msg);
      toast({
        title: "Duplicate Subcategory",
        description: msg,
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      let finalImageUrl = formData.image_url.trim();
      if (selectedFile && !finalImageUrl) {
        const { uploadToB2 } = await import("@/lib/b2Upload");
        finalImageUrl = await uploadToB2(selectedFile, "fashion-subcategories");
      }

      await fashionCmsService.saveSubcategory({
        id: editingSubId || undefined,
        parent_category_id: parentCat?.id || formData.parent_category_id,
        name: cleanName,
        slug: cleanSlug,
        image_url: finalImageUrl,
        description: formData.description.trim(),
        group_title: formData.group_title.trim() || "CLOTHING",
        sort_order: Number(formData.sort_order) || 1,
        is_active: formData.is_active,
        show_on_homepage: formData.show_on_homepage,
        is_featured: formData.is_featured,
        seo_title: formData.seo_title.trim(),
        seo_description: formData.seo_description.trim(),
      });

      toast({
        title: editingSubId ? "Subcategory Updated" : "Subcategory Created",
        description: `"${cleanName}" saved successfully.`,
      });
      setDialogOpen(false);
      clearLocalFileSelection();
      await fetchData();
    } catch (err: any) {
      const msg = err?.message || "Failed to save subcategory.";
      setFormError(msg);
      toast({
        title: "Save Failed",
        description: msg,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRequestDelete = async (sub: FashionSubcategory) => {
    setDeleteTarget(sub);
    setReassignSubId("");
    setCheckingDeps(true);
    try {
      const deps = await fashionCmsService.getSubcategoryDependencies(sub);
      setLinkedProductsCount(deps.products.length);
    } catch {
      setLinkedProductsCount(0);
    } finally {
      setCheckingDeps(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    let targetSubObj: FashionSubcategory | null = null;
    if (linkedProductsCount > 0) {
      if (!reassignSubId) {
        toast({
          title: "Reassignment Required",
          description: "Please choose a destination subcategory to safely reassign associated products before deleting.",
          variant: "destructive",
        });
        return;
      }
      targetSubObj = subcategories.find((s) => s.id === reassignSubId) || null;
      if (!targetSubObj) return;
    }

    setDeleting(true);
    try {
      await fashionCmsService.reassignAndDeleteSubcategory(deleteTarget, targetSubObj);
      toast({
        title: "Subcategory Deleted",
        description: targetSubObj
          ? `"${deleteTarget.name}" deleted and ${linkedProductsCount} product(s) safely reassigned to "${targetSubObj.name}".`
          : `Subcategory "${deleteTarget.name}" deleted successfully.`,
      });
      setDeleteTarget(null);
      await fetchData();
    } catch (err: any) {
      toast({
        title: "Delete Failed",
        description: err?.message || "Failed to delete subcategory.",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  };

  const filteredSubs = subcategories.filter((sub) => {
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      sub.name.toLowerCase().includes(q) ||
      sub.slug.toLowerCase().includes(q) ||
      (sub.group_title && sub.group_title.toLowerCase().includes(q));
    let matchesParent = selectedParentFilter === "all";
    if (!matchesParent) {
      const selectedCat = categories.find((c) => c.id === selectedParentFilter);
      if (selectedCat) {
        matchesParent = subcategoryBelongsToCategory(sub, selectedCat);
      } else {
        matchesParent = sub.parent_category_id === selectedParentFilter;
      }
    }
    return matchesSearch && matchesParent;
  });

  const previewImageSrc = localPreviewUrl || formData.image_url;
  const availableReassignSubs = subcategories.filter((s) => s.id !== deleteTarget?.id);

  const content = (
    <Card className="border shadow-sm">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <CardTitle className="text-xl font-display font-bold">Subcategories Management</CardTitle>
          <CardDescription>
            Manage fine-grained clothing subcategories (T-Shirts, Silk Sarees, Kurtas, Shorts, etc.).
          </CardDescription>
        </div>
        <Button onClick={handleOpenAdd} className="bg-primary text-white gap-2">
          <Plus className="h-4 w-4" /> Add Subcategory
        </Button>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search subcategory name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Label className="text-xs font-medium">Filter Parent:</Label>
            <Select value={selectedParentFilter} onValueChange={setSelectedParentFilter}>
              <SelectTrigger className="w-44">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Table */}
        <div className="border rounded-xl overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead>Subcategory Name</TableHead>
                <TableHead>Parent Category</TableHead>
                <TableHead>Group Title</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Loading subcategories...
                  </TableCell>
                </TableRow>
              ) : filteredSubs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No subcategories found. Click "Add Subcategory" to create one.
                  </TableCell>
                </TableRow>
              ) : (
                filteredSubs.map((sub) => (
                  <TableRow key={sub.id} className={sub.is_active === false ? "opacity-60" : ""}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        {sub.image_url ? (
                          <img
                            src={sub.image_url}
                            alt={sub.name}
                            className="h-9 w-9 rounded object-cover border shrink-0"
                          />
                        ) : (
                          <div className="h-9 w-9 rounded border bg-gray-100 flex items-center justify-center text-gray-400 shrink-0">
                            <ImageIcon className="h-4 w-4" />
                          </div>
                        )}
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span className="font-semibold text-gray-900">{sub.name}</span>
                          {sub.is_featured && (
                            <Badge variant="outline" className="text-[10px] border-primary/40 text-primary">
                              Featured
                            </Badge>
                          )}
                          {sub.show_on_homepage && (
                            <Badge variant="outline" className="text-[10px] text-amber-700 border-amber-300 bg-amber-50">
                              Homepage
                            </Badge>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-amber-50 border-amber-200 text-primary">
                        {getParentName(sub.parent_category_id)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs font-mono text-gray-500 uppercase">
                      {sub.group_title || "GENERAL"}
                    </TableCell>
                    <TableCell className="text-xs text-gray-500">{sub.slug}</TableCell>
                    <TableCell>{sub.sort_order || 0}</TableCell>
                    <TableCell>
                      {sub.is_active ? (
                        <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-green-200">
                          <CheckCircle2 className="h-3 w-3 mr-1" /> Active
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-gray-100 text-gray-600">
                          <XCircle className="h-3 w-3 mr-1" /> Inactive
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenEdit(sub)}
                        aria-label={`Edit ${sub.name}`}
                      >
                        <Edit className="h-4 w-4 text-gray-600" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRequestDelete(sub)}
                        aria-label={`Delete ${sub.name}`}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      {/* Add / Edit Subcategory Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingSubId ? "Edit Subcategory" : "Add New Subcategory"}
            </DialogTitle>
            <DialogDescription>
              {editingSubId
                ? "Update subcategory details, parent category, image, visibility, and SEO settings."
                : "Create a new fashion subcategory linked to a parent category."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4 py-1">
            {formError && (
              <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">
                {formError}
              </div>
            )}

            {/* 1. Subcategory Name & 2. Subcategory Slug */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="fashion-sub-name">Subcategory Name *</Label>
                <Input
                  id="fashion-sub-name"
                  required
                  placeholder="e.g. Linen Shirts"
                  value={formData.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="fashion-sub-slug">Subcategory Slug *</Label>
                <Input
                  id="fashion-sub-slug"
                  required
                  placeholder="e.g. linen-shirts"
                  value={formData.slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                />
              </div>
            </div>

            {/* 3. Parent Fashion Category & Group Title */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Parent Fashion Category *</Label>
                <Select
                  value={formData.parent_category_id || ""}
                  onValueChange={handleParentChange}
                >
                  <SelectTrigger id="fashion-sub-parent">
                    <SelectValue placeholder="Select Parent Category" />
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

              <div className="space-y-1.5">
                <Label htmlFor="fashion-sub-group">Group Title / Section Header</Label>
                <Input
                  id="fashion-sub-group"
                  placeholder="e.g. CLOTHING, ETHNIC, ESSENTIALS"
                  value={formData.group_title}
                  onChange={(e) => setFormData({ ...formData, group_title: e.target.value })}
                />
              </div>
            </div>

            {/* 4. Subcategory Image Upload with Preview */}
            <div className="space-y-2">
              <Label>Subcategory Image</Label>
              <div className="border rounded-lg p-3 space-y-3 bg-gray-50/50">
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleImageFileSelect}
                    className="hidden"
                    id="fashion-sub-image-upload"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={uploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {uploadingImage ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-2" />
                        {previewImageSrc ? "Replace Image" : "Upload Image"}
                      </>
                    )}
                  </Button>
                  {previewImageSrc && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleRemoveImage}
                      className="text-red-600 hover:text-red-700"
                    >
                      <X className="h-4 w-4 mr-1" />
                      Remove Image
                    </Button>
                  )}
                  <span className="text-xs text-muted-foreground">
                    JPG, PNG, WEBP, GIF (max 5 MB)
                  </span>
                </div>

                {previewImageSrc && (
                  <div className="relative inline-block">
                    <img
                      src={previewImageSrc}
                      alt="Subcategory preview"
                      className="h-24 w-24 object-cover rounded-md border bg-white"
                    />
                  </div>
                )}

                <Input
                  value={formData.image_url}
                  onChange={(e) => {
                    clearLocalFileSelection();
                    setFormData({ ...formData, image_url: e.target.value });
                  }}
                  placeholder="Or paste image URL (https://...)"
                  className="bg-white text-sm"
                />
              </div>
            </div>

            {/* 5. Subcategory Description */}
            <div className="space-y-1.5">
              <Label htmlFor="fashion-sub-desc">Subcategory Description</Label>
              <Textarea
                id="fashion-sub-desc"
                rows={3}
                placeholder="Describe styles, fabrics, and highlights for this subcategory..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            {/* 6. Display Order */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="fashion-sub-order">Display Order</Label>
                <Input
                  id="fashion-sub-order"
                  type="number"
                  min={0}
                  value={formData.sort_order}
                  onChange={(e) =>
                    setFormData({ ...formData, sort_order: parseInt(e.target.value, 10) || 0 })
                  }
                />
              </div>
            </div>

            {/* 7. Status, 8. Show on Homepage, 9. Featured Subcategory */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="flex items-center justify-between border rounded-lg p-3">
                <div>
                  <Label htmlFor="fashion-sub-status" className="text-sm font-medium block">
                    Status
                  </Label>
                  <span className="text-xs text-muted-foreground">
                    {formData.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
                <Switch
                  id="fashion-sub-status"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                />
              </div>

              <div className="flex items-center justify-between border rounded-lg p-3">
                <div>
                  <Label htmlFor="fashion-sub-home" className="text-sm font-medium block">
                    Show on Homepage
                  </Label>
                  <span className="text-xs text-muted-foreground">
                    {formData.show_on_homepage ? "Yes" : "No"}
                  </span>
                </div>
                <Switch
                  id="fashion-sub-home"
                  checked={formData.show_on_homepage}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, show_on_homepage: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between border rounded-lg p-3">
                <div>
                  <Label htmlFor="fashion-sub-featured" className="text-sm font-medium block">
                    Featured Subcategory
                  </Label>
                  <span className="text-xs text-muted-foreground">
                    {formData.is_featured ? "Yes" : "No"}
                  </span>
                </div>
                <Switch
                  id="fashion-sub-featured"
                  checked={formData.is_featured}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, is_featured: checked })
                  }
                />
              </div>
            </div>

            {/* 10. SEO Meta Title & 11. SEO Meta Description */}
            <div className="space-y-3 pt-2 border-t">
              <div className="space-y-1.5">
                <Label htmlFor="fashion-sub-seo-title">SEO Meta Title</Label>
                <Input
                  id="fashion-sub-seo-title"
                  placeholder="e.g. Men's Linen Shirts | Lakshmi R Gold Palace"
                  value={formData.seo_title}
                  onChange={(e) => setFormData({ ...formData, seo_title: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fashion-sub-seo-desc">SEO Meta Description</Label>
                <Textarea
                  id="fashion-sub-seo-desc"
                  rows={2}
                  placeholder="Concise description for search engines..."
                  value={formData.seo_description}
                  onChange={(e) => setFormData({ ...formData, seo_description: e.target.value })}
                />
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving || uploadingImage}
                className="bg-primary text-white"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Subcategory"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation & Product Relationship Protection Dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Delete Fashion Subcategory
            </DialogTitle>
            <DialogDescription>
              {deleteTarget
                ? `Review associated products before deleting "${deleteTarget.name}".`
                : ""}
            </DialogDescription>
          </DialogHeader>

          {checkingDeps ? (
            <div className="py-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Checking associated products...
            </div>
          ) : linkedProductsCount > 0 ? (
            <div className="space-y-4 py-2">
              <div className="p-3 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-sm">
                <p className="font-semibold">
                  {linkedProductsCount} fashion product(s) are currently assigned to "{deleteTarget?.name}".
                </p>
                <p className="text-xs mt-1">
                  To prevent orphaned products, choose another subcategory to safely reassign them before deletion.
                </p>
              </div>

              {availableReassignSubs.length > 0 ? (
                <div className="space-y-2">
                  <Label>Reassign Associated Products To *</Label>
                  <Select value={reassignSubId} onValueChange={setReassignSubId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose destination subcategory..." />
                    </SelectTrigger>
                    <SelectContent>
                      {availableReassignSubs.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {getParentName(s.parent_category_id)} → {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <p className="text-xs text-red-600">
                  No other subcategories are available for reassignment. Create another subcategory first.
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-600 py-2">
              Are you sure you want to permanently delete <strong>{deleteTarget?.name}</strong>? No products are currently assigned to this subcategory.
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={
                checkingDeps ||
                deleting ||
                (linkedProductsCount > 0 && (!reassignSubId || availableReassignSubs.length === 0))
              }
            >
              {deleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : linkedProductsCount > 0 ? (
                "Reassign & Delete"
              ) : (
                "Delete Subcategory"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );

  return embedded ? content : <AdminLayout>{content}</AdminLayout>;
};

export default FashionSubcategoryManagement;
