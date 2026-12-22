import { useState, useEffect } from "react";
import { supabase, onDatabaseUpdated } from "@/integrations/supabase/client";

interface SiteSettings {
  facebook_url?: string;
  instagram_url?: string;
  twitter_url?: string;
  whatsapp_number?: string;
  contact_phone?: string;
  contact_email?: string;
  [key: string]: string | undefined;
}

export const useSiteSettings = () => {
  const [settings, setSettings] = useState<SiteSettings>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
    return onDatabaseUpdated(['site_settings'], fetchSettings);
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('setting_key, setting_value');

      if (error) throw error;

      if (data) {
        const settingsMap = data.reduce((acc, setting) => {
          acc[setting.setting_key] = setting.setting_value;
          return acc;
        }, {} as SiteSettings);
        setSettings(settingsMap);
      }
    } catch (error) {
      console.error('Error fetching site settings:', error);
      // Fallback to default values
      setSettings({
        facebook_url: 'https://facebook.com/lakshmigoldpalace',
        instagram_url: 'https://www.instagram.com/lakshmirgoldpalace',
        twitter_url: 'https://twitter.com/lakshmigoldpalace',
        whatsapp_number: '918105393504',
        contact_phone: '08364254131 / 08023560129 /\n08041552030',
        contact_email: 'lakshmirgp25@gmail.com',
      });
    } finally {
      setLoading(false);
    }
  };

  return { settings, loading, refetch: fetchSettings };
};