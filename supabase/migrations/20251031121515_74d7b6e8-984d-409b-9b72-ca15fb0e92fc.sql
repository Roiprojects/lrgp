-- Update enquiries table to handle custom jewelry enquiries
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS enquiry_type TEXT DEFAULT 'product';
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS scheme_id UUID REFERENCES jewelry_schemes(id);

-- Add comment to clarify the enquiry_type field
COMMENT ON COLUMN enquiries.enquiry_type IS 'Type of enquiry: product, scheme, general, custom_jewelry';
