-- Create function to auto-create logistics provider profile on signup
CREATE OR REPLACE FUNCTION public.create_logistics_provider_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only create logistics provider profile for logistics_provider role
  IF NEW.role = 'logistics_provider' THEN
    -- Insert into logistics_providers table
    INSERT INTO public.logistics_providers (
      user_id,
      company_name,
      government_id_type,
      government_id_number,
      address,
      phone,
      current_tier,
      status,
      vehicles_allowed,
      wallet_balance,
      created_at,
      updated_at
    ) VALUES (
      NEW.id,
      NEW.company_name,
      NEW.government_id_type,
      NEW.government_id_number,
      NEW.address,
      NEW.phone,
      1, -- Tier 1
      'active', -- Active status
      2, -- 2 vehicles allowed for Tier 1
      0, -- Initial wallet balance
      now(),
      now()
    );

    -- Also ensure KYC tier record is created
    INSERT INTO public.logistics_provider_kyc_tiers (
      provider_id,
      current_tier,
      tier_1_approved_at,
      updated_at
    ) 
    SELECT 
      lp.id,
      1,
      now(),
      now()
    FROM public.logistics_providers lp 
    WHERE lp.user_id = NEW.id
    ON CONFLICT (provider_id) DO NOTHING;

  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger to auto-create logistics provider profile after user creation
DROP TRIGGER IF EXISTS on_logistics_provider_user_created ON public.profiles;
CREATE TRIGGER on_logistics_provider_user_created
  AFTER INSERT ON public.profiles
  FOR EACH ROW 
  WHEN (NEW.role = 'logistics_provider')
  EXECUTE FUNCTION public.create_logistics_provider_profile();

-- Add missing columns to profiles table for logistics provider data
DO $$
BEGIN
  -- Add columns if they don't exist
  BEGIN
    ALTER TABLE public.profiles ADD COLUMN company_name text;
  EXCEPTION WHEN duplicate_column THEN
    -- Column already exists, do nothing
  END;

  BEGIN
    ALTER TABLE public.profiles ADD COLUMN government_id_type text;
  EXCEPTION WHEN duplicate_column THEN
    -- Column already exists, do nothing
  END;

  BEGIN
    ALTER TABLE public.profiles ADD COLUMN government_id_number text;
  EXCEPTION WHEN duplicate_column THEN
    -- Column already exists, do nothing
  END;

  BEGIN
    ALTER TABLE public.profiles ADD COLUMN address text;
  EXCEPTION WHEN duplicate_column THEN
    -- Column already exists, do nothing
  END;

  BEGIN
    ALTER TABLE public.profiles ADD COLUMN role text;
  EXCEPTION WHEN duplicate_column THEN
    -- Column already exists, do nothing
  END;
END
$$;