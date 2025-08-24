-- Create subscription plans table
CREATE TABLE public.subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_name TEXT NOT NULL,
  plan_type TEXT NOT NULL, -- 'expansion', 'featured'
  provider_type TEXT NOT NULL, -- 'agent', 'developer', 'logistics', 'handyman', 'vendor'
  price NUMERIC NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'NGN',
  duration_days INTEGER NOT NULL DEFAULT 30,
  extra_uploads INTEGER DEFAULT 0, -- For expansion plans
  features JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create provider subscriptions table
CREATE TABLE public.provider_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID NOT NULL,
  provider_type TEXT NOT NULL,
  plan_id UUID REFERENCES public.subscription_plans(id),
  status TEXT NOT NULL DEFAULT 'active', -- 'active', 'expired', 'cancelled'
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  amount_paid NUMERIC NOT NULL DEFAULT 0,
  payment_reference TEXT,
  auto_renew BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create featured listings table
CREATE TABLE public.featured_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL,
  listing_type TEXT NOT NULL, -- 'property', 'service', 'product', 'vehicle'
  provider_id UUID NOT NULL,
  provider_type TEXT NOT NULL,
  featured_duration TEXT NOT NULL, -- 'daily', 'weekly', 'monthly'
  price_paid NUMERIC NOT NULL DEFAULT 0,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  is_active BOOLEAN DEFAULT true,
  payment_reference TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create provider limits configuration table
CREATE TABLE public.provider_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_type TEXT NOT NULL UNIQUE,
  free_upload_limit INTEGER NOT NULL DEFAULT 20,
  expansion_bonus_uploads INTEGER NOT NULL DEFAULT 50,
  is_active BOOLEAN DEFAULT true,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Insert default limits for each provider type
INSERT INTO public.provider_limits (provider_type, free_upload_limit, expansion_bonus_uploads) VALUES
('agent', 20, 50),
('developer', 20, 50),
('logistics', 20, 50),
('handyman', 20, 50),
('vendor', 20, 50);

-- Create featured pricing configuration table
CREATE TABLE public.featured_pricing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_type TEXT NOT NULL,
  duration_type TEXT NOT NULL, -- 'daily', 'weekly', 'monthly'
  price NUMERIC NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'NGN',
  is_active BOOLEAN DEFAULT true,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(listing_type, duration_type)
);

-- Insert default featured pricing
INSERT INTO public.featured_pricing (listing_type, duration_type, price) VALUES
('property', 'daily', 2000),
('property', 'weekly', 5000),
('property', 'monthly', 15000),
('service', 'daily', 1500),
('service', 'weekly', 4000),
('service', 'monthly', 12000),
('product', 'daily', 1000),
('product', 'weekly', 3000),
('product', 'monthly', 9000),
('vehicle', 'daily', 1500),
('vehicle', 'weekly', 4000),
('vehicle', 'monthly', 12000);

-- Add upload tracking columns to existing provider tables
ALTER TABLE public.agents 
ADD COLUMN IF NOT EXISTS current_upload_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_upload_reset TIMESTAMPTZ DEFAULT now();

ALTER TABLE public.developers 
ADD COLUMN IF NOT EXISTS current_upload_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_upload_reset TIMESTAMPTZ DEFAULT now();

ALTER TABLE public.vendors 
ADD COLUMN IF NOT EXISTS current_upload_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_upload_reset TIMESTAMPTZ DEFAULT now();

ALTER TABLE public.logistics_providers 
ADD COLUMN IF NOT EXISTS current_upload_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_upload_reset TIMESTAMPTZ DEFAULT now();

ALTER TABLE public.services 
ADD COLUMN IF NOT EXISTS current_upload_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_upload_reset TIMESTAMPTZ DEFAULT now();

-- Add featured status to content tables
ALTER TABLE public.properties 
ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS featured_until TIMESTAMPTZ;

ALTER TABLE public.products 
ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS featured_until TIMESTAMPTZ;

ALTER TABLE public.services 
ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS featured_until TIMESTAMPTZ;

-- Create indexes for better performance
CREATE INDEX idx_provider_subscriptions_provider ON public.provider_subscriptions(provider_id, provider_type);
CREATE INDEX idx_provider_subscriptions_status ON public.provider_subscriptions(status, expires_at);
CREATE INDEX idx_featured_listings_active ON public.featured_listings(is_active, expires_at);
CREATE INDEX idx_featured_listings_listing ON public.featured_listings(listing_id, listing_type);

-- Enable RLS
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.provider_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.featured_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.provider_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.featured_pricing ENABLE ROW LEVEL SECURITY;

-- RLS Policies for subscription_plans
CREATE POLICY "Everyone can view active plans" ON public.subscription_plans
  FOR SELECT USING (is_active = true);

CREATE POLICY "Super admins can manage plans" ON public.subscription_plans
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'super_admin' 
      AND is_active = true
    )
  );

