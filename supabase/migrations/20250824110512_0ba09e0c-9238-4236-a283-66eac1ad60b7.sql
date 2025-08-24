-- Create legal services requests table
CREATE TABLE public.legal_services_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  service_type TEXT NOT NULL CHECK (service_type IN ('document_preparation', 'document_verification')),
  pricing_tier TEXT NOT NULL CHECK (pricing_tier IN ('basic', 'standard', 'premium')),
  pricing_amount NUMERIC NOT NULL,
  document_type TEXT NOT NULL,
  documents_uploaded TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_review', 'completed', 'rejected')),
  admin_remarks TEXT,
  completed_document_url TEXT,
  payment_reference TEXT,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed')),
  processed_by UUID REFERENCES auth.users(id),
  request_reference TEXT NOT NULL DEFAULT ('LGL' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.legal_services_requests ENABLE ROW LEVEL SECURITY;

-- Users can view their own requests
CREATE POLICY "Users can view their own legal requests" 
ON public.legal_services_requests 
FOR SELECT 
USING (auth.uid() = user_id);

-- Users can create their own requests
CREATE POLICY "Users can create legal requests" 
ON public.legal_services_requests 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Users can update their own requests (for payment status, etc)
CREATE POLICY "Users can update their own legal requests" 
ON public.legal_services_requests 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Super admins can manage all requests
CREATE POLICY "Super admins can manage legal requests" 
ON public.legal_services_requests 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin' 
  AND ur.is_active = true
));

-- Add trigger for updated_at
CREATE TRIGGER update_legal_services_requests_updated_at
  BEFORE UPDATE ON public.legal_services_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Create legal services settings table
CREATE TABLE public.legal_services_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT NOT NULL UNIQUE,
  setting_value TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Insert default pricing settings
INSERT INTO public.legal_services_settings (setting_key, setting_value, description) VALUES
('basic_tier_price', '25000', 'Basic tier pricing for simple document check'),
('standard_tier_price', '50000', 'Standard tier pricing for multiple documents or deeper verification'),
('premium_tier_price', '100000', 'Premium tier pricing for full verification + legal document drafting'),
('service_enabled', 'true', 'Enable/disable legal services');

-- Enable RLS on settings
ALTER TABLE public.legal_services_settings ENABLE ROW LEVEL SECURITY;

-- Everyone can view active settings
CREATE POLICY "Everyone can view legal services settings" 
ON public.legal_services_settings 
FOR SELECT 
USING (is_active = true);

-- Only super admins can manage settings
CREATE POLICY "Super admins can manage legal services settings" 
ON public.legal_services_settings 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin' 
  AND ur.is_active = true
));

-- Add trigger for updated_at
CREATE TRIGGER update_legal_services_settings_updated_at
  BEFORE UPDATE ON public.legal_services_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();