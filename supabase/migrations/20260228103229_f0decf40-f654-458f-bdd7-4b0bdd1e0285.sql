-- Create product-images storage bucket (public)
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('product-images', 'product-images', true, 10485760)
ON CONFLICT (id) DO NOTHING;

-- Allow public read access
CREATE POLICY "Public read access for product images"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

-- Allow anyone to upload (admin use)
CREATE POLICY "Allow uploads to product images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'product-images');

-- Allow updates
CREATE POLICY "Allow updates to product images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'product-images');

-- Allow deletes
CREATE POLICY "Allow deletes from product images"
ON storage.objects FOR DELETE
USING (bucket_id = 'product-images');