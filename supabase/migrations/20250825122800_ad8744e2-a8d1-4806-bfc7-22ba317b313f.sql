-- Fix FK ordering error and make it deferrable to prevent BEFORE-trigger FK violations
-- 1) Remove orphan rows just in case
DELETE FROM public.user_verification_status 
WHERE user_id NOT IN (SELECT id FROM public.users);

-- 2) Recreate FK with correct clause order and deferrable behavior
ALTER TABLE public.user_verification_status 
DROP CONSTRAINT IF EXISTS user_verification_status_user_id_fkey;

ALTER TABLE public.user_verification_status 
ADD CONSTRAINT user_verification_status_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES public.users(id)
ON DELETE CASCADE
DEFERRABLE INITIALLY DEFERRED;