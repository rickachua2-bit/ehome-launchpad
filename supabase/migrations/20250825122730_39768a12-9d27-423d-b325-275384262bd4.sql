-- Fix foreign key constraint issue in user_verification_status table
-- The issue is that the trigger is trying to insert before the transaction is committed

-- First, let's check if there are any orphaned records and clean them up
DELETE FROM user_verification_status 
WHERE user_id NOT IN (SELECT id FROM users);

-- Update the foreign key constraint to be DEFERRABLE INITIALLY DEFERRED
-- This allows the constraint check to happen at the end of the transaction
ALTER TABLE user_verification_status 
DROP CONSTRAINT IF EXISTS user_verification_status_user_id_fkey;

ALTER TABLE user_verification_status 
ADD CONSTRAINT user_verification_status_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES users(id) 
DEFERRABLE INITIALLY DEFERRED 
ON DELETE CASCADE;

-- Also update the trigger to handle the timing better
CREATE OR REPLACE FUNCTION public.initialize_verification_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Create verification status record for users who need document verification
  -- Use a deferred constraint so this can be inserted in the same transaction
  IF NEW.requires_documents = true THEN
    INSERT INTO public.user_verification_status (user_id, verification_status)
    VALUES (NEW.id, 'pending')
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$function$;