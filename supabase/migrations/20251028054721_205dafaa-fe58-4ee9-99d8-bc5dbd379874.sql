-- Create jewelry_schemes table
CREATE TABLE jewelry_schemes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT,
  description TEXT,
  features TEXT[] DEFAULT '{}',
  benefits TEXT,
  duration TEXT,
  min_amount TEXT,
  scheme_type TEXT,
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE jewelry_schemes ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Schemes are viewable by everyone"
  ON jewelry_schemes FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin can manage schemes"
  ON jewelry_schemes FOR ALL
  USING (true);

-- Trigger for updated_at
CREATE TRIGGER update_jewelry_schemes_updated_at
  BEFORE UPDATE ON jewelry_schemes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create storage bucket for scheme images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('scheme-images', 'scheme-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for scheme images
CREATE POLICY "Scheme images are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'scheme-images');

CREATE POLICY "Admin can upload scheme images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'scheme-images');

CREATE POLICY "Admin can update scheme images"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'scheme-images');

CREATE POLICY "Admin can delete scheme images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'scheme-images');

-- Insert initial schemes data
INSERT INTO jewelry_schemes (title, subtitle, description, features, benefits, duration, min_amount, scheme_type, sort_order) VALUES
('Gold Savings Scheme', 'Save monthly & get bonus', 'A perfect way to save for your dream gold jewelry. Pay monthly installments and receive a bonus on maturity.', ARRAY['Monthly installments', 'Flexible payment options', 'Bonus on maturity', 'No documentation required'], 'Get up to 1 month installment as bonus', '11 months', '₹2,000/month', 'savings', 1),
('Wedding Special Package', 'Complete bridal jewelry sets', 'Exclusive wedding packages with traditional and modern bridal jewelry collections at special rates.', ARRAY['Bridal sets', 'Customization available', 'Free design consultation', 'Exchange old gold'], 'Up to 20% discount on making charges', 'As per requirement', '₹50,000', 'wedding', 2),
('Custom Design Service', 'Bring your vision to life', 'Our expert craftsmen can create bespoke jewelry pieces tailored to your unique preferences and style.', ARRAY['Expert consultation', 'CAD design preview', '3D modeling', 'Handcrafted by artisans'], 'Free design consultation worth ₹5,000', '2-4 weeks', '₹25,000', 'custom', 3),
('Gold Exchange Program', 'Upgrade your old jewelry', 'Exchange your old gold jewelry for new designs. Get the best value for your old gold with transparent pricing.', ARRAY['Best exchange rates', 'Instant valuation', 'Wide collection to choose from', 'Same day service'], 'Zero deduction on exchange value', 'Same day', 'No minimum', 'exchange', 4),
('Silver Speciality Collection', 'Premium silver jewelry', 'Discover our exquisite collection of 925 sterling silver jewelry with traditional and contemporary designs.', ARRAY['925 sterling silver', 'Traditional & modern designs', 'Certified purity', 'Lifetime exchange'], '15% off on silver collections', 'Ongoing offer', '₹5,000', 'silver', 5),
('Corporate Gifts', 'Bulk orders for occasions', 'Special corporate gifting solutions for festivals, achievements, and special occasions with customization options.', ARRAY['Bulk discounts', 'Custom packaging', 'Engraving options', 'Dedicated support'], 'Up to 25% discount on bulk orders', 'As per requirement', '₹1,00,000', 'corporate', 6);