-- Add API verification tracking fields
ALTER TABLE public.user_verification_status ADD COLUMN IF NOT EXISTS cac_verification_status TEXT DEFAULT 'pending'; -- 'pending', 'verified', 'failed'
ALTER TABLE public.user_verification_status ADD COLUMN IF NOT EXISTS cac_verification_result JSONB DEFAULT '{}';
ALTER TABLE public.user_verification_status ADD COLUMN IF NOT EXISTS id_verification_status TEXT DEFAULT 'pending'; -- 'pending', 'verified', 'failed'  
ALTER TABLE public.user_verification_status ADD COLUMN IF NOT EXISTS id_verification_result JSONB DEFAULT '{}';
ALTER TABLE public.user_verification_status ADD COLUMN IF NOT EXISTS api_verification_attempts INTEGER DEFAULT 0;
ALTER TABLE public.user_verification_status ADD COLUMN IF NOT EXISTS last_api_verification_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.user_verification_status ADD COLUMN IF NOT EXISTS auto_verification_enabled BOOLEAN DEFAULT true;

-- Add verification log table for audit trail
CREATE TABLE public.verification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  verification_type TEXT NOT NULL, -- 'cac', 'nin', 'bvn', 'drivers_license', 'smile_id'
  api_provider TEXT NOT NULL, -- 'cac_api', 'verifyme', 'smileid'
  document_type TEXT, -- related document type
  request_payload JSONB DEFAULT '{}',
  response_payload JSONB DEFAULT '{}',
  verification_status TEXT NOT NULL, -- 'success', 'failed', 'error'
  error_message TEXT,
  verification_score NUMERIC,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on verification_logs
ALTER TABLE public.verification_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for verification_logs
CREATE POLICY "Users can view their own verification logs"
ON public.verification_logs
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "System can create verification logs"
ON public.verification_logs
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Super admins can view all verification logs"
ON public.verification_logs
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin'::app_role 
    AND ur.is_active = true
  )
);

-- Add index for performance
CREATE INDEX idx_verification_logs_user_id ON public.verification_logs(user_id);
CREATE INDEX idx_verification_logs_type ON public.verification_logs(verification_type);
CREATE INDEX idx_verification_logs_status ON public.verification_logs(verification_status);

-- Update user_documents to include extracted data from documents
ALTER TABLE public.user_documents ADD COLUMN IF NOT EXISTS extracted_data JSONB DEFAULT '{}'; -- OCR/parsed data from documents
ALTER TABLE public.user_documents ADD COLUMN IF NOT EXISTS api_verification_status TEXT DEFAULT 'pending';

-- Create function to check if user has required documents uploaded
CREATE OR REPLACE FUNCTION public.user_has_required_documents(user_id_param UUID, user_role TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  required_docs TEXT[];
  uploaded_docs TEXT[];
BEGIN
  -- Get required documents for role
  required_docs := public.get_required_documents_by_role(user_role);
  
  -- Get uploaded documents
  SELECT array_agg(document_type) INTO uploaded_docs
  FROM public.user_documents
  WHERE user_id = user_id_param;
  
  -- Check if all required documents are uploaded
  RETURN required_docs <@ COALESCE(uploaded_docs, ARRAY[]::TEXT[]);
END;
$$;