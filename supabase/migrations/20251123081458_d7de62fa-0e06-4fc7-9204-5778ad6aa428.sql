-- Create storage bucket for admin assets
INSERT INTO storage.buckets (id, name, public)
VALUES ('admin-assets', 'admin-assets', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated admins to upload to admin-assets bucket
CREATE POLICY "Admin users can upload admin assets"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'admin-assets' 
  AND auth.uid() IN (
    SELECT user_id FROM profiles WHERE role IN ('super_admin', 'admin')
  )
);

-- Allow public read access to admin assets
CREATE POLICY "Public can view admin assets"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'admin-assets');

-- Allow admins to update admin assets
CREATE POLICY "Admin users can update admin assets"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'admin-assets'
  AND auth.uid() IN (
    SELECT user_id FROM profiles WHERE role IN ('super_admin', 'admin')
  )
);

-- Allow admins to delete admin assets
CREATE POLICY "Admin users can delete admin assets"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'admin-assets'
  AND auth.uid() IN (
    SELECT user_id FROM profiles WHERE role IN ('super_admin', 'admin')
  )
);