-- Create storage bucket for vendor uploads
INSERT INTO storage.buckets (id, name, public) 
VALUES ('vendor-uploads', 'vendor-uploads', true)
ON CONFLICT (id) DO NOTHING;

-- Create RLS policies for vendor uploads
CREATE POLICY "Vendors can upload their own files" ON storage.objects
FOR INSERT 
WITH CHECK (
  bucket_id = 'vendor-uploads' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Vendors can view their own files" ON storage.objects
FOR SELECT 
USING (
  bucket_id = 'vendor-uploads' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Vendors can update their own files" ON storage.objects
FOR UPDATE 
USING (
  bucket_id = 'vendor-uploads' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Vendors can delete their own files" ON storage.objects
FOR DELETE 
USING (
  bucket_id = 'vendor-uploads' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow public access to vendor uploads (for logos and banners)
CREATE POLICY "Public can view vendor uploads" ON storage.objects
FOR SELECT 
USING (bucket_id = 'vendor-uploads');