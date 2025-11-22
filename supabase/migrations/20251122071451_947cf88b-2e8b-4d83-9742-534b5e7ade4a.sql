-- Clean up and restructure OTP table
-- First, delete all existing OTP records (they're likely expired anyway)
TRUNCATE TABLE public.otp_verifications;

-- Rename purpose column to otp_type
ALTER TABLE public.otp_verifications RENAME COLUMN purpose TO otp_type;

-- Add verified column (consolidate from used/is_used)
ALTER TABLE public.otp_verifications ADD COLUMN IF NOT EXISTS verified BOOLEAN DEFAULT false;

-- Add verified_at column
ALTER TABLE public.otp_verifications ADD COLUMN IF NOT EXISTS verified_at TIMESTAMP WITH TIME ZONE;

-- Add metadata column
ALTER TABLE public.otp_verifications ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;

-- Drop old columns if they exist
ALTER TABLE public.otp_verifications DROP COLUMN IF EXISTS is_used;
ALTER TABLE public.otp_verifications DROP COLUMN IF EXISTS used;
ALTER TABLE public.otp_verifications DROP COLUMN IF EXISTS email;
ALTER TABLE public.otp_verifications DROP COLUMN IF EXISTS updated_at;

-- Now add the constraint since table is clean
ALTER TABLE public.otp_verifications 
ADD CONSTRAINT valid_otp_type CHECK (otp_type IN ('login', 'wallet_access', 'property_submission', 'marketplace_purchase', 'withdrawal'));

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_otp_user_type ON public.otp_verifications(user_id, otp_type, verified);
CREATE INDEX IF NOT EXISTS idx_otp_expires ON public.otp_verifications(expires_at);

-- Enable RLS
ALTER TABLE public.otp_verifications ENABLE ROW LEVEL SECURITY;

-- Drop and recreate policies
DROP POLICY IF EXISTS "Users can view their own OTP records" ON public.otp_verifications;
DROP POLICY IF EXISTS "Users can insert their own OTP records" ON public.otp_verifications;
DROP POLICY IF EXISTS "Users can update their own OTP records" ON public.otp_verifications;

CREATE POLICY "Users can view their own OTP records"
  ON public.otp_verifications
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own OTP records"
  ON public.otp_verifications
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own OTP records"
  ON public.otp_verifications
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Function to clean up expired OTPs
CREATE OR REPLACE FUNCTION public.cleanup_expired_otps()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.otp_verifications
  WHERE expires_at < NOW() - INTERVAL '1 hour';
END;
$$;

-- Create OTP activity log table
CREATE TABLE IF NOT EXISTS public.otp_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  otp_type TEXT NOT NULL,
  action TEXT NOT NULL,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'::jsonb,
  CONSTRAINT valid_action CHECK (action IN ('generated', 'verified', 'failed', 'expired'))
);

-- Create index for activity log
CREATE INDEX IF NOT EXISTS idx_otp_activity_user ON public.otp_activity_log(user_id, created_at DESC);

-- Enable RLS on activity log
ALTER TABLE public.otp_activity_log ENABLE ROW LEVEL SECURITY;

-- RLS Policy for activity log
DROP POLICY IF EXISTS "Users can view their own OTP activity" ON public.otp_activity_log;
CREATE POLICY "Users can view their own OTP activity"
  ON public.otp_activity_log
  FOR SELECT
  USING (auth.uid() = user_id);