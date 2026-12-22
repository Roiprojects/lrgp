import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Settings, Save, RefreshCw, Facebook, Instagram, Twitter, Phone, Mail, MessageCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/admin/AdminLayout";

interface SiteSetting {
  id: string;
  setting_key: string;
  setting_value: string;
  setting_type: string;
  description: string;
}

const SiteSettings = () => {
  const [settings, setSettings] = useState<SiteSetting[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const settingIcons = {
    facebook_url: Facebook,
    instagram_url: Instagram,
    twitter_url: Twitter,
    whatsapp_number: MessageCircle,
    contact_phone: Phone,
    contact_email: Mail,
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .order('setting_key');

      if (error) throw error;
      setSettings(data || []);
    } catch (error) {
      console.error('Error fetching settings:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load site settings",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = (settingKey: string, value: string) => {
    setSettings(prevSettings =>
      prevSettings.map(setting =>
        setting.setting_key === settingKey
          ? { ...setting, setting_value: value }
          : setting
      )
    );
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      // Update all settings
      for (const setting of settings) {
        const { error } = await supabase
          .from('site_settings')
          .update({ setting_value: setting.setting_value })
          .eq('setting_key', setting.setting_key);

        if (error) throw error;
      }

      toast({
        title: "Success",
        description: "Site settings updated successfully",
      });
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save site settings",
      });
    } finally {
      setSaving(false);
    }
  };

  const renderSettingInput = (setting: SiteSetting) => {
    const Icon = settingIcons[setting.setting_key as keyof typeof settingIcons];
    
    switch (setting.setting_type) {
      case 'select':
        if (setting.setting_key === 'backup_frequency') {
          return (
            <Select
              value={setting.setting_value}
              onValueChange={(value) => updateSetting(setting.setting_key, value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hourly">Hourly</SelectItem>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          );
        }
        break;
      case 'number':
        return (
          <Input
            type="number"
            value={setting.setting_value}
            onChange={(e) => updateSetting(setting.setting_key, e.target.value)}
            min="1"
            max={setting.setting_key === 'backup_retention_days' ? "365" : undefined}
          />
        );
      case 'email':
        return (
          <Input
            type="email"
            value={setting.setting_value}
            onChange={(e) => updateSetting(setting.setting_key, e.target.value)}
          />
        );
      case 'phone':
        return (
          <Input
            type="tel"
            value={setting.setting_value}
            onChange={(e) => updateSetting(setting.setting_key, e.target.value)}
            placeholder={setting.setting_key === 'whatsapp_number' ? '918105393504' : '+91 8105393504'}
          />
        );
      default:
        return (
          <Input
            type={setting.setting_type === 'url' ? 'url' : 'text'}
            value={setting.setting_value}
            onChange={(e) => updateSetting(setting.setting_key, e.target.value)}
          />
        );
    }
  };

  const groupedSettings = {
    social: settings.filter(s => s.setting_key.includes('_url')),
    contact: settings.filter(s => s.setting_key.includes('phone') || s.setting_key.includes('email') || s.setting_key.includes('whatsapp')),
    backup: settings.filter(s => s.setting_key.includes('backup'))
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold">Site Settings</h1>
            <p className="text-muted-foreground">Manage social media links, contact information, and system settings</p>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={fetchSettings} disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button onClick={saveSettings} disabled={saving}>
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Social Media Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-5 w-5" />
                <span>Social Media Links</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {groupedSettings.social.map((setting) => {
                const Icon = settingIcons[setting.setting_key as keyof typeof settingIcons];
                return (
                  <div key={setting.id} className="space-y-2">
                    <Label className="flex items-center space-x-2">
                      {Icon && <Icon className="h-4 w-4" />}
                      <span>{setting.description}</span>
                    </Label>
                    {renderSettingInput(setting)}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Phone className="h-5 w-5" />
                <span>Contact Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {groupedSettings.contact.map((setting) => {
                const Icon = settingIcons[setting.setting_key as keyof typeof settingIcons];
                return (
                  <div key={setting.id} className="space-y-2">
                    <Label className="flex items-center space-x-2">
                      {Icon && <Icon className="h-4 w-4" />}
                      <span>{setting.description}</span>
                    </Label>
                    {renderSettingInput(setting)}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Backup Settings */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <RefreshCw className="h-5 w-5" />
                <span>Backup Settings</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {groupedSettings.backup.map((setting) => (
                  <div key={setting.id} className="space-y-2">
                    <Label>{setting.description}</Label>
                    {renderSettingInput(setting)}
                  </div>
                ))}
              </div>
              <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  <strong>Note:</strong> Backup settings control automated database backups. 
                  Regular backups help protect your data and can be restored from the Database Management page.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="bg-muted p-6 rounded-lg">
          <h3 className="font-semibold mb-2">Usage Instructions:</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Social media links will appear in the header and footer of your website</li>
            <li>• Contact information is displayed in the header, footer, and contact forms</li>
            <li>• WhatsApp number is used for the floating WhatsApp button (include country code without +)</li>
            <li>• Backup settings control automatic database backups (feature requires server setup)</li>
            <li>• Changes take effect immediately after saving</li>
          </ul>
        </div>
      </div>
    </AdminLayout>
  );
};

export default SiteSettings;