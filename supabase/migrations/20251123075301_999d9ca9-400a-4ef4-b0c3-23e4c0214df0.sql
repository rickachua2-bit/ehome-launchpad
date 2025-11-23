-- Add email column to otp_verifications table to support OTP verification before user creation
ALTER TABLE public.otp_verifications 
ADD COLUMN IF NOT EXISTS email TEXT;

-- Create index for faster email lookups
CREATE INDEX IF NOT EXISTS idx_otp_verifications_email ON public.otp_verifications(email);

-- Update constraint to allow either user_id OR email (not both required)
-- Drop the old constraint if it exists
ALTER TABLE public.otp_verifications 
DROP CONSTRAINT IF EXISTS otp_verifications_user_id_check;

-- Add check to ensure at least one identifier exists
ALTER TABLE public.otp_verifications 
ADD CONSTRAINT otp_verifications_identifier_check 
CHECK (user_id IS NOT NULL OR email IS NOT NULL);