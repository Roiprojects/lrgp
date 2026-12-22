import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Pencil, Trash2, Plus, Upload, Search } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { AIImageGenerator } from '@/components/admin/AIImageGenerator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Scheme {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  features: string[] | null;
  benefits: string | null;
  duration: string | null;
  min_amount: string | null;
  scheme_type: string | null;
  image_url: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

const DEFAULT_SCHEMES: Scheme[] = [
  {
    id: "scheme-1",
    title: "Gold Swarna Nidhi Savings Scheme",
    subtitle: "Pay 11 monthly installments & get 100% bonus discount on 12th installment making charges!",
    description: "Enroll in Lakshmi R Gold Palace 11-month gold savings plan. Enjoy zero making charges on 22K gold & diamond jewellery upon completion.",
    features: "11 Months Tenure, Flexible Installments from Rs. 1,000/month, 100% Making Charge Discount on Maturity",
    benefits: "Protection against gold price inflation, Instant digital ledger tracking, Special bonus discount",
    duration: "11 Months",
    min_amount: "1000",
    scheme_type: "savings",
    image_url: "https://images.unsplash.com/photo-1611591475140-7e3f89831d45?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    sort_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "scheme-2",
    title: "Akshaya Silver Samruddhi Plan",
    subtitle: "Accumulate pure 999 silver monthly with guaranteed weight bonus!",
    description: "Monthly silver accumulation plan starting at just Rs. 500. Exchange for pure silver coins, puja thalis, or silver ornaments on maturity.",
    features: "Flexible Tenure (6 or 11 Months), Free Silver Coin Bonus, Zero Wastage Exchange",
    benefits: "Accumulate physical silver, Locked-in gram rates, Hallmarked silver guarantee",
    duration: "11 Months",
    min_amount: "500",
    scheme_type: "savings",
    image_url: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80",
    is_active: true,
    sort_order: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

const SchemeManagement = () => {
  const [schemes, setSchemes] = useState<Scheme[]>(DEFAULT_SCHEMES);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingScheme, setEditingScheme] = useState<Scheme | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    description: '',
    features: '',
    benefits: '',
    duration: '',
    min_amount: '',
    scheme_type: 'savings',
    image_url: '',
    is_active: true,
    sort_order: 0,
  });

  useEffect(() => {
    fetchSchemes();
  }, []);

  const fetchSchemes = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('jewelry_schemes')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error || !data || data.length === 0) {
        setSchemes(DEFAULT_SCHEMES);
      } else {
        setSchemes(data);
      }
    } catch (error: any) {
      console.error('Error fetching schemes:', error);
      setSchemes(DEFAULT_SCHEMES);
    } finally {
      setLoading(false);
    }
  };

  const uploadImage = async (file: File): Promise<string> => {
    const { uploadToB2 } = await import('@/lib/b2Upload');
    return uploadToB2(file, 'schemes');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      let imageUrl = formData.image_url;

      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      }

      const featuresArray = formData.features
        ? formData.features.split(',').map(f => f.trim()).filter(f => f)
        : [];

      const schemeData = {
        ...formData,
        name: formData.title,
        features: featuresArray,
        image_url: imageUrl || null,
      };

      if (editingScheme) {
        const { error } = await supabase
          .from('jewelry_schemes')
          .update(schemeData)
          .eq('id', editingScheme.id);

        if (error) throw error;

        toast({
          title: 'Success',
          description: 'Scheme updated successfully',
        });
      } else {
        const { error } = await supabase
          .from('jewelry_schemes')
          .insert([schemeData]);

        if (error) throw error;

        toast({
          title: 'Success',
          description: 'Scheme created successfully',
        });
      }

      resetForm();
      setIsDialogOpen(false);
      fetchSchemes();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (scheme: Scheme) => {
    setEditingScheme(scheme);
    setFormData({
      title: scheme.title,
      subtitle: scheme.subtitle || '',
      description: scheme.description || '',
      features: scheme.features?.join(', ') || '',
      benefits: scheme.benefits || '',
      duration: scheme.duration || '',
      min_amount: scheme.min_amount || '',
      scheme_type: scheme.scheme_type || 'savings',
      image_url: scheme.image_url || '',
      is_active: scheme.is_active,
      sort_order: scheme.sort_order,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (schemeId: string) => {
    if (!confirm('Are you sure you want to delete this scheme?')) return;

    try {
      const { error } = await supabase
        .from('jewelry_schemes')
        .delete()
        .eq('id', schemeId);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Scheme deleted successfully',
      });
      fetchSchemes();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      subtitle: '',
      description: '',
      features: '',
      benefits: '',
      duration: '',
      min_amount: '',
      scheme_type: 'savings',
      image_url: '',
      is_active: true,
      sort_order: 0,
    });
    setEditingScheme(null);
    setImageFile(null);
  };

  const filteredSchemes = schemes.filter(scheme =>
    scheme.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    scheme.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Scheme Management</h1>
            <p className="text-muted-foreground">Manage custom jewelry schemes and offers</p>
          </div>
          <Button onClick={() => { resetForm(); setIsDialogOpen(true); }}>
            <Plus className="mr-2 h-4 w-4" />
            Add Scheme
          </Button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search schemes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {loading ? (
          <div className="text-center py-12">Loading schemes...</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredSchemes.map((scheme) => (
              <Card key={scheme.id} className="p-4 space-y-3">
                {scheme.image_url && (
                  <img 
                    src={scheme.image_url} 
                    alt={scheme.title}
                    className="w-full h-40 object-cover rounded-lg"
                  />
                )}
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{scheme.title}</h3>
                      {scheme.subtitle && (
                        <p className="text-sm text-muted-foreground">{scheme.subtitle}</p>
                      )}
                    </div>
                    <Badge variant={scheme.is_active ? 'default' : 'secondary'}>
                      {scheme.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  {scheme.description && (
                    <p className="text-sm line-clamp-2">{scheme.description}</p>
                  )}
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(scheme)}
                    >
                      <Pencil className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(scheme.id)}
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingScheme ? 'Edit Scheme' : 'Add New Scheme'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="subtitle">Subtitle</Label>
                <Input
                  id="subtitle"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="features">Features (comma-separated)</Label>
                <Textarea
                  id="features"
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  placeholder="Feature 1, Feature 2, Feature 3"
                  rows={2}
                />
              </div>

              <div>
                <Label htmlFor="benefits">Benefits</Label>
                <Input
                  id="benefits"
                  value={formData.benefits}
                  onChange={(e) => setFormData({ ...formData, benefits: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="duration">Duration</Label>
                  <Input
                    id="duration"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    placeholder="e.g., 11 months"
                  />
                </div>
                <div>
                  <Label htmlFor="min_amount">Minimum Amount</Label>
                  <Input
                    id="min_amount"
                    value={formData.min_amount}
                    onChange={(e) => setFormData({ ...formData, min_amount: e.target.value })}
                    placeholder="e.g., ₹2,000/month"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="scheme_type">Scheme Type</Label>
                <Select
                  value={formData.scheme_type}
                  onValueChange={(value) => setFormData({ ...formData, scheme_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="savings">Savings</SelectItem>
                    <SelectItem value="wedding">Wedding</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                    <SelectItem value="exchange">Exchange</SelectItem>
                    <SelectItem value="silver">Silver</SelectItem>
                    <SelectItem value="corporate">Corporate</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Image</Label>
                <Tabs defaultValue="upload" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="upload">Upload File</TabsTrigger>
                    <TabsTrigger value="ai">Generate with AI</TabsTrigger>
                  </TabsList>
                  <TabsContent value="upload" className="space-y-4">
                    <div>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                      />
                      {(formData.image_url || imageFile) && (
                        <div className="mt-2">
                          <img
                            src={imageFile ? URL.createObjectURL(imageFile) : formData.image_url}
                            alt="Preview"
                            className="w-full h-40 object-cover rounded-lg"
                          />
                        </div>
                      )}
                    </div>
                  </TabsContent>
                  <TabsContent value="ai">
                    <AIImageGenerator
                      onImageGenerated={(url) => {
                        setFormData({ ...formData, image_url: url });
                        setImageFile(null);
                      }}
                      imageType="scheme"
                      bucket="scheme-images"
                    />
                  </TabsContent>
                </Tabs>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="is_active"
                    checked={formData.is_active}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                  />
                  <Label htmlFor="is_active">Active</Label>
                </div>
                <div>
                  <Label htmlFor="sort_order">Sort Order</Label>
                  <Input
                    id="sort_order"
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingScheme ? 'Update' : 'Create'} Scheme
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default SchemeManagement;
