UPDATE public.site_settings SET setting_value = 'lakshmirgp25@gmail.com' WHERE setting_key = 'contact_email';

INSERT INTO public.site_settings (setting_key, setting_value)
SELECT 'contact_email', 'lakshmirgp25@gmail.com'
WHERE NOT EXISTS (
  SELECT 1 FROM public.site_settings WHERE setting_key = 'contact_email'
);