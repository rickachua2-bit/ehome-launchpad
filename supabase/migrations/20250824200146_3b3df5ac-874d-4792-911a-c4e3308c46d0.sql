-- Make otp_verifications.user_id nullable to support pre-signup OTPs
ALTER TABLE public.otp_verifications
ALTER COLUMN user_id DROP NOT NULL;

-- Ensure at least one of user_id or email is present
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 
    FROM pg_constraint 
    WHERE conname = 'otp_verifications_user_or_email_present'
  ) THEN
    ALTER TABLE public.otp_verifications
    ADD CONSTRAINT otp_verifications_user_or_email_present
    CHECK (user_id IS NOT NULL OR (email IS NOT NULL AND email <> ''));
  END IF;
END $$;

-- Set sensible defaults if not already present
ALTER TABLE public.otp_verifications
  ALTER COLUMN attempts SET DEFAULT 0,
  ALTER COLUMN max_attempts SET DEFAULT 5;

-- Add used column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'otp_verifications' AND column_name = 'used') THEN
    ALTER TABLE public.otp_verifications ADD COLUMN used boolean DEFAULT false;
  END IF;
END $$;

-- Helpful index for verification lookups
CREATE INDEX IF NOT EXISTS idx_otp_verifications_email_purpose ON public.otp_verifications (email, purpose) WHERE used = false;