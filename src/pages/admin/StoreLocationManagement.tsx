import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Eye, MapPin, Phone, Clock, Upload, Image as ImageIcon, X } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";

interface StoreLocation {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
  hours: any;
  latitude: number;
  longitude: number;
  is_active: boolean;
  created_at: string;
  features?: string[];
  image_url?: string | null;
  gallery_images?: string[] | null;
}

import { DEFAULT_STORE_LOCATIONS } from "@/data/storeData";

const StoreLocationManagement = () => {
  const [storeLocations, setStoreLocations] = useState<any[]>(DEFAULT_STORE_LOCATIONS);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<StoreLocation | null>(null);
  const [viewingLocation, setViewingLocation] = useState<StoreLocation | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    phone: "",
    email: "",
    hours: {
      weekdays: "Mon - Sun: 10:00 AM - 8:30 PM",
      weekends: "10:00 AM - 9:00 PM",
      sunday: "11:00 AM - 7:00 PM"
    },
    latitude: 0,
    longitude: 0,
    is_active: true,
    features: [] as string[],
    image_url: "" as string,
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchStoreLocations();
  }, []);

  const fetchStoreLocations = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('store_locations')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error || !data || data.length === 0) {
        setStoreLocations(DEFAULT_STORE_LOCATIONS);
      } else {
        setStoreLocations(data);
      }
    } catch (error) {
      console.error('Error fetching store locations:', error);
      setStoreLocations(DEFAULT_STORE_LOCATIONS);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile) return formData.image_url || null;

    setUploadingImage(true);
    try {
      const { uploadToB2 } = await import('@/lib/b2Upload');
      const publicUrl = await uploadToB2(imageFile, 'stores');
      return publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to upload image",
      });
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      let imageUrl = formData.image_url;
      
      if (imageFile) {
        const uploadedUrl = await uploadImage();
        if (uploadedUrl) {
          imageUrl = uploadedUrl;
        }
      }

      const locationData = {
        name: formData.name,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
        phone: formData.phone,
        email: formData.email,
        hours: formData.hours,
        latitude: formData.latitude,
        longitude: formData.longitude,
        is_active: formData.is_active,
        features: formData.features,
        image_url: imageUrl,
        sort_order: 0
      };

      if (editingLocation) {
        const { error } = await supabase
          .from('store_locations')
          .update(locationData)
          .eq('id', editingLocation.id);

        if (error) throw error;
        
        toast({
          title: "Success",
          description: "Store location updated successfully",
        });
      } else {
        const { error } = await supabase
          .from('store_locations')
          .insert([locationData]);

        if (error) throw error;
        
        toast({
          title: "Success",
          description: "Store location created successfully",
        });
      }

      setDialogOpen(false);
      resetForm();
      fetchStoreLocations();
    } catch (error) {
      console.error('Error saving store location:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save store location",
      });
    }
  };

  const handleEdit = (location: StoreLocation) => {
    setEditingLocation(location);
    setFormData({
      name: location.name,
      address: location.address,
      city: location.city,
      state: location.state,
      pincode: location.pincode,
      phone: location.phone,
      email: location.email || "",
      hours: typeof location.hours === 'object' ? location.hours : {
        weekdays: "Mon - Sun: 10:00 AM - 8:30 PM",
        weekends: "10:00 AM - 9:00 PM",
        sunday: "11:00 AM - 7:00 PM"
      },
      latitude: location.latitude || 0,
      longitude: location.longitude || 0,
      is_active: location.is_active,
      features: location.features || [],
      image_url: location.image_url || "",
    });
    setImagePreview(location.image_url || null);
    setDialogOpen(true);
  };

  const handleView = (location: StoreLocation) => {
    setViewingLocation(location);
    setViewDialogOpen(true);
  };

  const handleDelete = async (locationId: string) => {
    if (!confirm('Are you sure you want to delete this store location?')) return;

    try {
      const { error } = await supabase
        .from('store_locations')
        .delete()
        .eq('id', locationId);

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Store location deleted successfully",
      });
      
      fetchStoreLocations();
    } catch (error) {
      console.error('Error deleting store location:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete store location",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      phone: "",
      email: "",
      hours: {
        weekdays: "Mon - Sun: 10:00 AM - 8:30 PM",
        weekends: "10:00 AM - 9:00 PM",
        sunday: "11:00 AM - 7:00 PM"
      },
      latitude: 0,
      longitude: 0,
      is_active: true,
      features: [],
      image_url: "",
    });
    setEditingLocation(null);
    setImageFile(null);
    setImagePreview(null);
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setFormData({...formData, image_url: ""});
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-display font-bold">Store Location Management</h1>
            <p className="text-muted-foreground">Manage your store locations, images and contact information</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="h-4 w-4 mr-2" />
                Add Store Location
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingLocation ? 'Edit Store Location' : 'Add New Store Location'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Image Upload Section */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Store Image</label>
                  <div className="border-2 border-dashed border-border rounded-lg p-4">
                    {imagePreview ? (
                      <div className="relative">
                        <img 
                          src={imagePreview} 
                          alt="Store preview" 
                          className="w-full h-48 object-cover rounded-lg"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute top-2 right-2"
                          onClick={removeImage}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center h-48 cursor-pointer">
                        <Upload className="h-10 w-10 text-muted-foreground mb-2" />
                        <span className="text-sm text-muted-foreground">Click to upload store image</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Store Name</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g., Lakshmi R Gold Palace  - Main Branch"
                    required
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Address</label>
                  <Textarea
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    placeholder="Complete address"
                    rows={3}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">City</label>
                    <Input
                      value={formData.city}
                      onChange={(e) => setFormData({...formData, city: e.target.value})}
                      placeholder="City"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">State</label>
                    <Input
                      value={formData.state}
                      onChange={(e) => setFormData({...formData, state: e.target.value})}
                      placeholder="State"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Pincode</label>
                    <Input
                      value={formData.pincode}
                      onChange={(e) => setFormData({...formData, pincode: e.target.value})}
                      placeholder="Pincode"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Phone</label>
                    <Input
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="+91 80 1234 5678"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Email</label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    placeholder="store@example.com"
                  />
                </div>

                {/* Business Hours Section */}
                <div className="space-y-4">
                  <label className="text-sm font-medium">Business Hours</label>
                  <div className="grid gap-3">
                    <div>
                      <label className="text-xs text-muted-foreground">Monday - Friday</label>
                      <Input
                        value={formData.hours.weekdays}
                        onChange={(e) => setFormData({...formData, hours: {...formData.hours, weekdays: e.target.value}})}
                        placeholder="Mon - Sun: 10:00 AM - 8:30 PM"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground">Saturday</label>
                      <Input
                        value={formData.hours.weekends}
                        onChange={(e) => setFormData({...formData, hours: {...formData.hours, weekends: e.target.value}})}
                        placeholder="10:00 AM - 9:00 PM"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground">Sunday</label>
                      <Input
                        value={formData.hours.sunday}
                        onChange={(e) => setFormData({...formData, hours: {...formData.hours, sunday: e.target.value}})}
                        placeholder="11:00 AM - 7:00 PM"
                      />
                    </div>
                  </div>
                </div>

                {/* Features Section */}
                <div className="space-y-4">
                  <label className="text-sm font-medium">Available Services</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      'Gold Testing',
                      'Custom Jewelry',
                      'Repair Services',
                      'Certified Jewelry',
                      'Appraisal Services',
                      'Exchange Services',
                      'Consultation',
                      'Home Delivery'
                    ].map((service) => (
                      <label key={service} className="flex items-center space-x-2 text-sm">
                        <input
                          type="checkbox"
                          checked={formData.features.includes(service)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData({...formData, features: [...formData.features, service]});
                            } else {
                              setFormData({...formData, features: formData.features.filter(f => f !== service)});
                            }
                          }}
                          className="rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <span>{service}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Latitude</label>
                    <Input
                      type="number"
                      step="any"
                      value={formData.latitude}
                      onChange={(e) => setFormData({...formData, latitude: parseFloat(e.target.value) || 0})}
                      placeholder="12.9716"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Longitude</label>
                    <Input
                      type="number"
                      step="any"
                      value={formData.longitude}
                      onChange={(e) => setFormData({...formData, longitude: parseFloat(e.target.value) || 0})}
                      placeholder="77.5946"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                  />
                  <label htmlFor="is_active" className="text-sm font-medium">Active</label>
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading || uploadingImage}>
                    {uploadingImage ? 'Uploading...' : editingLocation ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* View Location Dialog */}
        <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Store Location Details</DialogTitle>
            </DialogHeader>
            {viewingLocation && (
              <div className="space-y-4">
                {viewingLocation.image_url && (
                  <div className="rounded-lg overflow-hidden">
                    <img 
                      src={viewingLocation.image_url} 
                      alt={viewingLocation.name}
                      className="w-full h-48 object-cover"
                    />
                  </div>
                )}
                <div>
                  <h3 className="font-medium flex items-center">
                    <MapPin className="h-4 w-4 mr-2" />
                    {viewingLocation.name}
                  </h3>
                  <p className="text-muted-foreground ml-6">{viewingLocation.address}</p>
                  <p className="text-muted-foreground ml-6">
                    {viewingLocation.city}, {viewingLocation.state} - {viewingLocation.pincode}
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-medium flex items-center">
                      <Phone className="h-4 w-4 mr-2" />
                      Phone
                    </h3>
                    <p className="text-muted-foreground ml-6">{viewingLocation.phone}</p>
                  </div>
                  {viewingLocation.email && (
                    <div>
                      <h3 className="font-medium">Email</h3>
                      <p className="text-muted-foreground">{viewingLocation.email}</p>
                    </div>
                  )}
                </div>

                {viewingLocation.hours && (
                  <div>
                    <h3 className="font-medium flex items-center">
                      <Clock className="h-4 w-4 mr-2" />
                      Business Hours
                    </h3>
                    <div className="ml-6 space-y-1">
                      <p className="text-muted-foreground">
                        <span className="font-medium">Monday - Friday:</span> {viewingLocation.hours?.weekdays || 'Not specified'}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-medium">Saturday:</span> {viewingLocation.hours?.weekends || 'Not specified'}
                      </p>
                      <p className="text-muted-foreground">
                        <span className="font-medium">Sunday:</span> {viewingLocation.hours?.sunday || 'Not specified'}
                      </p>
                    </div>
                  </div>
                )}

                {viewingLocation.features && viewingLocation.features.length > 0 && (
                  <div>
                    <h3 className="font-medium">Available Services</h3>
                    <div className="ml-6 flex flex-wrap gap-2 mt-2">
                      {viewingLocation.features.map((feature, index) => (
                        <Badge key={index} variant="secondary">{feature}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Store Locations List */}
        {loading ? (
          <div className="text-center py-8">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading store locations...</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {storeLocations.map((location) => (
              <Card key={location.id}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    {/* Store Image Thumbnail */}
                    <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                      {location.image_url ? (
                        <img 
                          src={location.image_url} 
                          alt={location.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon className="h-8 w-8 text-muted-foreground" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-lg">{location.name}</h3>
                          <p className="text-sm text-muted-foreground truncate">
                            {location.address}, {location.city}
                          </p>
                          <p className="text-sm text-muted-foreground">{location.phone}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={location.is_active ? "default" : "secondary"}>
                            {location.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                      </div>
                      
                      {location.features && location.features.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {location.features.slice(0, 4).map((feature, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {feature}
                            </Badge>
                          ))}
                          {location.features.length > 4 && (
                            <Badge variant="outline" className="text-xs">
                              +{location.features.length - 4} more
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleView(location)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleEdit(location)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => handleDelete(location.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {storeLocations.length === 0 && (
              <div className="text-center py-12 bg-muted/30 rounded-lg">
                <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Store Locations</h3>
                <p className="text-muted-foreground mb-4">Get started by adding your first store location.</p>
                <Button onClick={() => setDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Store Location
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default StoreLocationManagement;
