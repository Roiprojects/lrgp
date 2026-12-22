import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Save, RefreshCw, Phone, Mail, MapPin, Globe, Facebook, Instagram, Youtube } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";

interface SiteSetting {
  id: string;
  setting_key: string;
  setting_value: string;
  setting_type: string;
  description: string | null;
}

const ContentManagement = () => {
  const [settings, setSettings] = useState<SiteSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  // Header settings
  const [headerData, setHeaderData] = useState({
    site_name: 'Lakshmi R Gold Palace ',
    site_tagline: 'Premium Gold & Silver Jewelry',
    header_phone: '+91 80 2555 1234',
    header_email: 'info@lrgp.com'
  });

  // Footer settings
  const [footerData, setFooterData] = useState({
    footer_address: '123, Commercial Street, Bangalore - 560001',
    footer_phone: '+91 80 2555 1234',
    footer_email: 'info@lrgp.com',
    footer_description: 'Your trusted destination for exquisite gold and silver jewelry since generations.',
    facebook_url: '',
    instagram_url: '',
    youtube_url: '',
    whatsapp_number: ''
  });

  // Contact page settings
  const [contactData, setContactData] = useState({
    contact_address_1: '123, Commercial Street',
    contact_address_2: 'Bangalore - 560001, Karnataka',
    contact_phone_1: '+91 80 2555 1234',
    contact_phone_2: '+91 80 2555 5678',
    contact_whatsapp: '+91 98765 43210',
    contact_email_1: 'info@lrgp.com',
    contact_email_2: 'sales@lrgp.com',
    contact_hours_weekdays: 'Mon - Sun: 10:00 AM - 8:30 PM',
    contact_hours_saturday: '10:00 AM - 9:00 PM',
    contact_hours_sunday: '11:00 AM - 7:00 PM'
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*');

      if (error) throw error;
      setSettings(data || []);

      // Populate form data from settings
      data?.forEach((setting) => {
        // Header settings
        if (setting.setting_key in headerData) {
          setHeaderData(prev => ({ ...prev, [setting.setting_key]: setting.setting_value }));
        }
        // Footer settings
        if (setting.setting_key in footerData) {
          setFooterData(prev => ({ ...prev, [setting.setting_key]: setting.setting_value }));
        }
        // Contact settings
        if (setting.setting_key in contactData) {
          setContactData(prev => ({ ...prev, [setting.setting_key]: setting.setting_value }));
        }
      });
    } catch (error) {
      console.error('Error fetching settings:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch settings",
      });
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async (dataToSave: Record<string, string>, type: string) => {
    setSaving(true);
    try {
      for (const [key, value] of Object.entries(dataToSave)) {
        const existingSetting = settings.find(s => s.setting_key === key);
        
        if (existingSetting) {
          await supabase
            .from('site_settings')
            .update({ setting_value: value, updated_at: new Date().toISOString() })
            .eq('id', existingSetting.id);
        } else {
          await supabase
            .from('site_settings')
            .insert([{
              setting_key: key,
              setting_value: value,
              setting_type: 'text',
              description: `${type} setting`
            }]);
        }
      }

      toast({
        title: "Success",
        description: `${type} settings saved successfully`,
      });

      fetchSettings();
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save settings",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-display font-bold">Content Management</h1>
            <p className="text-muted-foreground">Manage Header, Footer, and Contact page content</p>
          </div>
          <Button variant="outline" onClick={fetchSettings} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        <Tabs defaultValue="header" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="header">Header</TabsTrigger>
            <TabsTrigger value="footer">Footer</TabsTrigger>
            <TabsTrigger value="contact">Contact Page</TabsTrigger>
          </TabsList>

          {/* Header Settings */}
          <TabsContent value="header">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Header Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Site Name</label>
                    <Input
                      value={headerData.site_name}
                      onChange={(e) => setHeaderData({...headerData, site_name: e.target.value})}
                      placeholder="Your site name"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Tagline</label>
                    <Input
                      value={headerData.site_tagline}
                      onChange={(e) => setHeaderData({...headerData, site_tagline: e.target.value})}
                      placeholder="Your site tagline"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Header Phone</label>
                    <Input
                      value={headerData.header_phone}
                      onChange={(e) => setHeaderData({...headerData, header_phone: e.target.value})}
                      placeholder="+91 80 2555 1234"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Header Email</label>
                    <Input
                      value={headerData.header_email}
                      onChange={(e) => setHeaderData({...headerData, header_email: e.target.value})}
                      placeholder="info@example.com"
                    />
                  </div>
                </div>
                <Button onClick={() => saveSettings(headerData, 'Header')} disabled={saving}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Header Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Footer Settings */}
          <TabsContent value="footer">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Footer Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Footer Description</label>
                  <Textarea
                    value={footerData.footer_description}
                    onChange={(e) => setFooterData({...footerData, footer_description: e.target.value})}
                    placeholder="Brief description about your business"
                    rows={3}
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Address</label>
                    <Textarea
                      value={footerData.footer_address}
                      onChange={(e) => setFooterData({...footerData, footer_address: e.target.value})}
                      placeholder="Your store address"
                      rows={2}
                    />
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Phone</label>
                      <Input
                        value={footerData.footer_phone}
                        onChange={(e) => setFooterData({...footerData, footer_phone: e.target.value})}
                        placeholder="+91 80 2555 1234"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Email</label>
                      <Input
                        value={footerData.footer_email}
                        onChange={(e) => setFooterData({...footerData, footer_email: e.target.value})}
                        placeholder="info@example.com"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-4">Social Media Links</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium flex items-center gap-2">
                        <Facebook className="h-4 w-4" /> Facebook URL
                      </label>
                      <Input
                        value={footerData.facebook_url}
                        onChange={(e) => setFooterData({...footerData, facebook_url: e.target.value})}
                        placeholder="https://facebook.com/yourpage"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium flex items-center gap-2">
                        <Instagram className="h-4 w-4" /> Instagram URL
                      </label>
                      <Input
                        value={footerData.instagram_url}
                        onChange={(e) => setFooterData({...footerData, instagram_url: e.target.value})}
                        placeholder="https://instagram.com/yourpage"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium flex items-center gap-2">
                        <Youtube className="h-4 w-4" /> YouTube URL
                      </label>
                      <Input
                        value={footerData.youtube_url}
                        onChange={(e) => setFooterData({...footerData, youtube_url: e.target.value})}
                        placeholder="https://youtube.com/yourchannel"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium flex items-center gap-2">
                        <Phone className="h-4 w-4" /> WhatsApp Number
                      </label>
                      <Input
                        value={footerData.whatsapp_number}
                        onChange={(e) => setFooterData({...footerData, whatsapp_number: e.target.value})}
                        placeholder="+919876543210"
                      />
                    </div>
                  </div>
                </div>

                <Button onClick={() => saveSettings(footerData, 'Footer')} disabled={saving}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Footer Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Contact Page Settings */}
          <TabsContent value="contact">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Contact Page Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-b pb-4">
                  <h3 className="font-semibold mb-4">Address Information</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Address Line 1</label>
                      <Input
                        value={contactData.contact_address_1}
                        onChange={(e) => setContactData({...contactData, contact_address_1: e.target.value})}
                        placeholder="123, Commercial Street"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Address Line 2</label>
                      <Input
                        value={contactData.contact_address_2}
                        onChange={(e) => setContactData({...contactData, contact_address_2: e.target.value})}
                        placeholder="Bangalore - 560001, Karnataka"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-b pb-4">
                  <h3 className="font-semibold mb-4">Phone Numbers</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm font-medium">Phone 1</label>
                      <Input
                        value={contactData.contact_phone_1}
                        onChange={(e) => setContactData({...contactData, contact_phone_1: e.target.value})}
                        placeholder="+91 80 2555 1234"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Phone 2</label>
                      <Input
                        value={contactData.contact_phone_2}
                        onChange={(e) => setContactData({...contactData, contact_phone_2: e.target.value})}
                        placeholder="+91 80 2555 5678"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">WhatsApp</label>
                      <Input
                        value={contactData.contact_whatsapp}
                        onChange={(e) => setContactData({...contactData, contact_whatsapp: e.target.value})}
                        placeholder="+91 98765 43210"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-b pb-4">
                  <h3 className="font-semibold mb-4">Email Addresses</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Email 1</label>
                      <Input
                        value={contactData.contact_email_1}
                        onChange={(e) => setContactData({...contactData, contact_email_1: e.target.value})}
                        placeholder="info@example.com"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Email 2</label>
                      <Input
                        value={contactData.contact_email_2}
                        onChange={(e) => setContactData({...contactData, contact_email_2: e.target.value})}
                        placeholder="sales@example.com"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-4">Business Hours</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm font-medium">Mon-Fri Hours</label>
                      <Input
                        value={contactData.contact_hours_weekdays}
                        onChange={(e) => setContactData({...contactData, contact_hours_weekdays: e.target.value})}
                        placeholder="Mon - Sun: 10:00 AM - 8:30 PM"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Saturday Hours</label>
                      <Input
                        value={contactData.contact_hours_saturday}
                        onChange={(e) => setContactData({...contactData, contact_hours_saturday: e.target.value})}
                        placeholder="10:00 AM - 9:00 PM"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Sunday Hours</label>
                      <Input
                        value={contactData.contact_hours_sunday}
                        onChange={(e) => setContactData({...contactData, contact_hours_sunday: e.target.value})}
                        placeholder="11:00 AM - 7:00 PM"
                      />
                    </div>
                  </div>
                </div>

                <Button onClick={() => saveSettings(contactData, 'Contact')} disabled={saving}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Contact Page Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default ContentManagement;
