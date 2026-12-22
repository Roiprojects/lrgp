import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, RefreshCw, TrendingUp, DollarSign } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";

interface PriceSetting {
  id: string;
  metal_type: string;
  price_per_gram: number;
  currency: string;
  auto_update_enabled: boolean;
  api_source: string;
  last_updated_at: string;
}

const PriceManagement = () => {
  const [priceSettings, setPriceSettings] = useState<PriceSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSetting, setEditingSetting] = useState<PriceSetting | null>(null);
  const [formData, setFormData] = useState({
    metal_type: "",
    gold_type: "",
    price_per_gram: 0,
    currency: "INR",
    auto_update_enabled: false,
    api_source: "",
    description: "",
  });
  const { toast } = useToast();

  const metalTypes = [
    { value: "gold", label: "Gold" },
    { value: "silver", label: "Silver" },
    { value: "platinum", label: "Platinum" },
  ];

  const goldTypes = [
    { value: "24k", label: "24K Gold" },
    { value: "22k", label: "22K Gold" },
    { value: "18k", label: "18K Gold" },
  ];

  const currencies = [
    { value: "INR", label: "INR (₹)" },
    { value: "USD", label: "USD ($)" },
    { value: "EUR", label: "EUR (€)" },
  ];

  useEffect(() => {
    fetchPriceSettings();
  }, []);

  const fetchPriceSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('price_settings')
        .select('*')
        .order('metal_type', { ascending: true });

      if (error) throw error;
      setPriceSettings(data || []);
    } catch (error) {
      console.error('Error fetching price settings:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch price settings",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const settingData = {
        metal_type: formData.metal_type,
        gold_type: formData.metal_type === 'gold' ? formData.gold_type : null,
        price_per_gram: formData.price_per_gram,
        currency: formData.currency,
        auto_update_enabled: formData.auto_update_enabled,
        api_source: formData.api_source,
        description: formData.description,
        last_updated_at: new Date().toISOString(),
      };

      let result;
      if (editingSetting) {
        result = await supabase
          .from('price_settings')
          .update(settingData)
          .eq('id', editingSetting.id);
      } else {
        result = await supabase
          .from('price_settings')
          .insert([settingData]);
      }

      if (result.error) throw result.error;

      toast({
        title: "Success",
        description: `Price setting ${editingSetting ? 'updated' : 'created'} successfully`,
      });

      setDialogOpen(false);
      resetForm();
      fetchPriceSettings();
    } catch (error) {
      console.error('Error saving price setting:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save price setting",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (setting: PriceSetting) => {
    setEditingSetting(setting);
    setFormData({
      metal_type: setting.metal_type,
      gold_type: (setting as any).gold_type || "",
      price_per_gram: setting.price_per_gram,
      currency: setting.currency,
      auto_update_enabled: setting.auto_update_enabled,
      api_source: setting.api_source || "",
      description: (setting as any).description || "",
    });
    setDialogOpen(true);
  };

  const handleDelete = async (settingId: string) => {
    if (!confirm('Are you sure you want to delete this price setting?')) return;

    try {
      const { error } = await supabase
        .from('price_settings')
        .delete()
        .eq('id', settingId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Price setting deleted successfully",
      });
      fetchPriceSettings();
    } catch (error) {
      console.error('Error deleting price setting:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete price setting",
      });
    }
  };

  const handleManualUpdate = async (settingId: string) => {
    try {
      setLoading(true);
      const { error } = await supabase
        .from('price_settings')
        .update({ last_updated_at: new Date().toISOString() })
        .eq('id', settingId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Price updated successfully",
      });
      fetchPriceSettings();
    } catch (error) {
      console.error('Error updating price:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update price",
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      metal_type: "",
      gold_type: "",
      price_per_gram: 0,
      currency: "INR",
      auto_update_enabled: false,
      api_source: "",
      description: "",
    });
    setEditingSetting(null);
  };

  const formatCurrency = (amount: number, currency: string) => {
    const symbols = { INR: "₹", USD: "$", EUR: "€" };
    return `${symbols[currency as keyof typeof symbols] || currency} ${amount.toLocaleString()}`;
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-display font-bold">Price Management</h1>
            <p className="text-muted-foreground">Manage gold, silver, and other metal prices</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="h-4 w-4 mr-2" />
                Add Price Setting
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {editingSetting ? 'Edit Price Setting' : 'Add New Price Setting'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Metal Type</label>
                  <Select 
                    value={formData.metal_type} 
                    onValueChange={(value) => setFormData({...formData, metal_type: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select metal type" />
                    </SelectTrigger>
                    <SelectContent>
                      {metalTypes.map((metal) => (
                        <SelectItem key={metal.value} value={metal.value}>
                          {metal.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {formData.metal_type === 'gold' && (
                  <div>
                    <label className="text-sm font-medium">Gold Type</label>
                    <Select 
                      value={formData.gold_type} 
                      onValueChange={(value) => setFormData({...formData, gold_type: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select gold type" />
                      </SelectTrigger>
                      <SelectContent>
                        {goldTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Price per Gram</label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.price_per_gram}
                      onChange={(e) => setFormData({...formData, price_per_gram: parseFloat(e.target.value) || 0})}
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Currency</label>
                    <Select 
                      value={formData.currency} 
                      onValueChange={(value) => setFormData({...formData, currency: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {currencies.map((currency) => (
                          <SelectItem key={currency.value} value={currency.value}>
                            {currency.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">API Source (Optional)</label>
                  <Input
                    value={formData.api_source}
                    onChange={(e) => setFormData({...formData, api_source: e.target.value})}
                    placeholder="e.g., metals-api.com"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Description</label>
                  <Input
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="e.g., 24K Gold Price per gram"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="auto_update"
                    checked={formData.auto_update_enabled}
                    onChange={(e) => setFormData({...formData, auto_update_enabled: e.target.checked})}
                  />
                  <label htmlFor="auto_update" className="text-sm font-medium">
                    Enable Auto Update
                  </label>
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Saving...' : editingSetting ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Price Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {priceSettings.map((setting) => (
            <Card key={setting.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium capitalize">
                  {setting.metal_type} Price
                </CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(setting.price_per_gram, setting.currency)}/g
                </div>
                <p className="text-xs text-muted-foreground">
                  Last updated: {new Date(setting.last_updated_at).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-4">
          {loading ? (
            <div className="text-center py-8">Loading price settings...</div>
          ) : priceSettings.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">No price settings found. Create your first price setting!</p>
              </CardContent>
            </Card>
          ) : (
            priceSettings.map((setting) => (
              <Card key={setting.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center">
                        <TrendingUp className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg capitalize">
                          {setting.metal_type} {(setting as any).gold_type ? `(${(setting as any).gold_type?.toUpperCase()})` : ''}
                        </h3>
                        <p className="text-2xl font-bold text-primary">
                          {formatCurrency(setting.price_per_gram, setting.currency)}/gram
                        </p>
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge variant={setting.auto_update_enabled ? "default" : "secondary"}>
                            {setting.auto_update_enabled ? "Auto Update" : "Manual"}
                          </Badge>
                          {setting.api_source && (
                            <Badge variant="outline">
                              {setting.api_source}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Last updated: {new Date(setting.last_updated_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleManualUpdate(setting.id)}
                        disabled={loading}
                      >
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(setting)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(setting.id)}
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

export default PriceManagement;