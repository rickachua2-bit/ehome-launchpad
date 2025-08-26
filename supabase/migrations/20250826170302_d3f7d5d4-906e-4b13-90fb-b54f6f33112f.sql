-- Relax logistics provider validation and ensure auto-profile creation defaults and policies

-- 1) Ensure defaults on logistics_users columns
ALTER TABLE public.logistics_users
  ALTER COLUMN tier SET DEFAULT 1,
  ALTER COLUMN status SET DEFAULT 'active',
  ALTER COLUMN wallet_balance SET DEFAULT 0,
  ALTER COLUMN vehicles_allowed SET DEFAULT 2,
  ALTER COLUMN created_at SET DEFAULT now();

-- 2) Ensure RLS is enabled
ALTER TABLE public.logistics_users ENABLE ROW LEVEL SECURITY;

-- 3) Ensure unique constraint on user_id to avoid duplicates
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_schema = 'public'
      AND table_name = 'logistics_users'
      AND constraint_type = 'UNIQUE'
      AND constraint_name = 'logistics_users_user_id_key'
  ) THEN
    ALTER TABLE public.logistics_users
    ADD CONSTRAINT logistics_users_user_id_key UNIQUE (user_id);
  END IF;
END $$;

-- 4) Create insert policy for authenticated users if missing
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'logistics_users'
      AND policyname = 'Allow logistics user insert'
  ) THEN
    EXECUTE $$
      CREATE POLICY "Allow logistics user insert"
      ON public.logistics_users
      FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = user_id);
    $$;
  END IF;
END $$;

-- 5) Relax validation: Do not require phone/docs at Tier 1 for logistics providers
CREATE OR REPLACE FUNCTION public.validate_user_role_data()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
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
    -- Do not block signup due to missing docs or phone at Tier 1
    -- All documents (CAC, Business Permit, Vehicle Papers) are optional until upgrade
    -- Phone can be completed later in profile
    NULL;
  END IF;
  
  -- Admin fields (none required here)
  IF NEW.role = 'admin' OR NEW.role = 'super_admin' THEN
    NULL;
  END IF;
  
  RETURN NEW;
END;
$function$;
