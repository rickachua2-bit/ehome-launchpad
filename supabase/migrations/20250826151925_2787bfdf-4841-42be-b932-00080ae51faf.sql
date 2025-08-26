-- Create logistics_users table if it doesn't exist with Tier 1 defaults
CREATE TABLE IF NOT EXISTS public.logistics_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  tier INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'active',
  wallet_balance NUMERIC NOT NULL DEFAULT 0,
  vehicles_allowed INTEGER NOT NULL DEFAULT 2,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.logistics_users ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to insert their own profile row
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'logistics_users' 
      AND policyname = 'Allow insert for new users'
  ) THEN
    CREATE POLICY "Allow insert for new users"
    ON public.logistics_users
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- Optional: allow users to view/update their own row (non-blocking for signup)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'logistics_users' 
      AND policyname = 'Users can view their own logistics profile'
  ) THEN
    CREATE POLICY "Users can view their own logistics profile"
    ON public.logistics_users
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'logistics_users' 
      AND policyname = 'Users can update their own logistics profile'
  ) THEN
    CREATE POLICY "Users can update their own logistics profile"
    ON public.logistics_users
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- Trigger to keep updated_at fresh
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_logistics_users_updated_at ON public.logistics_users;
CREATE TRIGGER trg_logistics_users_updated_at
BEFORE UPDATE ON public.logistics_users
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- Auto-create logistics_users row after OTP verification (when users.is_verified switches to true)
CREATE OR REPLACE FUNCTION public.create_logistics_profile_after_verification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.is_verified = true AND COALESCE(OLD.is_verified, false) = false AND NEW.role = 'logistics_provider' THEN
    INSERT INTO public.logistics_users (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

-- Attach trigger to users table
DROP TRIGGER IF EXISTS trg_create_logistics_profile_after_verification ON public.users;
CREATE TRIGGER trg_create_logistics_profile_after_verification
AFTER UPDATE ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.create_logistics_profile_after_verification();

-- Relax validation for logistics providers at signup (Tier 1: no docs required)
-- Update validate_user_role_data function to not require fleet_size/vehicle_types for logistics_provider
CREATE OR REPLACE FUNCTION public.validate_user_role_data()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  -- Validate end_user fields
  IF NEW.role = 'end_user' THEN
    IF NEW.phone IS NULL OR NEW.preferred_location IS NULL THEN
      RAISE EXCEPTION 'Phone and preferred location are required for end users';
    END IF;
  END IF;
  
  -- Validate agent/developer fields  
  IF NEW.role = 'agent' OR NEW.role = 'developer' THEN
    IF NEW.company_name IS NULL OR NEW.phone IS NULL THEN
      RAISE EXCEPTION 'Company name and phone are required for agents/developers';
    END IF;
  END IF;
  
  -- Validate vendor fields
  IF NEW.role = 'vendor' THEN
    IF NEW.company_name IS NULL OR NEW.business_type IS NULL OR NEW.phone IS NULL THEN
      RAISE EXCEPTION 'Company name, business type and phone are required for vendors';
    END IF;
  END IF;
  
  -- Relaxed validation for logistics providers (Tier 1 signup)
  IF NEW.role = 'logistics_provider' THEN
    -- Only phone is required at signup (docs and fleet details are optional until upgrade)
    IF NEW.phone IS NULL THEN
      RAISE EXCEPTION 'Phone is required for logistics providers';
    END IF;
  END IF;
  
  -- Admin fields (none required here)
  IF NEW.role = 'admin' OR NEW.role = 'super_admin' THEN
    NULL;
  END IF;
  
  RETURN NEW;
END;
$$;
