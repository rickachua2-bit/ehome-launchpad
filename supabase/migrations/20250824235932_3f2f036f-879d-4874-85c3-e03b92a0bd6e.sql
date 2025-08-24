-- Fix recursive RLS policy on public.users causing infinite recursion
BEGIN;

-- Ensure RLS is enabled (no-op if already enabled)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Replace recursive policy with role-check function
DROP POLICY IF EXISTS "Super admins can manage all users" ON public.users;

CREATE POLICY "Super admins can manage all users"
ON public.users
FOR ALL
USING (public.is_super_admin())
WITH CHECK (public.is_super_admin());

COMMIT;