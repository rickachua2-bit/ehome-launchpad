-- Harden RLS for public.users: block client INSERTs, allow self-access and admin read/write (no insert)
BEGIN;

-- Ensure RLS is enabled
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Drop legacy/conflicting policies
DROP POLICY IF EXISTS "allow_user_insert" ON public.users;
DROP POLICY IF EXISTS "allow_self_select" ON public.users;
DROP POLICY IF EXISTS "allow_self_update" ON public.users;
DROP POLICY IF EXISTS "allow_self_delete" ON public.users;
DROP POLICY IF EXISTS "allow_admin_access" ON public.users;
DROP POLICY IF EXISTS "self_access" ON public.users;

-- Strict: no public INSERT policy (inserts must go through service role edge functions)
-- Self-access policies
CREATE POLICY "self_access_select"
ON public.users
FOR SELECT
USING (id = auth.uid());

CREATE POLICY "self_access_update"
ON public.users
FOR UPDATE
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

CREATE POLICY "self_access_delete"
ON public.users
FOR DELETE
USING (id = auth.uid());

-- Admin override for read/write except INSERT
CREATE POLICY "admin_read_write_no_insert"
ON public.users
FOR SELECT
USING (public.is_super_admin());

CREATE POLICY "admin_update_delete"
ON public.users
FOR UPDATE
USING (public.is_super_admin())
WITH CHECK (public.is_super_admin());

CREATE POLICY "admin_delete"
ON public.users
FOR DELETE
USING (public.is_super_admin());

COMMIT;