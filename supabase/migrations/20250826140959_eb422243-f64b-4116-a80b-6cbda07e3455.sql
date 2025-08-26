-- Create logistics provider KYC tiers table
CREATE TABLE public.logistics_provider_kyc_tiers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  provider_id UUID NOT NULL REFERENCES logistics_providers(id) ON DELETE CASCADE,
  current_tier INTEGER NOT NULL DEFAULT 1,
  tier_1_approved_at TIMESTAMP WITH TIME ZONE,
  tier_2_approved_at TIMESTAMP WITH TIME ZONE,
  tier_3_approved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.logistics_provider_kyc_tiers ENABLE ROW LEVEL SECURITY;

-- Create logistics provider document submissions table
CREATE TABLE public.logistics_provider_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  provider_id UUID NOT NULL REFERENCES logistics_providers(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL,
  document_url TEXT NOT NULL,
  target_tier INTEGER NOT NULL DEFAULT 2,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID,
  rejection_reason TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.logistics_provider_documents ENABLE ROW LEVEL SECURITY;

-- Create logistics provider tier upgrade requests table
CREATE TABLE public.logistics_provider_tier_upgrades (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  provider_id UUID NOT NULL REFERENCES logistics_providers(id) ON DELETE CASCADE,
  requested_tier INTEGER NOT NULL CHECK (requested_tier IN (2, 3)),
  current_tier INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'in_review')),
  submitted_documents JSONB NOT NULL DEFAULT '[]'::jsonb,
  admin_notes TEXT,
  requested_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.logistics_provider_tier_upgrades ENABLE ROW LEVEL SECURITY;

-- Create policies for logistics_provider_kyc_tiers
CREATE POLICY "Providers can view their own KYC tier status" 
ON public.logistics_provider_kyc_tiers 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM logistics_providers lp 
  WHERE lp.id = provider_id AND lp.user_id = auth.uid()
));

CREATE POLICY "System can manage KYC tiers" 
ON public.logistics_provider_kyc_tiers 
FOR ALL 
USING (true)
WITH CHECK (true);

CREATE POLICY "Super admins can manage all KYC tiers" 
ON public.logistics_provider_kyc_tiers 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() AND ur.role = 'super_admin' AND ur.is_active = true
));

-- Create policies for logistics_provider_documents
CREATE POLICY "Providers can manage their own documents" 
ON public.logistics_provider_documents 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM logistics_providers lp 
  WHERE lp.id = provider_id AND lp.user_id = auth.uid()
))
WITH CHECK (EXISTS (
  SELECT 1 FROM logistics_providers lp 
  WHERE lp.id = provider_id AND lp.user_id = auth.uid()
));

CREATE POLICY "Super admins can manage all documents" 
ON public.logistics_provider_documents 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() AND ur.role = 'super_admin' AND ur.is_active = true
));

-- Create policies for logistics_provider_tier_upgrades
CREATE POLICY "Providers can manage their own upgrade requests" 
ON public.logistics_provider_tier_upgrades 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM logistics_providers lp 
  WHERE lp.id = provider_id AND lp.user_id = auth.uid()
))
WITH CHECK (EXISTS (
  SELECT 1 FROM logistics_providers lp 
  WHERE lp.id = provider_id AND lp.user_id = auth.uid()
));

CREATE POLICY "Super admins can manage all upgrade requests" 
ON public.logistics_provider_tier_upgrades 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() AND ur.role = 'super_admin' AND ur.is_active = true
));

-- Create trigger to initialize KYC tier when logistics provider is created
CREATE OR REPLACE FUNCTION public.initialize_logistics_provider_kyc_tier()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.logistics_provider_kyc_tiers (
    provider_id,
    current_tier,
    tier_1_approved_at
  ) VALUES (
    NEW.id,
    1,
    now()
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER initialize_logistics_kyc_tier
  AFTER INSERT ON public.logistics_providers
  FOR EACH ROW
  EXECUTE FUNCTION public.initialize_logistics_provider_kyc_tier();

-- Create function to update tier after approval
CREATE OR REPLACE FUNCTION public.update_logistics_provider_tier(
  p_provider_id UUID,
  p_new_tier INTEGER
)
RETURNS BOOLEAN AS $$
BEGIN
  UPDATE public.logistics_provider_kyc_tiers 
  SET 
    current_tier = p_new_tier,
    tier_2_approved_at = CASE WHEN p_new_tier >= 2 THEN now() ELSE tier_2_approved_at END,
    tier_3_approved_at = CASE WHEN p_new_tier >= 3 THEN now() ELSE tier_3_approved_at END,
    updated_at = now()
  WHERE provider_id = p_provider_id;
  
  RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;