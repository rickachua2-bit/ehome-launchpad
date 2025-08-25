-- Create vendor admin actions log
CREATE TABLE public.vendor_admin_actions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id UUID NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  admin_id UUID NOT NULL,
  action_type TEXT NOT NULL CHECK (action_type IN ('tier_upgrade', 'tier_downgrade', 'status_change', 'verification_approve', 'verification_reject', 'suspend', 'reinstate', 'document_approve', 'document_reject')),
  previous_value TEXT,
  new_value TEXT,
  notes TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create vendor documents table for tracking uploads
CREATE TABLE public.vendor_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id UUID NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('identity_document', 'cac_certificate', 'business_permit', 'other')),
  document_url TEXT NOT NULL,
  document_name TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create vendor analytics summary table
CREATE TABLE public.vendor_analytics_summary (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  total_vendors INTEGER DEFAULT 0,
  active_vendors INTEGER DEFAULT 0,
  pending_vendors INTEGER DEFAULT 0,
  suspended_vendors INTEGER DEFAULT 0,
  tier_1_count INTEGER DEFAULT 0,
  tier_2_count INTEGER DEFAULT 0,
  tier_3_count INTEGER DEFAULT 0,
  total_products INTEGER DEFAULT 0,
  total_revenue NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(date)
);

-- Enable RLS on new tables
ALTER TABLE public.vendor_admin_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_analytics_summary ENABLE ROW LEVEL SECURITY;

-- RLS policies for vendor_admin_actions
CREATE POLICY "Super admins can manage vendor admin actions" 
ON public.vendor_admin_actions FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin'::app_role 
    AND ur.is_active = true
  )
);

-- RLS policies for vendor_documents
CREATE POLICY "Vendors can view their own documents" 
ON public.vendor_documents FOR SELECT 
USING (
  vendor_id IN (
    SELECT v.id FROM vendors v WHERE v.user_id = auth.uid()
  )
);

CREATE POLICY "Vendors can upload their own documents" 
ON public.vendor_documents FOR INSERT 
WITH CHECK (
  vendor_id IN (
    SELECT v.id FROM vendors v WHERE v.user_id = auth.uid()
  )
);

CREATE POLICY "Super admins can manage all vendor documents" 
ON public.vendor_documents FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin'::app_role 
    AND ur.is_active = true
  )
);

-- RLS policies for vendor_analytics_summary
CREATE POLICY "Super admins can view vendor analytics" 
ON public.vendor_analytics_summary FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin'::app_role 
    AND ur.is_active = true
  )
);

-- Create indexes for performance
CREATE INDEX idx_vendor_admin_actions_vendor_id ON public.vendor_admin_actions(vendor_id);
CREATE INDEX idx_vendor_admin_actions_admin_id ON public.vendor_admin_actions(admin_id);
CREATE INDEX idx_vendor_admin_actions_created_at ON public.vendor_admin_actions(created_at);

CREATE INDEX idx_vendor_documents_vendor_id ON public.vendor_documents(vendor_id);
CREATE INDEX idx_vendor_documents_verification_status ON public.vendor_documents(verification_status);
CREATE INDEX idx_vendor_documents_document_type ON public.vendor_documents(document_type);

CREATE INDEX idx_vendor_analytics_summary_date ON public.vendor_analytics_summary(date);

-- Create function to log vendor admin actions
CREATE OR REPLACE FUNCTION public.log_vendor_admin_action(
  p_vendor_id UUID,
  p_admin_id UUID,
  p_action_type TEXT,
  p_previous_value TEXT DEFAULT NULL,
  p_new_value TEXT DEFAULT NULL,
  p_notes TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'
) RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  action_id UUID;
BEGIN
  INSERT INTO public.vendor_admin_actions (
    vendor_id, admin_id, action_type, previous_value, new_value, notes, metadata
  ) VALUES (
    p_vendor_id, p_admin_id, p_action_type, p_previous_value, p_new_value, p_notes, p_metadata
  ) RETURNING id INTO action_id;
  
  RETURN action_id;
END;
$$;