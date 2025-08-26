-- Relax logistics provider validation and ensure auto-profile creation

-- 1) Ensure defaults on logistics_users columns (re-run to be safe)
ALTER TABLE public.logistics_users
  ALTER COLUMN tier SET DEFAULT 1,
  ALTER COLUMN status SET DEFAULT 'active',
  ALTER COLUMN wallet_balance SET DEFAULT 0,
  ALTER COLUMN vehicles_allowed SET DEFAULT 2,
  ALTER COLUMN created_at SET DEFAULT now();

-- 2) Ensure unique constraint on user_id to avoid duplicates
ALTER TABLE public.logistics_users
ADD CONSTRAINT logistics_users_user_id_key UNIQUE (user_id);

-- 3) Drop the existing "Allow insert for new users" policy
DROP POLICY IF EXISTS "Allow insert for new users" ON public.logistics_users;

-- 4) Create new insert policy for logistics users
CREATE POLICY "Allow logistics user insert"
ON public.logistics_users
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- 5) Relax validation: Remove phone requirement for logistics providers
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
    -- No requirements at signup - everything is optional for Tier 1
    -- Documents and details can be added later for tier upgrades
    NULL;
  END IF;
  
  -- Admin fields (none required here)
  IF NEW.role = 'admin' OR NEW.role = 'super_admin' THEN
    NULL;
  END IF;
  
  RETURN NEW;
END;
$function$;