-- RLS Policies for provider_subscriptions
CREATE POLICY "Providers can view their subscriptions" ON public.provider_subscriptions
  FOR SELECT USING (
    (provider_type = 'agent' AND provider_id = auth.uid()) OR
    (provider_type = 'developer' AND provider_id IN (SELECT id FROM developers WHERE user_id = auth.uid())) OR
    (provider_type = 'vendor' AND provider_id IN (SELECT id FROM vendors WHERE user_id = auth.uid())) OR
    (provider_type = 'logistics' AND provider_id IN (SELECT id FROM logistics_providers WHERE user_id = auth.uid())) OR
    (provider_type = 'handyman' AND provider_id IN (SELECT id FROM services WHERE user_id = auth.uid()))
  );

CREATE POLICY "System can manage subscriptions" ON public.provider_subscriptions
  FOR ALL USING (true);

-- RLS Policies for featured_listings
CREATE POLICY "Everyone can view active featured listings" ON public.featured_listings
  FOR SELECT USING (is_active = true AND expires_at > now());

CREATE POLICY "Providers can manage their featured listings" ON public.featured_listings
  FOR ALL USING (
    (provider_type = 'agent' AND provider_id = auth.uid()) OR
    (provider_type = 'developer' AND provider_id IN (SELECT id FROM developers WHERE user_id = auth.uid())) OR
    (provider_type = 'vendor' AND provider_id in (SELECT id FROM vendors WHERE user_id = auth.uid())) OR
    (provider_type = 'logistics' AND provider_id IN (SELECT id FROM logistics_providers WHERE user_id = auth.uid())) OR
    (provider_type = 'handyman' AND provider_id IN (SELECT id FROM services WHERE user_id = auth.uid()))
  );

-- RLS Policies for provider_limits (Admin only)
CREATE POLICY "Everyone can view limits" ON public.provider_limits
  FOR SELECT USING (is_active = true);

CREATE POLICY "Super admins can manage limits" ON public.provider_limits
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'super_admin' 
      AND is_active = true
    )
  );

-- RLS Policies for featured_pricing (Admin only)
CREATE POLICY "Everyone can view pricing" ON public.featured_pricing
  FOR SELECT USING (is_active = true);

CREATE POLICY "Super admins can manage pricing" ON public.featured_pricing
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'super_admin' 
      AND is_active = true
    )
  );

-- Function to get provider current upload limit
CREATE OR REPLACE FUNCTION get_provider_upload_limit(provider_type_param TEXT, provider_id_param UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  base_limit INTEGER;
  expansion_bonus INTEGER := 0;
  total_limit INTEGER;
BEGIN
  -- Get base limit
  SELECT free_upload_limit INTO base_limit
  FROM provider_limits 
  WHERE provider_type = provider_type_param AND is_active = true;
  
  -- Check for active expansion subscription
  SELECT COALESCE(pl.expansion_bonus_uploads, 0) INTO expansion_bonus
  FROM provider_subscriptions ps
  JOIN subscription_plans sp ON ps.plan_id = sp.id
  JOIN provider_limits pl ON pl.provider_type = ps.provider_type
  WHERE ps.provider_id = provider_id_param 
    AND ps.provider_type = provider_type_param
    AND ps.status = 'active' 
    AND ps.expires_at > now()
    AND sp.plan_type = 'expansion';
  
  total_limit := base_limit + COALESCE(expansion_bonus, 0);
  RETURN total_limit;
END;
$$;

-- Function to check if provider can upload
CREATE OR REPLACE FUNCTION can_provider_upload(provider_type_param TEXT, provider_id_param UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  current_count INTEGER;
  upload_limit INTEGER;
BEGIN
  upload_limit := get_provider_upload_limit(provider_type_param, provider_id_param);
  
  -- Get current upload count based on provider type
  CASE provider_type_param
    WHEN 'agent' THEN
      SELECT current_upload_count INTO current_count FROM agents WHERE id = provider_id_param;
    WHEN 'developer' THEN
      SELECT current_upload_count INTO current_count FROM developers WHERE id = provider_id_param;
    WHEN 'vendor' THEN
      SELECT current_upload_count INTO current_count FROM vendors WHERE id = provider_id_param;
    WHEN 'logistics' THEN
      SELECT current_upload_count INTO current_count FROM logistics_providers WHERE id = provider_id_param;
    WHEN 'handyman' THEN
      SELECT current_upload_count INTO current_count FROM services WHERE id = provider_id_param;
  END CASE;
  
  RETURN COALESCE(current_count, 0) < upload_limit;
END;
$$;

-- Function to increment upload count
CREATE OR REPLACE FUNCTION increment_provider_upload_count(provider_type_param TEXT, provider_id_param UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  CASE provider_type_param
    WHEN 'agent' THEN
      UPDATE agents SET current_upload_count = current_upload_count + 1 WHERE id = provider_id_param;
    WHEN 'developer' THEN
      UPDATE developers SET current_upload_count = current_upload_count + 1 WHERE id = provider_id_param;
    WHEN 'vendor' THEN
      UPDATE vendors SET current_upload_count = current_upload_count + 1 WHERE id = provider_id_param;
    WHEN 'logistics' THEN
      UPDATE logistics_providers SET current_upload_count = current_upload_count + 1 WHERE id = provider_id_param;
    WHEN 'handyman' THEN
      UPDATE services SET current_upload_count = current_upload_count + 1 WHERE id = provider_id_param;
  END CASE;
END;
$$;