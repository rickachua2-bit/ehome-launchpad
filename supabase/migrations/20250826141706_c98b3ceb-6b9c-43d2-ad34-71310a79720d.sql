-- Create storage bucket for logistics provider documents
INSERT INTO storage.buckets (id, name, public) VALUES ('logistics-documents', 'logistics-documents', false);

-- Create storage policies for logistics documents
CREATE POLICY "Providers can upload their own documents" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'logistics-documents' AND 
  EXISTS (
    SELECT 1 FROM logistics_providers lp 
    WHERE lp.user_id = auth.uid() AND 
    (storage.foldername(name))[1] = lp.id::text
  )
);

CREATE POLICY "Providers can view their own documents" 
ON storage.objects 
FOR SELECT 
USING (
  bucket_id = 'logistics-documents' AND 
  EXISTS (
    SELECT 1 FROM logistics_providers lp 
    WHERE lp.user_id = auth.uid() AND 
    (storage.foldername(name))[1] = lp.id::text
  )
);

CREATE POLICY "Super admins can view all logistics documents" 
ON storage.objects 
FOR SELECT 
USING (
  bucket_id = 'logistics-documents' AND 
  EXISTS (
    SELECT 1 FROM user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.role = 'super_admin' AND ur.is_active = true
  )
);

CREATE POLICY "Super admins can manage all logistics documents" 
ON storage.objects 
FOR ALL 
USING (
  bucket_id = 'logistics-documents' AND 
  EXISTS (
    SELECT 1 FROM user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.role = 'super_admin' AND ur.is_active = true
  )
);