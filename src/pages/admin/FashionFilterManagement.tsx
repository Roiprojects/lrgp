import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Palette, Scissors, ShieldAlert, Loader2, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "@/components/admin/AdminLayout";
import {
  fashionCmsService,
  FashionAgeGroup,
  FashionSize,
  FashionColor,
  FashionFabric,
  FashionProduct,
  generateCategorySlug,
  isValidHexColor,
  onFashionCmsUpdated,
} from "@/services/fashionCmsService";

interface FashionFilterManagementProps {
  embedded?: boolean;
}

type AttributeType = "age" | "size" | "color" | "fabric";

const FashionFilterManagement = ({ embedded = false }: FashionFilterManagementProps) => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("ageGroups");

  const [ageGroups, setAgeGroups] = useState<FashionAgeGroup[]>([]);
  const [sizes, setSizes] = useState<FashionSize[]>([]);
  const [colors, setColors] = useState<FashionColor[]>([]);
  const [fabrics, setFabrics] = useState<FashionFabric[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Add / Edit Dialog State
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<AttributeType>("age");
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [autoFieldEdited, setAutoFieldEdited] = useState(false);
  const [formError, setFormError] = useState("");

  // Safe Delete Dialog State
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: AttributeType; item: any } | null>(null);
  const [deleteDeps, setDeleteDeps] = useState<FashionProduct[]>([]);
  const [checkingDeps, setCheckingDeps] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchAllAttributes = async () => {
    setLoading(true);
    try {
      const [ages, szs, cols, fabs] = await Promise.all([
        fashionCmsService.getAgeGroups(),
        fashionCmsService.getSizes(),
        fashionCmsService.getColors(),
        fashionCmsService.getFabrics(),
      ]);
      setAgeGroups(ages);
      setSizes(szs);
      setColors(cols);
      setFabrics(fabs);
    } catch (e) {
      console.error("Error loading filter attributes", e);
      toast({
        title: "Load Error",
        description: "Could not fetch fashion attributes.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllAttributes();
    return onFashionCmsUpdated(fetchAllAttributes);
  }, []);

  const handleOpenAdd = (type: AttributeType) => {
    setDialogType(type);
    setIsEditingExisting(false);
    setAutoFieldEdited(false);
    setFormError("");

    if (type === "age") {
      setEditingItem({
        name: "",
        slug: "",
        is_active: true,
        sort_order: ageGroups.length + 1,
      });
    } else if (type === "size") {
      setEditingItem({
        name: "",
        code: "",
        size_category: "clothing",
        target_audience: "clothing",
        is_active: true,
        sort_order: sizes.length + 1,
      });
    } else if (type === "color") {
      setEditingItem({
        name: "",
        code: "",
        color_code: "#D4AF37",
        is_active: true,
        sort_order: colors.length + 1,
      });
    } else {
      setEditingItem({
        name: "",
        description: "",
        is_active: true,
        sort_order: fabrics.length + 1,
      });
    }
    setDialogOpen(true);
  };

  const handleOpenEdit = (type: AttributeType, item: any) => {
    setDialogType(type);
    setIsEditingExisting(true);
    setAutoFieldEdited(true);
    setFormError("");
    setEditingItem({
      ...item,
      is_active: item.is_active !== undefined ? Boolean(item.is_active) : true,
      ...(type === "size"
        ? {
            size_category: item.size_category || item.target_audience || "clothing",
            code: item.code || "",
          }
        : {}),
      ...(type === "color"
        ? {
            code: item.code || "",
            color_code: item.color_code || "#111827",
          }
        : {}),
      ...(type === "fabric"
        ? {
            description: item.description || "",
          }
        : {}),
    });
    setDialogOpen(true);
  };

  const handleNameChange = (name: string) => {
    setEditingItem((prev: any) => {
      if (!prev) return prev;
      const next = { ...prev, name };
      if (!autoFieldEdited) {
        if (dialogType === "age") {
          next.slug = generateCategorySlug(name);
        } else if (dialogType === "size") {
          next.code = name
            .toUpperCase()
            .replace(/[^A-Z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
        } else if (dialogType === "color") {
          next.code = name
            .toUpperCase()
            .replace(/[^A-Z0-9]+/g, "")
            .slice(0, 4);
        }
      }
      return next;
    });
  };

  const handleSave = async () => {
    setFormError("");
    const trimmedName = String(editingItem?.name || "").trim();
    if (!trimmedName) {
      setFormError("Name is required.");
      return;
    }

    if (dialogType === "color" && !isValidHexColor(editingItem?.color_code || "")) {
      setFormError("Please enter a valid HEX colour value (e.g. #1B3B22 or #D4AF37).");
      return;
    }

    setSaving(true);
    try {
      if (dialogType === "age") {
        const slug = String(editingItem.slug || "").trim() || generateCategorySlug(trimmedName);
        await fashionCmsService.saveAgeGroup({
          ...editingItem,
          name: trimmedName,
          slug,
        });
      } else if (dialogType === "size") {
        await fashionCmsService.saveSize({
          ...editingItem,
          name: trimmedName,
          size_category: editingItem.size_category || "clothing",
          target_audience: editingItem.size_category || "clothing",
        });
      } else if (dialogType === "color") {
        await fashionCmsService.saveColor({
          ...editingItem,
          name: trimmedName,
          color_code: String(editingItem.color_code || "#111827").trim().toUpperCase(),
        });
      } else if (dialogType === "fabric") {
        await fashionCmsService.saveFabric({
          ...editingItem,
          name: trimmedName,
          description: String(editingItem.description || "").trim(),
        });
      }

      toast({
        title: isEditingExisting ? "Attribute Updated" : "Attribute Saved",
        description: `"${trimmedName}" saved successfully.`,
      });
      setDialogOpen(false);
      await fetchAllAttributes();
    } catch (e: any) {
      const msg = e?.message || "Failed to save attribute.";
      setFormError(msg);
      toast({ title: "Save Error", description: msg, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleOpenDelete = async (type: AttributeType, item: any) => {
    setDeleteTarget({ type, item });
    setDeleteDeps([]);
    setDeleteDialogOpen(true);
    setCheckingDeps(true);
    try {
      const deps = await fashionCmsService.getAttributeDependencies(type, item);
      setDeleteDeps(deps.products || []);
    } catch {
      setDeleteDeps([]);
    } finally {
      setCheckingDeps(false);
    }
  };

  const handleDeactivateInstead = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { type, item } = deleteTarget;
      const updated = { ...item, is_active: false };
      if (type === "age") await fashionCmsService.saveAgeGroup(updated);
      else if (type === "size") await fashionCmsService.saveSize(updated);
      else if (type === "color") await fashionCmsService.saveColor(updated);
      else await fashionCmsService.saveFabric(updated);

      toast({
        title: "Attribute Deactivated",
        description: `"${item.name}" is now inactive and hidden from customer filters.`,
      });
      setDeleteDialogOpen(false);
      setDeleteTarget(null);
      await fetchAllAttributes();
    } catch (e: any) {
      toast({
        title: "Update Failed",
        description: e?.message || "Could not deactivate attribute.",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleConfirmDelete = async (allowUnlink: boolean) => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await fashionCmsService.deleteAttributeSafely(
        deleteTarget.type,
        deleteTarget.item,
        allowUnlink
      );
      toast({
        title: "Attribute Deleted",
        description: `"${deleteTarget.item.name}" has been deleted.`,
      });
      setDeleteDialogOpen(false);
      setDeleteTarget(null);
      await fetchAllAttributes();
    } catch (e: any) {
      toast({
        title: "Delete Blocked",
        description: e?.message || "Could not delete attribute.",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  };

  const renderStatusBadge = (isActive?: boolean) =>
    isActive !== false ? (
      <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Active</Badge>
    ) : (
      <Badge variant="outline" className="bg-gray-100 text-gray-600 border-gray-300">
        Inactive
      </Badge>
    );

  const modalTitle = isEditingExisting
    ? "Edit Attribute"
    : dialogType === "age"
    ? "Add Age Group"
    : dialogType === "size"
    ? "Add Size Option"
    : dialogType === "color"
    ? "Add Color"
    : "Add Fabric";

  const content = (
    <Card className="border shadow-sm">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <CardTitle className="text-xl font-display font-bold">Attributes &amp; Filter Management</CardTitle>
          <CardDescription>
            Manage dynamic options for Baby Age Groups, Product Sizes, Colors, and Fabrics.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-6 flex flex-wrap h-auto gap-1">
            <TabsTrigger value="ageGroups" className="gap-2">
              <ShieldAlert className="h-4 w-4" /> Baby Age Groups ({ageGroups.length})
            </TabsTrigger>
            <TabsTrigger value="sizes" className="gap-2">
              <Scissors className="h-4 w-4" /> Sizes ({sizes.length})
            </TabsTrigger>
            <TabsTrigger value="colors" className="gap-2">
              <Palette className="h-4 w-4" /> Colors ({colors.length})
            </TabsTrigger>
            <TabsTrigger value="fabrics" className="gap-2">
              <Scissors className="h-4 w-4" /> Fabrics ({fabrics.length})
            </TabsTrigger>
          </TabsList>

          {/* ==================== BABY AGE GROUPS TAB ==================== */}
          <TabsContent value="ageGroups" className="space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <h3 className="font-semibold text-lg">Baby Age Group Selectors</h3>
              <Button size="sm" onClick={() => handleOpenAdd("age")} className="bg-primary text-white gap-2">
                <Plus className="h-4 w-4" /> Add Age Group
              </Button>
            </div>
            <div className="border rounded-xl overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead>Age Group Name</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground text-sm">
                        <Loader2 className="h-4 w-4 animate-spin inline mr-2" /> Loading age groups...
                      </TableCell>
                    </TableRow>
                  ) : ageGroups.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground text-sm">
                        No baby age groups configured yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    ageGroups.map((ag) => (
                      <TableRow key={ag.id}>
                        <TableCell className="font-bold text-gray-900">{ag.name}</TableCell>
                        <TableCell className="text-xs text-gray-500 font-mono">{ag.slug}</TableCell>
                        <TableCell>{ag.sort_order ?? 0}</TableCell>
                        <TableCell>{renderStatusBadge(ag.is_active)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenEdit("age", ag)}
                              title="Edit Age Group"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenDelete("age", ag)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50"
                              title="Delete Age Group"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* ==================== SIZES TAB ==================== */}
          <TabsContent value="sizes" className="space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <h3 className="font-semibold text-lg">Clothing Sizes</h3>
              <Button size="sm" onClick={() => handleOpenAdd("size")} className="bg-primary text-white gap-2">
                <Plus className="h-4 w-4" /> Add Size Option
              </Button>
            </div>
            <div className="border rounded-xl overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead>Size Name</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground text-sm">
                        <Loader2 className="h-4 w-4 animate-spin inline mr-2" /> Loading sizes...
                      </TableCell>
                    </TableRow>
                  ) : sizes.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground text-sm">
                        No sizes configured yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    sizes.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="font-bold">{s.name}</TableCell>
                        <TableCell className="text-xs font-mono text-gray-600">{s.code || s.name}</TableCell>
                        <TableCell className="uppercase text-xs">
                          <Badge variant="outline" className="text-[10px] uppercase">
                            {s.size_category || s.target_audience || "clothing"}
                          </Badge>
                        </TableCell>
                        <TableCell>{s.sort_order ?? 0}</TableCell>
                        <TableCell>{renderStatusBadge(s.is_active)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenEdit("size", s)}
                              title="Edit Size"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenDelete("size", s)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50"
                              title="Delete Size"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* ==================== COLORS TAB ==================== */}
          <TabsContent value="colors" className="space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <h3 className="font-semibold text-lg">Colors Palette</h3>
              <Button size="sm" onClick={() => handleOpenAdd("color")} className="bg-primary text-white gap-2">
                <Plus className="h-4 w-4" /> Add Color
              </Button>
            </div>
            <div className="border rounded-xl overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead>Color Name</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Preview</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground text-sm">
                        <Loader2 className="h-4 w-4 animate-spin inline mr-2" /> Loading colors...
                      </TableCell>
                    </TableRow>
                  ) : colors.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground text-sm">
                        No colors configured yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    colors.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="font-bold">{c.name}</TableCell>
                        <TableCell className="text-xs font-mono text-gray-600">{c.code || "—"}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <div
                              className="h-6 w-6 rounded-full border border-gray-300 shadow-sm flex-shrink-0"
                              style={{ backgroundColor: c.color_code }}
                            />
                            <span className="text-xs font-mono">{c.color_code}</span>
                          </div>
                        </TableCell>
                        <TableCell>{c.sort_order ?? 0}</TableCell>
                        <TableCell>{renderStatusBadge(c.is_active)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenEdit("color", c)}
                              title="Edit Color"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenDelete("color", c)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50"
                              title="Delete Color"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* ==================== FABRICS TAB ==================== */}
          <TabsContent value="fabrics" className="space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <h3 className="font-semibold text-lg">Fabrics List</h3>
              <Button size="sm" onClick={() => handleOpenAdd("fabric")} className="bg-primary text-white gap-2">
                <Plus className="h-4 w-4" /> Add Fabric
              </Button>
            </div>
            <div className="border rounded-xl overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead>Fabric Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground text-sm">
                        <Loader2 className="h-4 w-4 animate-spin inline mr-2" /> Loading fabrics...
                      </TableCell>
                    </TableRow>
                  ) : fabrics.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground text-sm">
                        No fabrics configured yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    fabrics.map((f) => (
                      <TableRow key={f.id}>
                        <TableCell className="font-bold">{f.name}</TableCell>
                        <TableCell className="text-xs text-gray-600 max-w-md truncate">
                          {f.description || "—"}
                        </TableCell>
                        <TableCell>{f.sort_order ?? 0}</TableCell>
                        <TableCell>{renderStatusBadge(f.is_active)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenEdit("fabric", f)}
                              title="Edit Fabric"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenDelete("fabric", f)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50"
                              title="Delete Fabric"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>

        {/* Preserved Add / Edit Attribute Modal */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{modalTitle}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              {formError && (
                <div className="p-2.5 rounded-md bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="attr-name">Name *</Label>
                <Input
                  id="attr-name"
                  value={editingItem?.name || ""}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder={
                    dialogType === "age"
                      ? "e.g. 12–18 Months"
                      : dialogType === "size"
                      ? "e.g. XL or 4–5 Years"
                      : dialogType === "color"
                      ? "e.g. Royal Olive"
                      : "e.g. Banarasi Silk"
                  }
                />
              </div>

              {dialogType === "age" && (
                <div className="space-y-2">
                  <Label htmlFor="attr-slug">Slug (Unique)</Label>
                  <Input
                    id="attr-slug"
                    className="font-mono text-xs"
                    value={editingItem?.slug || ""}
                    onChange={(e) => {
                      setAutoFieldEdited(true);
                      setEditingItem((prev: any) => ({ ...prev, slug: e.target.value }));
                    }}
                    placeholder="e.g. 12-18M"
                  />
                </div>
              )}

              {dialogType === "size" && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor="attr-size-code">Size Code</Label>
                      <Input
                        id="attr-size-code"
                        className="font-mono text-xs uppercase"
                        value={editingItem?.code || ""}
                        onChange={(e) => {
                          setAutoFieldEdited(true);
                          setEditingItem((prev: any) => ({ ...prev, code: e.target.value }));
                        }}
                        placeholder="e.g. XL, K-4-5Y"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Size Category</Label>
                      <Select
                        value={editingItem?.size_category || "clothing"}
                        onValueChange={(val) =>
                          setEditingItem((prev: any) => ({
                            ...prev,
                            size_category: val,
                            target_audience: val,
                          }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="clothing">Clothing (Men / Women)</SelectItem>
                          <SelectItem value="kids">Kids</SelectItem>
                          <SelectItem value="baby">Baby</SelectItem>
                          <SelectItem value="all">All Categories</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </>
              )}

              {dialogType === "color" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="attr-color-code">Colour Code</Label>
                    <Input
                      id="attr-color-code"
                      className="font-mono text-xs uppercase"
                      value={editingItem?.code || ""}
                      onChange={(e) => {
                        setAutoFieldEdited(true);
                        setEditingItem((prev: any) => ({ ...prev, code: e.target.value }));
                      }}
                      placeholder="e.g. OLV, NVY, GLD"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="attr-hex">Color Hex Code</Label>
                    <div className="flex items-center space-x-3">
                      <Input
                        type="color"
                        className="w-12 h-10 p-1 cursor-pointer"
                        value={
                          isValidHexColor(editingItem?.color_code || "")
                            ? editingItem.color_code
                            : "#000000"
                        }
                        onChange={(e) =>
                          setEditingItem((prev: any) => ({
                            ...prev,
                            color_code: e.target.value.toUpperCase(),
                          }))
                        }
                      />
                      <Input
                        id="attr-hex"
                        className="font-mono"
                        value={editingItem?.color_code || "#000000"}
                        onChange={(e) =>
                          setEditingItem((prev: any) => ({ ...prev, color_code: e.target.value }))
                        }
                        placeholder="#D4AF37"
                      />
                      <div
                        className="h-9 w-9 rounded-full border border-gray-300 flex-shrink-0 shadow-inner"
                        style={{
                          backgroundColor: isValidHexColor(editingItem?.color_code || "")
                            ? editingItem.color_code
                            : "#ffffff",
                        }}
                        title="Live Swatch Preview"
                      />
                    </div>
                  </div>
                </>
              )}

              {dialogType === "fabric" && (
                <div className="space-y-2">
                  <Label htmlFor="attr-fabric-desc">Fabric Description</Label>
                  <Textarea
                    id="attr-fabric-desc"
                    rows={2}
                    value={editingItem?.description || ""}
                    onChange={(e) =>
                      setEditingItem((prev: any) => ({ ...prev, description: e.target.value }))
                    }
                    placeholder="Short description of fabric texture, weave, and feel..."
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="attr-sort-order">Sort Order</Label>
                <Input
                  id="attr-sort-order"
                  type="number"
                  min={0}
                  value={editingItem?.sort_order ?? 1}
                  onChange={(e) =>
                    setEditingItem((prev: any) => ({
                      ...prev,
                      sort_order: parseInt(e.target.value, 10) || 0,
                    }))
                  }
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg border bg-gray-50/70">
                <div>
                  <Label htmlFor="attr-active" className="text-sm font-medium">
                    Status ({editingItem?.is_active !== false ? "Active" : "Inactive"})
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Inactive attributes are hidden from customer storefront filters.
                  </p>
                </div>
                <Switch
                  id="attr-active"
                  checked={editingItem?.is_active !== false}
                  onCheckedChange={(checked) =>
                    setEditingItem((prev: any) => ({ ...prev, is_active: checked }))
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={saving} className="bg-primary text-white">
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> Saving...
                  </>
                ) : (
                  "Save Attribute"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Safe Delete Confirmation Dialog with Product Relationship Protection */}
        <Dialog open={deleteDialogOpen} onOpenChange={(open) => !open && setDeleteDialogOpen(false)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-700">
                <AlertTriangle className="h-5 w-5" />
                Delete Attribute
              </DialogTitle>
              <DialogDescription>
                Checking product references before deleting{" "}
                <strong>{deleteTarget?.item?.name}</strong>.
              </DialogDescription>
            </DialogHeader>

            {checkingDeps ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" />
                Checking linked fashion products...
              </div>
            ) : deleteDeps.length > 0 ? (
              <div className="space-y-3 py-2">
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  <strong>{deleteDeps.length} fashion product(s)</strong> currently use{" "}
                  <strong>&quot;{deleteTarget?.item?.name}&quot;</strong>. Deleting it directly is blocked to protect catalog integrity.
                </div>
                <ul className="text-xs text-gray-600 list-disc pl-5 max-h-28 overflow-y-auto space-y-1">
                  {deleteDeps.slice(0, 6).map((p) => (
                    <li key={p.id}>{p.name}</li>
                  ))}
                  {deleteDeps.length > 6 && (
                    <li>...and {deleteDeps.length - 6} more product(s)</li>
                  )}
                </ul>
                <p className="text-xs text-muted-foreground">
                  You can safely <strong>Deactivate</strong> it instead (keeps product data intact while hiding it from filters), or unlink it from those products and delete permanently.
                </p>
              </div>
            ) : (
              <p className="text-sm text-gray-600 py-2">
                Are you sure you want to permanently delete{" "}
                <strong>&quot;{deleteTarget?.item?.name}&quot;</strong>? No fashion products currently reference this attribute.
              </p>
            )}

            <DialogFooter className="gap-2 sm:gap-2">
              <Button
                variant="outline"
                onClick={() => setDeleteDialogOpen(false)}
                disabled={deleting}
              >
                Cancel
              </Button>
              {deleteDeps.length > 0 ? (
                <>
                  <Button
                    variant="secondary"
                    onClick={handleDeactivateInstead}
                    disabled={deleting || checkingDeps}
                  >
                    Deactivate Instead
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => handleConfirmDelete(true)}
                    disabled={deleting || checkingDeps}
                  >
                    {deleting ? "Deleting..." : "Unlink & Delete"}
                  </Button>
                </>
              ) : (
                <Button
                  variant="destructive"
                  onClick={() => handleConfirmDelete(false)}
                  disabled={deleting || checkingDeps}
                >
                  {deleting ? "Deleting..." : "Delete Attribute"}
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );

  return embedded ? content : <AdminLayout>{content}</AdminLayout>;
};

export default FashionFilterManagement;
