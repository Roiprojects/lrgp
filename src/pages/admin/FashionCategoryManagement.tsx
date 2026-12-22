import { useState, useEffect, useRef } from "react";
import { Plus, Edit, Trash2, Upload, X, Image as ImageIcon, Loader2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import AdminLayout from "@/components/admin/AdminLayout";
import { useToast } from "@/hooks/use-toast";
import {
  fashionCmsService,
  FashionCategory,
  FashionSubcategory,
  generateCategorySlug,
  ensureUniqueCategorySlug,
  subcategoryBelongsToCategory,
  onFashionCmsUpdated,
} from "@/services/fashionCmsService";

interface FashionCategoryManagementProps {
  embedded?: boolean;
}

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

interface CategoryFormState {
  name: string;
  slug: string;
  image_url: string;
  description: string;
  parent_id: string;
  sort_order: number;
  is_active: boolean;
  show_on_homepage: boolean;
  is_featured: boolean;
  seo_title: string;
  seo_description: string;
  subcategories: string;
}

const EMPTY_FORM: CategoryFormState = {
  name: "",
  slug: "",
  image_url: "",
  description: "",
  parent_id: "",
  sort_order: 1,
  is_active: true,
  show_on_homepage: true,
  is_featured: false,
  seo_title: "",
  seo_description: "",
  subcategories: "",
};

const FashionCategoryManagement = ({ embedded = false }: FashionCategoryManagementProps) => {
  const { toast } = useToast();
  const [categories, setCategories] = useState<FashionCategory[]>([]);
  const [subcategories, setSubcategories] = useState<FashionSubcategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Add / Edit Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<FashionCategory | null>(null);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [formData, setFormData] = useState<CategoryFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  // Image upload state
  const [uploadingImage, setUploadingImage] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Delete confirmation & relationship protection state
  const [deleteTarget, setDeleteTarget] = useState<FashionCategory | null>(null);
  const [checkingDeps, setCheckingDeps] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteDeps, setDeleteDeps] = useState<{
    productsCount: number;
    subcategoriesCount: number;
    childCategoriesCount: number;
  }>({ productsCount: 0, subcategoriesCount: 0, childCategoriesCount: 0 });
  const [reassignCategoryId, setReassignCategoryId] = useState<string>("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const [cats, subs] = await Promise.all([
        fashionCmsService.getCategories(),
        fashionCmsService.getSubcategories(),
      ]);
      setCategories(cats || []);
      setSubcategories(subs || []);
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Failed to load categories",
        description: err?.message || "Could not load fashion categories from database.",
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

  // Revoke object URL when unmounting or changing file preview
  useEffect(() => {
    return () => {
      if (localPreviewUrl && localPreviewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  const getSubcategoriesForCategory = (cat: FashionCategory): FashionSubcategory[] => {
    return subcategories.filter((s) => subcategoryBelongsToCategory(s, cat));
  };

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

  const handleOpenDialog = (cat?: FashionCategory) => {
    clearLocalFileSelection();
    setFormError(null);

    if (cat) {
      setEditingCategory(cat);
      setSlugManuallyEdited(true);
      const linkedSubs = getSubcategoriesForCategory(cat).map((s) => s.name);
      const fallbackSubs = Array.isArray(cat.subcategories)
        ? cat.subcategories
        : typeof cat.subcategories === "string"
        ? cat.subcategories.split(",").map((s) => s.trim()).filter(Boolean)
        : [];
      const subNames = linkedSubs.length > 0 ? linkedSubs : fallbackSubs;

      setFormData({
        name: cat.name || "",
        slug: cat.slug || "",
        image_url: cat.image_url || "",
        description: cat.description || "",
        parent_id: cat.parent_id || "",
        sort_order: cat.sort_order ?? 0,
        is_active: cat.is_active !== undefined ? Boolean(cat.is_active) : true,
        show_on_homepage: cat.show_on_homepage !== undefined ? Boolean(cat.show_on_homepage) : true,
        is_featured: Boolean(cat.is_featured),
        seo_title: cat.seo_title || "",
        seo_description: cat.seo_description || "",
        subcategories: subNames.join(", "),
      });
    } else {
      setEditingCategory(null);
      setSlugManuallyEdited(false);
      const nextOrder =
        categories.length > 0
          ? Math.max(...categories.map((c) => Number(c.sort_order) || 0)) + 1
          : 1;
      setFormData({
        ...EMPTY_FORM,
        sort_order: nextOrder,
      });
    }
    setIsDialogOpen(true);
  };

  const handleNameChange = (name: string) => {
    setFormError(null);
    setFormData((prev) => ({
      ...prev,
      name,
      slug: slugManuallyEdited
        ? prev.slug
        : ensureUniqueCategorySlug(name, categories, editingCategory?.id),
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
        variant: "destructive",
        title: "Invalid Image Format",
        description: "Please upload a JPG, PNG, WEBP, or GIF image.",
      });
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      toast({
        variant: "destructive",
        title: "Image Too Large",
        description: "Maximum allowed image size is 5 MB.",
      });
      event.target.value = "";
      return;
    }

    // Show immediate preview before upload finishes
    if (localPreviewUrl && localPreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(localPreviewUrl);
    }
    const preview = URL.createObjectURL(file);
    setLocalPreviewUrl(preview);
    setSelectedFile(file);

    // Upload immediately through existing storage pipeline
    setUploadingImage(true);
    try {
      const { uploadToB2 } = await import("@/lib/b2Upload");
      const uploadedUrl = await uploadToB2(file, "fashion-categories");
      setFormData((prev) => ({ ...prev, image_url: uploadedUrl }));
      setSelectedFile(null);
      toast({
        title: "Image Uploaded",
        description: "Category image uploaded and ready to save.",
      });
    } catch (err: any) {
      console.error("Category image upload failed:", err);
      toast({
        variant: "destructive",
        title: "Image Upload Failed",
        description: err?.message || "Could not upload image. Please try another file or enter an image URL.",
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = () => {
    clearLocalFileSelection();
    setFormData((prev) => ({ ...prev, image_url: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = formData.name.trim();
    if (!trimmedName) {
      setFormError("Category Name is required.");
      return;
    }

    const cleanSlug = generateCategorySlug(formData.slug || trimmedName);
    if (!cleanSlug) {
      setFormError("Please provide a valid Category Slug.");
      return;
    }

    // Client-side duplicate checks for instant feedback
    const duplicateName = categories.find(
      (c) =>
        c.id !== editingCategory?.id &&
        c.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (duplicateName) {
      setFormError(`Category "${trimmedName}" already exists. Please use a unique name.`);
      return;
    }

    const duplicateSlug = categories.find(
      (c) =>
        c.id !== editingCategory?.id &&
        c.slug.trim().toLowerCase() === cleanSlug.toLowerCase()
    );
    if (duplicateSlug) {
      setFormError(`Slug "${cleanSlug}" is already in use. Please edit the slug.`);
      return;
    }

    setSaving(true);
    try {
      let finalImageUrl = formData.image_url.trim();
      if (selectedFile && !finalImageUrl) {
        const { uploadToB2 } = await import("@/lib/b2Upload");
        finalImageUrl = await uploadToB2(selectedFile, "fashion-categories");
      }

      const subNames = formData.subcategories
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const savedCategory = await fashionCmsService.saveCategory({
        id: editingCategory?.id,
        name: trimmedName,
        slug: cleanSlug,
        gender: editingCategory?.gender || (["men", "women", "kids", "baby"].includes(cleanSlug) ? cleanSlug : "all"),
        parent_id: formData.parent_id || null,
        image_url: finalImageUrl,
        banner_url: editingCategory?.banner_url || finalImageUrl,
        description: formData.description.trim(),
        sort_order: Number(formData.sort_order) || 0,
        is_active: formData.is_active,
        show_on_homepage: formData.show_on_homepage,
        is_featured: formData.is_featured,
        seo_title: formData.seo_title.trim(),
        seo_description: formData.seo_description.trim(),
        subcategories: subNames,
      });

      // Sync subcategories in fashion_subcategories table cleanly
      if (savedCategory?.id) {
        await fashionCmsService.syncCategorySubcategories(
          { id: savedCategory.id, slug: cleanSlug },
          subNames
        );
      }

      toast({
        title: editingCategory ? "Category Updated" : "Category Created",
        description: `"${trimmedName}" has been saved to the database.`,
      });

      setIsDialogOpen(false);
      clearLocalFileSelection();
      await fetchData();
    } catch (err: any) {
      const msg = err?.message || "Failed to save fashion category.";
      setFormError(msg);
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: msg,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRequestDelete = async (cat: FashionCategory) => {
    setDeleteTarget(cat);
    setReassignCategoryId("");
    setCheckingDeps(true);
    try {
      const deps = await fashionCmsService.getCategoryDependencies({
        id: cat.id,
        slug: cat.slug,
      });
      setDeleteDeps({
        productsCount: deps.products.length,
        subcategoriesCount: deps.subcategories.length,
        childCategoriesCount: deps.childCategories.length,
      });
    } catch {
      setDeleteDeps({ productsCount: 0, subcategoriesCount: 0, childCategoriesCount: 0 });
    } finally {
      setCheckingDeps(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    const hasDependencies =
      deleteDeps.productsCount > 0 ||
      deleteDeps.subcategoriesCount > 0 ||
      deleteDeps.childCategoriesCount > 0;

    let targetCategoryObj: FashionCategory | null = null;
    if (hasDependencies) {
      if (!reassignCategoryId) {
        toast({
          variant: "destructive",
          title: "Reassignment Required",
          description: "Please select a destination category to safely reassign associated products and subcategories before deleting.",
        });
        return;
      }
      targetCategoryObj = categories.find((c) => c.id === reassignCategoryId) || null;
      if (!targetCategoryObj) return;
    }

    setDeleting(true);
    try {
      await fashionCmsService.reassignAndDeleteCategory(
        { id: deleteTarget.id, slug: deleteTarget.slug },
        targetCategoryObj ? { id: targetCategoryObj.id, slug: targetCategoryObj.slug } : null
      );

      toast({
        title: "Category Deleted",
        description: targetCategoryObj
          ? `"${deleteTarget.name}" deleted and items safely moved to "${targetCategoryObj.name}".`
          : `"${deleteTarget.name}" has been deleted.`,
      });

      setDeleteTarget(null);
      await fetchData();
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Delete Failed",
        description: err?.message || "Could not delete category.",
      });
    } finally {
      setDeleting(false);
    }
  };

  const previewImageSrc = localPreviewUrl || formData.image_url;
  const availableReassignTargets = categories.filter((c) => c.id !== deleteTarget?.id);
  const hasDeleteDeps =
    deleteDeps.productsCount > 0 ||
    deleteDeps.subcategoriesCount > 0 ||
    deleteDeps.childCategoriesCount > 0;

  const content = (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-gray-900">
            Fashion Categories Management
          </h1>
          <p className="text-gray-600 text-sm mt-1">
            Manage departments and subcategory groupings for Fashion & Family
          </p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="bg-primary text-primary-foreground">
          <Plus className="h-4 w-4 mr-2" />
          Add Fashion Category
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Fashion Categories ({categories.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Image</TableHead>
                <TableHead>Category Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Subcategories</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    Loading fashion categories...
                  </TableCell>
                </TableRow>
              ) : categories.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No fashion categories found. Click "Add Fashion Category" to create one.
                  </TableCell>
                </TableRow>
              ) : (
                categories.map((cat) => {
                  const catSubs = getSubcategoriesForCategory(cat);
                  const fallbackSubs = Array.isArray(cat.subcategories)
                    ? cat.subcategories
                    : typeof cat.subcategories === "string"
                    ? cat.subcategories.split(",").map((s) => s.trim()).filter(Boolean)
                    : [];
                  const displaySubNames =
                    catSubs.length > 0 ? catSubs.map((s) => s.name) : fallbackSubs;

                  return (
                    <TableRow key={cat.id} className={cat.is_active === false ? "opacity-60" : ""}>
                      <TableCell>
                        {cat.image_url ? (
                          <img
                            src={cat.image_url}
                            alt={cat.name}
                            className="h-10 w-10 object-cover rounded border"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded border bg-gray-100 flex items-center justify-center text-gray-400">
                            <ImageIcon className="h-4 w-4" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span className="font-bold text-primary">{cat.name}</span>
                          {cat.is_active === false && (
                            <Badge variant="secondary" className="text-[10px]">
                              Inactive
                            </Badge>
                          )}
                          {cat.is_featured && (
                            <Badge variant="outline" className="text-[10px] border-primary/40 text-primary">
                              Featured
                            </Badge>
                          )}
                          {cat.show_on_homepage === false && (
                            <Badge variant="outline" className="text-[10px] text-gray-500">
                              Hidden on Home
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <code className="text-xs">{cat.slug}</code>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1 max-w-md">
                          {displaySubNames.length > 0 ? (
                            displaySubNames.map((subName) => (
                              <Badge key={subName} variant="outline" className="text-[10px]">
                                {subName}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDialog(cat)}
                          aria-label={`Edit ${cat.name}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRequestDelete(cat)}
                          className="text-red-500"
                          aria-label={`Delete ${cat.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add / Edit Fashion Category Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "Edit Fashion Category" : "Add Fashion Category"}
            </DialogTitle>
            <DialogDescription>
              {editingCategory
                ? "Update category details, image, visibility settings, and SEO metadata."
                : "Create a new fashion category and publish it directly to the storefront."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {formError && (
              <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">
                {formError}
              </div>
            )}

            {/* 1. Category Name & 2. Category Slug */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="fashion-cat-name">Category Name *</Label>
                <Input
                  id="fashion-cat-name"
                  required
                  value={formData.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. MEN, WOMEN, BABY"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fashion-cat-slug">Category Slug *</Label>
                <Input
                  id="fashion-cat-slug"
                  required
                  value={formData.slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  placeholder="e.g. men, women, baby"
                />
              </div>
            </div>

            {/* 3. Category Image Upload with Preview */}
            <div className="space-y-2">
              <Label>Category Image</Label>
              <div className="border rounded-lg p-3 space-y-3 bg-gray-50/50">
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleImageFileSelect}
                    className="hidden"
                    id="fashion-cat-image-upload"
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
                        {previewImageSrc ? "Change Image" : "Upload Image"}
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
                      alt="Category preview"
                      className="h-28 w-28 object-cover rounded-md border bg-white"
                    />
                  </div>
                )}

                <div>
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
            </div>

            {/* 4. Category Description */}
            <div className="space-y-1.5">
              <Label htmlFor="fashion-cat-desc">Category Description</Label>
              <Textarea
                id="fashion-cat-desc"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe this category and the styles featured in it..."
              />
            </div>

            {/* Subcategories (comma separated, synced with Fashion Subcategories) */}
            <div className="space-y-1.5">
              <Label htmlFor="fashion-cat-subs">Subcategories (comma separated)</Label>
              <Textarea
                id="fashion-cat-subs"
                rows={2}
                value={formData.subcategories}
                onChange={(e) => setFormData({ ...formData, subcategories: e.target.value })}
                placeholder="T-Shirts, Shirts, Shorts, Jeans..."
              />
            </div>

            {/* 5. Parent Category & 6. Display Order */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Parent Category (Optional)</Label>
                <Select
                  value={formData.parent_id || "none"}
                  onValueChange={(value) =>
                    setFormData({ ...formData, parent_id: value === "none" ? "" : value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="None (Top-Level Category)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None (Top-Level Category)</SelectItem>
                    {categories
                      .filter((c) => c.id !== editingCategory?.id)
                      .map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="fashion-cat-order">Display Order</Label>
                <Input
                  id="fashion-cat-order"
                  type="number"
                  min={0}
                  value={formData.sort_order}
                  onChange={(e) =>
                    setFormData({ ...formData, sort_order: parseInt(e.target.value, 10) || 0 })
                  }
                />
              </div>
            </div>

            {/* 7. Category Status, 8. Show on Homepage, 9. Featured Category */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="flex items-center justify-between border rounded-lg p-3">
                <div>
                  <Label htmlFor="fashion-cat-status" className="text-sm font-medium block">
                    Category Status
                  </Label>
                  <span className="text-xs text-muted-foreground">
                    {formData.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
                <Switch
                  id="fashion-cat-status"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                />
              </div>

              <div className="flex items-center justify-between border rounded-lg p-3">
                <div>
                  <Label htmlFor="fashion-cat-home" className="text-sm font-medium block">
                    Show on Homepage
                  </Label>
                  <span className="text-xs text-muted-foreground">
                    {formData.show_on_homepage ? "Yes" : "No"}
                  </span>
                </div>
                <Switch
                  id="fashion-cat-home"
                  checked={formData.show_on_homepage}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, show_on_homepage: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between border rounded-lg p-3">
                <div>
                  <Label htmlFor="fashion-cat-featured" className="text-sm font-medium block">
                    Featured Category
                  </Label>
                  <span className="text-xs text-muted-foreground">
                    {formData.is_featured ? "Yes" : "No"}
                  </span>
                </div>
                <Switch
                  id="fashion-cat-featured"
                  checked={formData.is_featured}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_featured: checked })}
                />
              </div>
            </div>

            {/* 10. SEO Meta Title & 11. SEO Meta Description */}
            <div className="space-y-3 pt-2 border-t">
              <div className="space-y-1.5">
                <Label htmlFor="fashion-cat-seo-title">SEO Meta Title</Label>
                <Input
                  id="fashion-cat-seo-title"
                  value={formData.seo_title}
                  onChange={(e) => setFormData({ ...formData, seo_title: e.target.value })}
                  placeholder="e.g. Men's Fashion & Ethnic Wear | Lakshmi R Gold Palace"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fashion-cat-seo-desc">SEO Meta Description</Label>
                <Textarea
                  id="fashion-cat-seo-desc"
                  rows={2}
                  value={formData.seo_description}
                  onChange={(e) => setFormData({ ...formData, seo_description: e.target.value })}
                  placeholder="Concise description for search engines..."
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving || uploadingImage}
                className="bg-primary text-primary-foreground"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Category"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation & Relationship Protection Dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Delete Fashion Category
            </DialogTitle>
            <DialogDescription>
              {deleteTarget
                ? `Review associated records before deleting "${deleteTarget.name}".`
                : ""}
            </DialogDescription>
          </DialogHeader>

          {checkingDeps ? (
            <div className="py-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Checking associated products and subcategories...
            </div>
          ) : hasDeleteDeps ? (
            <div className="space-y-4 py-2">
              <div className="p-3 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-sm space-y-1">
                <p className="font-semibold">This category currently contains linked records:</p>
                <ul className="list-disc list-inside text-xs space-y-0.5">
                  {deleteDeps.productsCount > 0 && (
                    <li>{deleteDeps.productsCount} fashion product(s)</li>
                  )}
                  {deleteDeps.subcategoriesCount > 0 && (
                    <li>{deleteDeps.subcategoriesCount} subcategory(s)</li>
                  )}
                  {deleteDeps.childCategoriesCount > 0 && (
                    <li>{deleteDeps.childCategoriesCount} child category(s)</li>
                  )}
                </ul>
              </div>

              {availableReassignTargets.length > 0 ? (
                <div className="space-y-2">
                  <Label>Safely Reassign All Linked Items To *</Label>
                  <Select value={reassignCategoryId} onValueChange={setReassignCategoryId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose destination category..." />
                    </SelectTrigger>
                    <SelectContent>
                      {availableReassignTargets.map((target) => (
                        <SelectItem key={target.id} value={target.id}>
                          {target.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Products and subcategories will be moved safely before removing "{deleteTarget?.name}".
                  </p>
                </div>
              ) : (
                <p className="text-xs text-red-600">
                  Cannot delete the last remaining category while products or subcategories depend on it.
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-600 py-2">
              Are you sure you want to permanently delete <strong>{deleteTarget?.name}</strong>? No products or subcategories are linked to this category.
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
                (hasDeleteDeps && (!reassignCategoryId || availableReassignTargets.length === 0))
              }
            >
              {deleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : hasDeleteDeps ? (
                "Reassign & Delete"
              ) : (
                "Delete Category"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );

  return embedded ? content : <AdminLayout>{content}</AdminLayout>;
};

export default FashionCategoryManagement;
