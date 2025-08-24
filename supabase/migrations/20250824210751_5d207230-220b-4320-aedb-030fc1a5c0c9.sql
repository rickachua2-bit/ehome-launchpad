-- Add KYC tier system to the database

-- Create KYC tier enum
CREATE TYPE kyc_tier AS ENUM ('tier_1_basic', 'tier_2_business_lite', 'tier_3_verified_business', 'tier_4_enterprise');

-- Create KYC tier limits table
CREATE TABLE public.kyc_tier_limits (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tier kyc_tier NOT NULL UNIQUE,
  wallet_balance_cap numeric NOT NULL DEFAULT 0,
  daily_transaction_limit numeric NOT NULL DEFAULT 0,
  property_listing_limit integer DEFAULT NULL,
  can_run_featured_ads boolean NOT NULL DEFAULT false,
  can_use_escrow boolean NOT NULL DEFAULT true,
  can_use_rent_to_own boolean NOT NULL DEFAULT false,
  requires_manual_approval boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Insert default tier limits
INSERT INTO public.kyc_tier_limits (tier, wallet_balance_cap, daily_transaction_limit, property_listing_limit, can_run_featured_ads, can_use_escrow, can_use_rent_to_own, requires_manual_approval) VALUES 
('tier_1_basic', 100000, 50000, NULL, false, true, false, false),
('tier_2_business_lite', 500000, 200000, 20, false, true, false, false),
('tier_3_verified_business', 5000000, 2000000, NULL, true, true, true, false),
('tier_4_enterprise', 50000000, 10000000, NULL, true, true, true, true);

-- Add KYC tier columns to users table
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS kyc_tier kyc_tier NOT NULL DEFAULT 'tier_1_basic';
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS kyc_tier_updated_at timestamp with time zone DEFAULT now();
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS kyc_tier_updated_by uuid REFERENCES public.users(id);

-- Create KYC tier upgrade requests table
CREATE TABLE public.kyc_tier_upgrade_requests (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  current_tier kyc_tier NOT NULL,
  requested_tier kyc_tier NOT NULL,
  request_status text NOT NULL DEFAULT 'pending' CHECK (request_status IN ('pending', 'approved', 'rejected', 'under_review')),
  uploaded_documents jsonb DEFAULT '[]'::jsonb,
  rejection_reason text,
  reviewed_by uuid REFERENCES public.users(id),
  reviewed_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create KYC tier history table
CREATE TABLE public.kyc_tier_history (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  previous_tier kyc_tier,
  new_tier kyc_tier NOT NULL,
  change_reason text NOT NULL,
  changed_by uuid REFERENCES public.users(id),
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create function to get KYC tier limits
CREATE OR REPLACE FUNCTION public.get_kyc_tier_limits(user_tier kyc_tier)
RETURNS TABLE(
  wallet_cap numeric,
  daily_limit numeric,
  listing_limit integer,
  featured_ads boolean,
  escrow_allowed boolean,
  rent_to_own_allowed boolean,
  manual_approval_required boolean
)
LANGUAGE plpgsql
STABLE
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ktl.wallet_balance_cap,
    ktl.daily_transaction_limit,
    ktl.property_listing_limit,
    ktl.can_run_featured_ads,
    ktl.can_use_escrow,
    ktl.can_use_rent_to_own,
    ktl.requires_manual_approval
  FROM public.kyc_tier_limits ktl
  WHERE ktl.tier = user_tier;
END;
$$;

-- Create function to determine default KYC tier based on role
CREATE OR REPLACE FUNCTION public.get_default_kyc_tier_for_role(user_role text)
RETURNS kyc_tier
LANGUAGE plpgsql
STABLE
AS $$
BEGIN
  CASE user_role
    WHEN 'end_user' THEN
      RETURN 'tier_1_basic';
    WHEN 'vendor' THEN
      RETURN 'tier_2_business_lite';
    WHEN 'agent', 'developer', 'logistics_provider' THEN
      RETURN 'tier_3_verified_business';
    WHEN 'admin', 'super_admin' THEN
      RETURN 'tier_4_enterprise';
    ELSE
      RETURN 'tier_1_basic';
  END CASE;
END;
$$;

-- Create trigger to set default KYC tier on user creation
CREATE OR REPLACE FUNCTION public.set_default_kyc_tier()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  NEW.kyc_tier := public.get_default_kyc_tier_for_role(NEW.role);
  NEW.kyc_tier_updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_user_default_kyc_tier
  BEFORE INSERT ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.set_default_kyc_tier();

-- Create trigger to log tier changes
CREATE OR REPLACE FUNCTION public.log_kyc_tier_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only log if tier actually changed
  IF OLD.kyc_tier IS DISTINCT FROM NEW.kyc_tier THEN
    INSERT INTO public.kyc_tier_history (user_id, previous_tier, new_tier, change_reason, changed_by)
    VALUES (
      NEW.id,
      OLD.kyc_tier,
      NEW.kyc_tier,
      COALESCE(NEW.kyc_tier_change_reason, 'Manual update'),
      NEW.kyc_tier_updated_by
    );
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER log_user_kyc_tier_change
  AFTER UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.log_kyc_tier_change();

-- Add temporary column for change reason (will be removed after trigger execution)
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS kyc_tier_change_reason text;

-- Enable RLS on new tables
ALTER TABLE public.kyc_tier_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kyc_tier_upgrade_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kyc_tier_history ENABLE ROW LEVEL SECURITY;

-- RLS policies for KYC tier limits
CREATE POLICY "Everyone can view KYC tier limits" ON public.kyc_tier_limits
  FOR SELECT USING (true);

CREATE POLICY "Super admins can manage KYC tier limits" ON public.kyc_tier_limits
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'super_admin' 
      AND ur.is_active = true
    )
  );

-- RLS policies for KYC tier upgrade requests
CREATE POLICY "Users can view their own upgrade requests" ON public.kyc_tier_upgrade_requests
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create upgrade requests" ON public.kyc_tier_upgrade_requests
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can view all upgrade requests" ON public.kyc_tier_upgrade_requests
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role IN ('admin', 'super_admin') 
      AND ur.is_active = true
    )
  );

CREATE POLICY "Admins can update upgrade requests" ON public.kyc_tier_upgrade_requests
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role IN ('admin', 'super_admin') 
      AND ur.is_active = true
    )
  );

-- RLS policies for KYC tier history
CREATE POLICY "Users can view their own tier history" ON public.kyc_tier_history
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "System can create tier history" ON public.kyc_tier_history
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view all tier history" ON public.kyc_tier_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role IN ('admin', 'super_admin') 
      AND ur.is_active = true
    )
  );