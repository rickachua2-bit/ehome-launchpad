-- Fix RLS policies for public.users with correct syntax
BEGIN;

-- Enable RLS (no-op if already enabled)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Drop conflicting/legacy policies
DROP POLICY IF EXISTS "Users can view their own profile" ON public.users;
DROP POLICY IF EXISTS "Allow user registration" ON public.users;
DROP POLICY IF EXISTS "Super admins can manage all users" ON public.users;
DROP POLICY IF EXISTS "allow_user_insert" ON public.users;
DROP POLICY IF EXISTS "allow_self_access" ON public.users;
DROP POLICY IF EXISTS "allow_admin_access" ON public.users;

-- 1) Allow inserts during signup (no recursion and safe for signup flow)
CREATE POLICY "allow_user_insert"
ON public.users
FOR INSERT
WITH CHECK (true);

-- 2) Self access for read (no recursion)
CREATE POLICY "allow_self_select"
ON public.users
FOR SELECT
USING (id = auth.uid());

-- 3) Self access for update (no recursion)
CREATE POLICY "allow_self_update"
ON public.users
FOR UPDATE
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- 4) Self access for delete (no recursion)
CREATE POLICY "allow_self_delete"
ON public.users
FOR DELETE
USING (id = auth.uid());

-- 5) Admin override using existing role helper (no self-reference)
CREATE POLICY "allow_admin_access"
ON public.users
FOR ALL
USING (public.is_super_admin())
WITH CHECK (public.is_super_admin());

COMMIT;