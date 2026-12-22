-- Fix price_settings constraints to allow multiple gold types
-- Drop the existing unique constraint on metal_type only
ALTER TABLE price_settings DROP CONSTRAINT IF EXISTS price_settings_metal_type_key;

-- Create a composite unique constraint that allows different gold types
ALTER TABLE price_settings ADD CONSTRAINT price_settings_metal_gold_type_unique 
UNIQUE (metal_type, gold_type);

-- Drop any existing check constraints that might be limiting metal types
ALTER TABLE price_settings DROP CONSTRAINT IF EXISTS price_settings_metal_type_check;

-- Add a proper check constraint for metal types
ALTER TABLE price_settings ADD CONSTRAINT price_settings_metal_type_check 
CHECK (metal_type IN ('gold', 'silver', 'platinum', 'copper'));

-- Insert default gold prices if they don't exist
INSERT INTO price_settings (metal_type, gold_type, price_per_gram, currency, description, auto_update_enabled)
VALUES 
  ('gold', '22k', 6274, 'INR', '22K Gold Price per gram', false),
  ('gold', '18k', 5138, 'INR', '18K Gold Price per gram', false)
ON CONFLICT (metal_type, gold_type) DO NOTHING;