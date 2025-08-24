-- Create OTP settings table for admin configuration
CREATE TABLE IF NOT EXISTS public.otp_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  signup_enabled BOOLEAN DEFAULT true,
  login_enabled BOOLEAN DEFAULT false,
  password_reset_enabled BOOLEAN DEFAULT true,
  wallet_funding_enabled BOOLEAN DEFAULT true,
  fund_transfer_enabled BOOLEAN DEFAULT true,
  withdrawals_enabled BOOLEAN DEFAULT true,
  property_transactions_enabled BOOLEAN DEFAULT true,
  otp_expiry_minutes INTEGER DEFAULT 10,
  max_attempts INTEGER DEFAULT 5,
  resend_cooldown_seconds INTEGER DEFAULT 60,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Insert default OTP settings
INSERT INTO public.otp_settings (
  signup_enabled, login_enabled, password_reset_enabled,
  wallet_funding_enabled, fund_transfer_enabled, withdrawals_enabled,
  property_transactions_enabled, otp_expiry_minutes, max_attempts, resend_cooldown_seconds
) VALUES (
  true, false, true, true, true, true, true, 10, 5, 60
) ON CONFLICT DO NOTHING;

-- Create OTP verifications table to store OTP codes
CREATE TABLE IF NOT EXISTS public.otp_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  otp_code TEXT NOT NULL,
  purpose TEXT NOT NULL, -- 'signup', 'login', 'password_reset', 'wallet_funding', etc.
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  is_used BOOLEAN DEFAULT false,
  attempts INTEGER DEFAULT 0,
  max_attempts INTEGER DEFAULT 5,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on OTP tables
ALTER TABLE public.otp_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.otp_verifications ENABLE ROW LEVEL SECURITY;

-- RLS policies for OTP settings (super admins only)
CREATE POLICY "Super admins can manage OTP settings" ON public.otp_settings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'super_admin' 
      AND is_active = true
    )
  );

-- RLS policies for OTP verifications
CREATE POLICY "System can manage OTP verifications" ON public.otp_verifications
  FOR ALL USING (true)
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_otp_verifications_email_purpose ON public.otp_verifications(email, purpose);
CREATE INDEX IF NOT EXISTS idx_otp_verifications_expires_at ON public.otp_verifications(expires_at);
CREATE INDEX IF NOT EXISTS idx_otp_verifications_user_id ON public.otp_verifications(user_id);

-- Create function to clean up expired OTP codes
CREATE OR REPLACE FUNCTION public.cleanup_expired_otps()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM public.otp_verifications 
  WHERE expires_at < now() OR is_used = true;
END;
$$;