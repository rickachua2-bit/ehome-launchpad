-- Create storage bucket for user documents
INSERT INTO storage.buckets (id, name, public) VALUES 
('user-documents', 'user-documents', false);

-- Create user_documents table to track uploaded files
CREATE TABLE public.user_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  document_type TEXT NOT NULL, -- 'cac_certificate', 'id_card', 'vehicle_papers', 'business_permit', 'logo'
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  file_type TEXT NOT NULL,
  upload_status TEXT NOT NULL DEFAULT 'uploaded', -- 'uploaded', 'verified', 'rejected'
  verification_notes TEXT,
  verified_by UUID REFERENCES auth.users(id),
  verified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user_verification_status table to track overall verification status
CREATE TABLE public.user_verification_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'documents_submitted', 'under_review', 'approved', 'rejected', 'resubmission_required'
  documents_submitted_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  admin_notes TEXT,
  notification_sent BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add document verification fields to users table
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT false;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS verification_status TEXT DEFAULT 'pending';
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS requires_documents BOOLEAN DEFAULT false;

-- Enable RLS on new tables
ALTER TABLE public.user_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_verification_status ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user_documents
CREATE POLICY "Users can view their own documents"
ON public.user_documents
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can upload their own documents"
ON public.user_documents
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Super admins can view all documents"
ON public.user_documents
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin'::app_role 
    AND ur.is_active = true
  )
);

-- Create RLS policies for user_verification_status
CREATE POLICY "Users can view their own verification status"
ON public.user_verification_status
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "System can create verification status"
ON public.user_verification_status
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Super admins can manage verification status"
ON public.user_verification_status
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin'::app_role 
    AND ur.is_active = true
  )
);

-- Create RLS policies for storage.objects
CREATE POLICY "Users can upload their own documents"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'user-documents' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their own documents"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'user-documents' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Super admins can view all user documents"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'user-documents' 
  AND EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin'::app_role 
    AND ur.is_active = true
  )
);

-- Create trigger to update verification requirements based on role
CREATE OR REPLACE FUNCTION public.update_verification_requirements()
RETURNS TRIGGER AS $$
BEGIN
  -- Set requires_documents based on role
  IF NEW.role IN ('agent', 'developer', 'vendor', 'logistics_provider') THEN
    NEW.requires_documents := true;
    NEW.verification_status := 'documents_required';
  ELSE
    NEW.requires_documents := false;
    NEW.verification_status := 'approved'; -- End users and admins don't need document verification
    NEW.is_verified := true;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_verification_requirements
  BEFORE INSERT OR UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.update_verification_requirements();

-- Create function to initialize verification status
CREATE OR REPLACE FUNCTION public.initialize_verification_status()
RETURNS TRIGGER AS $$
BEGIN
  -- Create verification status record for users who need document verification
  IF NEW.requires_documents = true THEN
    INSERT INTO public.user_verification_status (user_id, verification_status)
    VALUES (NEW.id, 'pending')
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER create_verification_status_record
  AFTER INSERT ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.initialize_verification_status();

-- Create indexes for performance
CREATE INDEX idx_user_documents_user_id ON public.user_documents(user_id);
CREATE INDEX idx_user_documents_type ON public.user_documents(document_type);
CREATE INDEX idx_verification_status_user_id ON public.user_verification_status(user_id);
CREATE INDEX idx_verification_status_status ON public.user_verification_status(verification_status);

-- Create function to get required documents by role
CREATE OR REPLACE FUNCTION public.get_required_documents_by_role(user_role TEXT)
RETURNS TEXT[] AS $$
BEGIN
  CASE user_role
    WHEN 'agent', 'developer' THEN
      RETURN ARRAY['cac_certificate', 'id_card'];
    WHEN 'vendor' THEN
      RETURN ARRAY['cac_certificate', 'business_permit'];
    WHEN 'logistics_provider' THEN
      RETURN ARRAY['cac_certificate', 'vehicle_papers'];
    ELSE
      RETURN ARRAY[]::TEXT[];
  END CASE;
END;
$$ LANGUAGE plpgsql;