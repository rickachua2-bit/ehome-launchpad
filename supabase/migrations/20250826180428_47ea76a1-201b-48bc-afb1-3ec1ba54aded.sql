-- Ensure complete RLS policies for logistics_users table for Tier 1 signup flow

-- Drop existing policies to recreate them properly
DROP POLICY IF EXISTS "Allow logistics user insert" ON public.logistics_users;
DROP POLICY IF EXISTS "Users can view their own logistics profile" ON public.logistics_users;
DROP POLICY IF EXISTS "Users can update their own logistics profile" ON public.logistics_users;
DROP POLICY IF EXISTS "Allow insert for new users" ON public.logistics_users;

-- Enable RLS on logistics_users table
ALTER TABLE public.logistics_users ENABLE ROW LEVEL SECURITY;

-- Create comprehensive RLS policy for logistics users to manage their own records
CREATE POLICY "Allow logistics user self-access"
ON public.logistics_users
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Ensure the trigger function for auto-creating logistics profiles is working
CREATE OR REPLACE FUNCTION public.create_logistics_profile_after_verification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.is_verified = true AND COALESCE(OLD.is_verified, false) = false AND NEW.role = 'logistics_provider' THEN
    INSERT INTO public.logistics_users (user_id, tier, status, wallet_balance, vehicles_allowed)
    VALUES (NEW.id, 1, 'active', 0, 2)
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

-- Ensure the trigger is attached to users table
DROP TRIGGER IF EXISTS trg_create_logistics_profile_after_verification ON public.users;
CREATE TRIGGER trg_create_logistics_profile_after_verification
AFTER UPDATE ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.create_logistics_profile_after_verification();

-- Test the RLS policies by trying to access logistics_users as authenticated user
-- This will validate that the policies work correctly for self-access