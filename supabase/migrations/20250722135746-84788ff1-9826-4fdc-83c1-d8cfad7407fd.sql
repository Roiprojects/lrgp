-- Create site_settings table for configurable site-wide settings
CREATE TABLE public.site_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  setting_key TEXT NOT NULL UNIQUE,
  setting_value TEXT NOT NULL,
  setting_type TEXT NOT NULL DEFAULT 'text',
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Site settings are viewable by everyone" 
ON public.site_settings 
FOR SELECT 
USING (true);

CREATE POLICY "Admin can manage site settings" 
ON public.site_settings 
FOR ALL 
USING (true);

-- Insert default settings
INSERT INTO public.site_settings (setting_key, setting_value, setting_type, description) VALUES
  ('facebook_url', 'https://facebook.com/lakshmigoldpalace', 'url', 'Facebook page URL'),
  ('instagram_url', 'https://instagram.com/lakshmigoldpalace', 'url', 'Instagram profile URL'),
  ('twitter_url', 'https://twitter.com/lakshmigoldpalace', 'url', 'Twitter profile URL'),
  ('whatsapp_number', '919035469345', 'phone', 'WhatsApp contact number (with country code)'),
  ('contact_phone', '+91 90354 69345', 'phone', 'Main contact phone number'),
  ('contact_email', 'info@lakshmirg.com', 'email', 'Main contact email'),
  ('backup_frequency', 'daily', 'select', 'Automated backup frequency'),
  ('backup_retention_days', '30', 'number', 'Number of days to retain backups');

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_site_settings_updated_at
BEFORE UPDATE ON public.site_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();