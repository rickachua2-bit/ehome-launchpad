-- Enable RLS on logistics_users
ALTER TABLE public.logistics_users ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid duplicates
DROP POLICY IF EXISTS "Allow logistics users self-access - select" ON public.logistics_users;
DROP POLICY IF EXISTS "Allow logistics users self-access - insert" ON public.logistics_users;
DROP POLICY IF EXISTS "Allow logistics users self-access - update" ON public.logistics_users;

-- Create SELECT policy
CREATE POLICY "Allow logistics users self-access - select"
ON public.logistics_users
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Create INSERT policy
CREATE POLICY "Allow logistics users self-access - insert"
ON public.logistics_users
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Create UPDATE policy
CREATE POLICY "Allow logistics users self-access - update"
ON public.logistics_users
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
