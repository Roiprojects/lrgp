import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Grid } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import AdminLayout from "@/components/admin/AdminLayout";
import { fashionCmsService, FashionCollection, onFashionCmsUpdated } from "@/services/fashionCmsService";
import { Switch } from "@/components/ui/switch";

interface FashionCollectionManagementProps {
  embedded?: boolean;
}

const FashionCollectionManagement = ({ embedded = false }: FashionCollectionManagementProps) => {
  const { toast } = useToast();
  const [collections, setCollections] = useState<FashionCollection[]>([]);
  const [loading, setLoading] = useState(true);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCol, setEditingCol] = useState<Partial<FashionCollection> | null>(null);

  const fetchCollections = async () => {
    setLoading(true);
    try {
      const data = await fashionCmsService.getCollections();
      setCollections(data);
    } catch (e) {
      console.error("Error fetching collections", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollections();
    return onFashionCmsUpdated(fetchCollections);
  }, []);

  const handleOpenAdd = () => {
    setEditingCol({
      name: "",
      slug: "",
      description: "",
      banner_url: "",
      is_active: true,
      sort_order: collections.length + 1
    });
    setDialogOpen(true);
  };

  const handleOpenEdit = (col: FashionCollection) => {
    setEditingCol({ ...col });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!editingCol?.name) {
      toast({ title: "Error", description: "Collection name is required.", variant: "destructive" });
      return;
    }

    try {
      const slug = editingCol.slug || editingCol.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      await fashionCmsService.saveCollection({
        ...editingCol,
        slug
      });
      toast({ title: "Saved", description: "Collection saved successfully." });
      setDialogOpen(false);
      fetchCollections();
    } catch (e: any) {
      toast({ title: "Save Error", description: e.message || "Failed to save collection", variant: "destructive" });
    }
  };

  const handleDelete = async (col: FashionCollection) => {
    if (!confirm(`Delete collection "${col.name}"?`)) return;
    try {
      await fashionCmsService.deleteCollection(col.id);
      toast({ title: "Deleted", description: `"${col.name}" removed.` });
      fetchCollections();
    } catch (e: any) {
      toast({ title: "Delete Error", description: e.message || "Failed to delete", variant: "destructive" });
    }
  };

  const content = (
    <Card className="border shadow-sm">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <CardTitle className="text-xl font-display font-bold">Featured Collections Management</CardTitle>
          <CardDescription>Manage dynamic collection cards (New Arrivals, Editor's Picks, Festive Collection, etc.).</CardDescription>
        </div>
        <Button onClick={handleOpenAdd} className="bg-primary text-white gap-2">
          <Plus className="h-4 w-4" /> Add Collection
        </Button>
      </CardHeader>

      <CardContent>
        <div className="border rounded-xl overflow-hidden">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead>Collection Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading collections...</TableCell>
                </TableRow>
              ) : collections.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No collections found.</TableCell>
                </TableRow>
              ) : (
                collections.map((col) => (
                  <TableRow key={col.id}>
                    <TableCell className="font-bold text-gray-900">{col.name}</TableCell>
                    <TableCell className="text-xs text-gray-500 font-mono">{col.slug}</TableCell>
                    <TableCell className="text-xs text-gray-600 max-w-xs truncate">{col.description || '—'}</TableCell>
                    <TableCell>{col.sort_order || 0}</TableCell>
                    <TableCell>
                      {col.is_active !== false ? (
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                      ) : (
                        <Badge variant="outline" className="text-gray-500">Inactive</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(col)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(col)} className="text-red-500">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{editingCol?.id ? "Edit Collection" : "Add Collection"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Collection Name</Label>
                <Input
                  value={editingCol?.name || ""}
                  onChange={(e) => setEditingCol(prev => prev ? ({ ...prev, name: e.target.value }) : null)}
                  placeholder="e.g. Silk Saree Heritage Collection"
                />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={editingCol?.description || ""}
                  onChange={(e) => setEditingCol(prev => prev ? ({ ...prev, description: e.target.value }) : null)}
                  placeholder="Short tagline or summary..."
                />
              </div>

              <div className="space-y-2">
                <Label>Banner Image URL</Label>
                <Input
                  value={editingCol?.banner_url || ""}
                  onChange={(e) => setEditingCol(prev => prev ? ({ ...prev, banner_url: e.target.value }) : null)}
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-md border bg-gray-50">
                <Label>Active</Label>
                <Switch
                  checked={editingCol?.is_active !== false}
                  onCheckedChange={(checked) => setEditingCol(prev => prev ? ({ ...prev, is_active: checked }) : null)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} className="bg-primary text-white">Save Collection</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );

  return embedded ? content : <AdminLayout>{content}</AdminLayout>;
};

export default FashionCollectionManagement;
