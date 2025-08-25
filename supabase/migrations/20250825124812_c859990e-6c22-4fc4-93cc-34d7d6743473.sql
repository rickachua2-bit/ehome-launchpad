-- Create KYC tier system for agents and developers (fixed)
-- Check if kyc_verification_tier type exists, if not create it
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'kyc_verification_tier') THEN
        CREATE TYPE kyc_verification_tier AS ENUM ('tier_1_basic', 'tier_2_business', 'tier_3_fully_verified');
    END IF;
END $$;

-- Add new columns to users table (only if they don't exist)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='nin_number') THEN
        ALTER TABLE public.users ADD COLUMN nin_number TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='tin_number') THEN
        ALTER TABLE public.users ADD COLUMN tin_number TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='office_address') THEN
        ALTER TABLE public.users ADD COLUMN office_address TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='kyc_tier_updated_at') THEN
        ALTER TABLE public.users ADD COLUMN kyc_tier_updated_at TIMESTAMP WITH TIME ZONE DEFAULT now();
    END IF;
END $$;

-- Create KYC tier limits table for agents/developers (only if doesn't exist)
CREATE TABLE IF NOT EXISTS public.kyc_agent_tier_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tier kyc_verification_tier NOT NULL UNIQUE,
  max_properties INTEGER NOT NULL,
  max_escrow_amount NUMERIC NOT NULL,
  requires_cac_documents BOOLEAN DEFAULT false,
  requires_tin BOOLEAN DEFAULT false,
  requires_office_address BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Insert default tier limits (only if table is empty)
INSERT INTO public.kyc_agent_tier_limits (tier, max_properties, max_escrow_amount, requires_cac_documents, requires_tin, requires_office_address) 
SELECT * FROM (VALUES
  ('tier_1_basic'::kyc_verification_tier, 5, 500000, false, false, false),
  ('tier_2_business'::kyc_verification_tier, 20, 5000000, true, false, true),
  ('tier_3_fully_verified'::kyc_verification_tier, -1, -1, true, true, true)
) AS v(tier, max_properties, max_escrow_amount, requires_cac_documents, requires_tin, requires_office_address)
WHERE NOT EXISTS (SELECT 1 FROM public.kyc_agent_tier_limits);

-- Add columns to user_documents table (only if they don't exist)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='user_documents' AND column_name='kyc_tier_purpose') THEN
        ALTER TABLE public.user_documents ADD COLUMN kyc_tier_purpose kyc_verification_tier;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='user_documents' AND column_name='is_required_for_signup') THEN
        ALTER TABLE public.user_documents ADD COLUMN is_required_for_signup BOOLEAN DEFAULT false;
    END IF;
END $$;

-- Create indexes if they don't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_users_kyc_tier') THEN
        CREATE INDEX idx_users_kyc_tier ON public.users(kyc_tier);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_user_documents_kyc_purpose') THEN
        CREATE INDEX idx_user_documents_kyc_purpose ON public.user_documents(kyc_tier_purpose);
    END IF;
END $$;

-- Enable RLS on new table
ALTER TABLE public.kyc_agent_tier_limits ENABLE ROW LEVEL SECURITY;

-- RLS policies for kyc_agent_tier_limits
DROP POLICY IF EXISTS "Everyone can read tier limits" ON public.kyc_agent_tier_limits;
CREATE POLICY "Everyone can read tier limits" ON public.kyc_agent_tier_limits
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Super admins can manage tier limits" ON public.kyc_agent_tier_limits;
CREATE POLICY "Super admins can manage tier limits" ON public.kyc_agent_tier_limits
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'super_admin'::app_role 
      AND ur.is_active = true
    )
  );

