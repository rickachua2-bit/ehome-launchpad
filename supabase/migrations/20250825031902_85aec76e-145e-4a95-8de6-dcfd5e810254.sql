-- Create legal services tables for document verification and preparation
CREATE TABLE IF NOT EXISTS public.legal_services_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  request_type TEXT NOT NULL CHECK (request_type IN ('verification', 'preparation')),
  service_category TEXT, -- 'single', 'multiple', 'standard', 'complex', 'custom'
  document_type TEXT,
  title TEXT NOT NULL,
  description TEXT,
  pricing_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
  custom_pricing_set_by UUID, -- admin who set custom price
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_review', 'in_draft', 'completed', 'delivered', 'invalid')),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded')),
  wallet_transaction_id UUID,
  paystack_reference TEXT,
  document_details JSONB DEFAULT '{}',
  uploaded_documents TEXT[], -- array of file paths
  result_documents TEXT[], -- admin uploaded results
  admin_notes TEXT,
  processed_by UUID, -- admin who processed the request
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);

-- Enable RLS
ALTER TABLE public.legal_services_requests ENABLE ROW LEVEL SECURITY;

-- Users can view their own requests
CREATE POLICY "Users can view own legal requests"
  ON public.legal_services_requests
  FOR SELECT
  USING (user_id = auth.uid());

-- Users can create their own requests
CREATE POLICY "Users can create legal requests"
  ON public.legal_services_requests
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Users can update their own pending requests
CREATE POLICY "Users can update own pending requests"
  ON public.legal_services_requests
  FOR UPDATE
  USING (user_id = auth.uid() AND status = 'pending');

-- Super admins and admins can manage all requests
CREATE POLICY "Admins can manage all legal requests"
  ON public.legal_services_requests
  FOR ALL
  USING (EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role IN ('super_admin', 'admin')
      AND ur.is_active = true
  ));

-- Create legal services pricing table
CREATE TABLE IF NOT EXISTS public.legal_services_pricing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_type TEXT NOT NULL, -- 'verification_single', 'verification_multiple', 'preparation_standard', etc.
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  base_price DECIMAL(15,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'NGN',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Insert default pricing
INSERT INTO public.legal_services_pricing (service_type, category, name, description, base_price) VALUES
  ('verification_single', 'verification', 'Single Document Verification', 'Verification of a single document by licensed lawyers', 25000),
  ('verification_multiple', 'verification', 'Multiple Documents Verification', 'Verification of up to 3 documents by licensed lawyers', 50000),
  ('verification_custom', 'verification', 'Custom Verification Quote', 'Custom pricing for bulk or special document verification', 0),
  ('preparation_standard', 'preparation', 'Standard Document Preparation', 'Tenancy agreement, lease, MoU and similar standard documents', 50000),
  ('preparation_complex', 'preparation', 'Complex Document Preparation', 'Deed of assignment, property transfer, power of attorney', 100000),
  ('preparation_custom', 'preparation', 'Custom Document Preparation', 'Large estate, corporate deals and complex legal documents', 0);

-- Enable RLS on pricing table
ALTER TABLE public.legal_services_pricing ENABLE ROW LEVEL SECURITY;

-- Everyone can view active pricing
CREATE POLICY "Anyone can view active legal pricing"
  ON public.legal_services_pricing
  FOR SELECT
  USING (is_active = true);

-- Admins can manage pricing
CREATE POLICY "Admins can manage legal pricing"
  ON public.legal_services_pricing
  FOR ALL
  USING (EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role IN ('super_admin', 'admin')
      AND ur.is_active = true
  ));

-- Create storage bucket for legal documents
INSERT INTO storage.buckets (id, name, public) VALUES ('legal-documents', 'legal-documents', false);

-- Create storage policies for legal documents
CREATE POLICY "Users can upload their legal documents"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'legal-documents' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view their legal documents"
  ON storage.objects
  FOR SELECT
  USING (
    bucket_id = 'legal-documents' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Admins can manage all legal documents"
  ON storage.objects
  FOR ALL
  USING (
    bucket_id = 'legal-documents' AND
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid()
        AND ur.role IN ('super_admin', 'admin')
        AND ur.is_active = true
    )
  );

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_legal_services_requests_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_legal_services_requests_updated_at
  BEFORE UPDATE ON public.legal_services_requests
  FOR EACH ROW
  EXECUTE FUNCTION update_legal_services_requests_updated_at();