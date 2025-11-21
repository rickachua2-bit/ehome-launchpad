-- Ensure profiles.role has a safe default so auth user creation triggers don't fail
ALTER TABLE public.profiles
  ALTER COLUMN role SET DEFAULT 'end_user';

-- Backfill any existing null roles just in case (should be none)
UPDATE public.profiles
SET role = 'end_user'
WHERE role IS NULL;