-- Create function to get user's KYC tier limits
CREATE OR REPLACE FUNCTION public.get_user_kyc_limits(user_id_param UUID)
RETURNS TABLE(
  tier kyc_verification_tier,
  max_properties INTEGER,
  max_escrow_amount NUMERIC,
  current_property_count INTEGER,
  can_upload_more_properties BOOLEAN
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_tier kyc_verification_tier;
  tier_limits RECORD;
  property_count INTEGER;
BEGIN
  -- Get user's current tier
  SELECT COALESCE(u.kyc_tier::text, 'tier_1_basic')::kyc_verification_tier INTO user_tier
  FROM public.users u
  WHERE u.id = user_id_param;
  
  -- Get tier limits
  SELECT * INTO tier_limits
  FROM public.kyc_agent_tier_limits
  WHERE kyc_agent_tier_limits.tier = user_tier;
  
  -- Count user's current properties (if agent or developer)
  SELECT COUNT(*) INTO property_count
  FROM public.properties p
  WHERE p.agent_id = user_id_param OR p.developer_id = user_id_param;
  
  -- Return limits and current status
  RETURN QUERY SELECT 
    tier_limits.tier,
    tier_limits.max_properties,
    tier_limits.max_escrow_amount,
    property_count,
    CASE 
      WHEN tier_limits.max_properties = -1 THEN true
      ELSE property_count < tier_limits.max_properties
    END as can_upload_more_properties;
END;
$$;

-- Create function to check if user can upgrade to next tier
CREATE OR REPLACE FUNCTION public.can_upgrade_kyc_tier(user_id_param UUID, target_tier kyc_verification_tier)
RETURNS TABLE(
  can_upgrade BOOLEAN,
  missing_documents TEXT[],
  missing_info TEXT[]
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_record RECORD;
  tier_requirements RECORD;
  missing_docs TEXT[] := ARRAY[]::TEXT[];
  missing_info_arr TEXT[] := ARRAY[]::TEXT[];
  has_nin BOOLEAN := false;
  has_cac BOOLEAN := false;
  has_address BOOLEAN := false;
BEGIN
  -- Get user data
  SELECT * INTO user_record
  FROM public.users
  WHERE id = user_id_param;
  
  -- Get tier requirements
  SELECT * INTO tier_requirements
  FROM public.kyc_agent_tier_limits
  WHERE tier = target_tier;
  
  -- Check basic requirements (always needed)
  IF user_record.nin_number IS NULL OR user_record.nin_number = '' THEN
    missing_info_arr := array_append(missing_info_arr, 'NIN Number');
  END IF;
  
  -- Check if user has uploaded ID document
  SELECT EXISTS(
    SELECT 1 FROM public.user_documents 
    WHERE user_id = user_id_param 
    AND document_type IN ('id_card', 'nin_slip', 'drivers_license', 'passport', 'voters_card')
  ) INTO has_nin;
  
  IF NOT has_nin THEN
    missing_docs := array_append(missing_docs, 'Government ID (NIN Slip, Driver License, Passport, or Voter Card)');
  END IF;
  
  -- Check tier-specific requirements
  IF tier_requirements.requires_cac_documents THEN
    SELECT EXISTS(
      SELECT 1 FROM public.user_documents 
      WHERE user_id = user_id_param 
      AND document_type = 'cac_certificate'
    ) INTO has_cac;
    
    IF NOT has_cac THEN
      missing_docs := array_append(missing_docs, 'CAC Certificate');
    END IF;
  END IF;
  
  IF tier_requirements.requires_tin THEN
    IF user_record.tin_number IS NULL OR user_record.tin_number = '' THEN
      missing_info_arr := array_append(missing_info_arr, 'TIN Number');
    END IF;
  END IF;
  
  IF tier_requirements.requires_office_address THEN
    IF user_record.office_address IS NULL OR user_record.office_address = '' THEN
      missing_info_arr := array_append(missing_info_arr, 'Office Address');
    END IF;
    
    SELECT EXISTS(
      SELECT 1 FROM public.user_documents 
      WHERE user_id = user_id_param 
      AND document_type = 'proof_of_address'
    ) INTO has_address;
    
    IF NOT has_address THEN
      missing_docs := array_append(missing_docs, 'Proof of Office Address');
    END IF;
  END IF;
  
  -- Return result
  RETURN QUERY SELECT 
    (array_length(missing_docs, 1) IS NULL OR array_length(missing_docs, 1) = 0) AND 
    (array_length(missing_info_arr, 1) IS NULL OR array_length(missing_info_arr, 1) = 0),
    missing_docs,
    missing_info_arr;
END;
$$;

-- Create notification trigger for KYC tier upgrades
CREATE OR REPLACE FUNCTION public.notify_kyc_tier_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only notify if tier actually changed
  IF OLD.kyc_tier IS DISTINCT FROM NEW.kyc_tier THEN
    -- Insert notification record (can be processed by edge function)
    INSERT INTO public.admin_alert_logs (
      alert_type,
      message,
      meta
    ) VALUES (
      'kyc_tier_changed',
      'User KYC tier updated from ' || COALESCE(OLD.kyc_tier::text, 'null') || ' to ' || NEW.kyc_tier::text,
      jsonb_build_object(
        'user_id', NEW.id,
        'user_email', NEW.email,
        'previous_tier', OLD.kyc_tier,
        'new_tier', NEW.kyc_tier,
        'updated_at', now()
      )
    );
    
    -- Update timestamp
    NEW.kyc_tier_updated_at = now();
  END IF;
  
  RETURN NEW;
END;
$$;

-- Drop existing trigger if exists and create new one
DROP TRIGGER IF EXISTS trigger_kyc_tier_change ON public.users;
CREATE TRIGGER trigger_kyc_tier_change
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_kyc_tier_change();