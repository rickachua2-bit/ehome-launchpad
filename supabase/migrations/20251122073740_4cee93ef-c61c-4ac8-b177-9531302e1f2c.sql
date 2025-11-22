-- Create OTP verified sessions tracking table
CREATE TABLE IF NOT EXISTS public.otp_verified_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  session_id TEXT NOT NULL,
  verified_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '24 hours'),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.otp_verified_sessions ENABLE ROW LEVEL SECURITY;

-- Users can only view their own verified sessions
CREATE POLICY "Users can view own verified sessions"
ON public.otp_verified_sessions
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own verified sessions
CREATE POLICY "Users can insert own verified sessions"
ON public.otp_verified_sessions
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create index for faster lookups
CREATE INDEX idx_otp_verified_sessions_user_session 
ON public.otp_verified_sessions(user_id, session_id);

-- Create index for cleanup of expired sessions
CREATE INDEX idx_otp_verified_sessions_expires 
ON public.otp_verified_sessions(expires_at);

-- Function to clean up expired OTP sessions
CREATE OR REPLACE FUNCTION public.cleanup_expired_otp_sessions()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.otp_verified_sessions
  WHERE expires_at < now();
END;
$$;