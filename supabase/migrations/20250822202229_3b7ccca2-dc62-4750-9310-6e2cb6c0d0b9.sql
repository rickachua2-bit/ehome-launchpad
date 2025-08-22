-- Create insurance providers table
CREATE TABLE public.insurance_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  logo_url TEXT,
  description TEXT,
  rating NUMERIC DEFAULT 0.0,
  total_policies INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  is_verified BOOLEAN DEFAULT false,
  contact_email TEXT,
  contact_phone TEXT,
  license_number TEXT,
  established_year INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create insurance plans table
CREATE TABLE public.insurance_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID NOT NULL REFERENCES public.insurance_providers(id),
  name TEXT NOT NULL,
  category TEXT NOT NULL, -- 'homeowners', 'renters', 'disaster', 'security'
  description TEXT,
  coverage_details JSONB DEFAULT '{}',
  exclusions TEXT[],
  base_premium NUMERIC NOT NULL,
  premium_type TEXT DEFAULT 'monthly', -- 'monthly', 'annual'
  max_coverage_amount NUMERIC,
  deductible_amount NUMERIC,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create user insurance policies table
CREATE TABLE public.user_insurance_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  provider_id UUID NOT NULL REFERENCES public.insurance_providers(id),
  plan_id UUID NOT NULL REFERENCES public.insurance_plans(id),
  policy_number TEXT NOT NULL DEFAULT ('POL' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0')),
  property_address TEXT NOT NULL,
  property_type TEXT NOT NULL, -- 'house', 'apartment', 'condo', 'commercial'
  property_value NUMERIC,
  property_size_sqft INTEGER,
  premium_amount NUMERIC NOT NULL,
  coverage_amount NUMERIC NOT NULL,
  deductible_amount NUMERIC NOT NULL,
  policy_start_date DATE NOT NULL,
  policy_end_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'active', -- 'active', 'expired', 'cancelled', 'suspended'
  payment_frequency TEXT DEFAULT 'monthly', -- 'monthly', 'annual'
  auto_renewal BOOLEAN DEFAULT true,
  policy_document_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create insurance claims table
CREATE TABLE public.insurance_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  policy_id UUID NOT NULL REFERENCES public.user_insurance_policies(id),
  claim_number TEXT NOT NULL DEFAULT ('CLM' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0')),
  incident_type TEXT NOT NULL,
  incident_date DATE NOT NULL,
  incident_description TEXT NOT NULL,
  claim_amount NUMERIC,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'under_review', 'approved', 'rejected', 'settled'
  adjuster_notes TEXT,
  settlement_amount NUMERIC,
  evidence_urls TEXT[],
  documents_urls TEXT[],
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  settled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create insurance payments table
CREATE TABLE public.insurance_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  policy_id UUID NOT NULL REFERENCES public.user_insurance_policies(id),
  payment_reference TEXT NOT NULL DEFAULT ('INS' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0')),
  amount NUMERIC NOT NULL,
  payment_method TEXT NOT NULL, -- 'wallet', 'card', 'bank_transfer', 'mobile_money'
  payment_status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'refunded'
  payment_period_start DATE,
  payment_period_end DATE,
  wallet_transaction_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create security vendors table (extends existing vendors for security products)
CREATE TABLE public.security_vendors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID NOT NULL REFERENCES public.vendors(id),
  specialization TEXT[], -- 'cctv', 'alarms', 'access_control', 'smart_sensors'
  certifications TEXT[],
  installation_service BOOLEAN DEFAULT false,
  warranty_period TEXT,
  service_areas TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.insurance_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insurance_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_insurance_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insurance_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insurance_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_vendors ENABLE ROW LEVEL SECURITY;

-- RLS Policies for insurance_providers
CREATE POLICY "Everyone can view active providers" ON public.insurance_providers
  FOR SELECT USING (is_active = true);

-- RLS Policies for insurance_plans
CREATE POLICY "Everyone can view active plans" ON public.insurance_plans
  FOR SELECT USING (is_active = true);

-- RLS Policies for user_insurance_policies
CREATE POLICY "Users can view their own policies" ON public.user_insurance_policies
  FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can create their own policies" ON public.user_insurance_policies
  FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "System can update policies" ON public.user_insurance_policies
  FOR UPDATE USING (true);

-- RLS Policies for insurance_claims
CREATE POLICY "Users can manage their own claims" ON public.insurance_claims
  FOR ALL USING (auth.uid()::text = user_id::text);

-- RLS Policies for insurance_payments
CREATE POLICY "Users can view their own payments" ON public.insurance_payments
  FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can create their own payments" ON public.insurance_payments
  FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

-- RLS Policies for security_vendors
CREATE POLICY "Everyone can view security vendors" ON public.security_vendors
  FOR SELECT USING (true);

CREATE POLICY "Vendors can manage their security profile" ON public.security_vendors
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.vendors v 
    WHERE v.id = security_vendors.vendor_id 
    AND v.user_id::text = auth.uid()::text
  ));

-- Create triggers for updated_at
CREATE TRIGGER update_insurance_providers_updated_at
  BEFORE UPDATE ON public.insurance_providers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_insurance_plans_updated_at
  BEFORE UPDATE ON public.insurance_plans
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_insurance_policies_updated_at
  BEFORE UPDATE ON public.user_insurance_policies
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_insurance_claims_updated_at
  BEFORE UPDATE ON public.insurance_claims
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_insurance_payments_updated_at
  BEFORE UPDATE ON public.insurance_payments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_security_vendors_updated_at
  BEFORE UPDATE ON public.security_vendors
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample insurance providers
INSERT INTO public.insurance_providers (name, description, rating, is_verified, contact_email, license_number) VALUES
('SafeHome Insurance', 'Comprehensive home insurance coverage with 24/7 claim support', 4.5, true, 'support@safehome.com', 'INS001234'),
('SecureLife Coverage', 'Affordable renters and homeowners insurance solutions', 4.2, true, 'claims@securelife.com', 'INS005678'),
('Guardian Property', 'Specialized disaster and flood insurance protection', 4.7, true, 'info@guardian.com', 'INS009012'),
('TechSecure Insurance', 'Smart home and security equipment coverage', 4.3, true, 'support@techsecure.com', 'INS003456');

-- Insert sample insurance plans
INSERT INTO public.insurance_plans (provider_id, name, category, description, base_premium, max_coverage_amount, deductible_amount) VALUES
((SELECT id FROM public.insurance_providers WHERE name = 'SafeHome Insurance'), 'Complete Homeowners Plan', 'homeowners', 'Full coverage for your home and belongings', 2500.00, 500000.00, 5000.00),
((SELECT id FROM public.insurance_providers WHERE name = 'SecureLife Coverage'), 'Basic Renters Protection', 'renters', 'Essential coverage for renters personal property', 180.00, 50000.00, 1000.00),
((SELECT id FROM public.insurance_providers WHERE name = 'Guardian Property'), 'Flood & Fire Shield', 'disaster', 'Protection against natural disasters', 1200.00, 300000.00, 2500.00),
((SELECT id FROM public.insurance_providers WHERE name = 'TechSecure Insurance'), 'Smart Security Cover', 'security', 'Coverage for smart home security systems', 360.00, 25000.00, 500.00);

-- Create indexes for better performance
CREATE INDEX idx_insurance_plans_category ON public.insurance_plans(category);
CREATE INDEX idx_insurance_plans_provider ON public.insurance_plans(provider_id);
CREATE INDEX idx_user_policies_user_id ON public.user_insurance_policies(user_id);
CREATE INDEX idx_user_policies_status ON public.user_insurance_policies(status);
CREATE INDEX idx_claims_user_id ON public.insurance_claims(user_id);
CREATE INDEX idx_claims_status ON public.insurance_claims(status);
CREATE INDEX idx_insurance_payments_user_id ON public.insurance_payments(user_id);