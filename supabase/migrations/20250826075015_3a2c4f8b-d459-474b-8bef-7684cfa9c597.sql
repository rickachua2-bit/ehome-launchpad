-- Create vendor-uploads storage bucket for vendor assets
INSERT INTO storage.buckets (id, name, public) 
VALUES ('vendor-uploads', 'vendor-uploads', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies for vendor uploads
CREATE POLICY "Vendors can upload their own files" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'vendor-uploads' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Public can view vendor uploads" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'vendor-uploads');

CREATE POLICY "Vendors can update their own files" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'vendor-uploads' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Vendors can delete their own files" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'vendor-uploads' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Ensure vendors table has proper defaults and nullable fields
ALTER TABLE vendors 
ALTER COLUMN business_category SET DEFAULT 'general',
ALTER COLUMN address SET DEFAULT '',
ALTER COLUMN phone SET DEFAULT '',
ALTER COLUMN shipping_policy SET DEFAULT 'Standard shipping available. Contact vendor for details.',
ALTER COLUMN return_policy SET DEFAULT '30-day return policy. Contact vendor for details.';

-- Make sure user can create their own vendor profile
CREATE POLICY "Users can create their own vendor profile" 
ON vendors 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Allow users to update their own vendor profile  
CREATE POLICY "Users can update their own vendor profile" 
ON vendors 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Allow users to view their own vendor profile
CREATE POLICY "Users can view their own vendor profile" 
ON vendors 
FOR SELECT 
USING (auth.uid() = user_id);

-- Allow public to view active vendor profiles for storefronts
CREATE POLICY "Public can view active vendor profiles" 
ON vendors 
FOR SELECT 
USING (is_active = true);