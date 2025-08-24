-- Update custom authentication settings to enable OTP for all purposes
INSERT INTO public.custom_auth_settings (
  id,
  signup_otp_enabled,
  login_otp_enabled,
  password_reset_otp_enabled,
  wallet_funding_otp_enabled,
  fund_transfer_otp_enabled,
  withdrawals_otp_enabled,
  property_transactions_otp_enabled,
  otp_expiry_minutes,
  max_otp_attempts,
  session_expiry_days
) VALUES (
  gen_random_uuid(),
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  10,
  5,
  30
) ON CONFLICT (id) DO UPDATE SET
  signup_otp_enabled = EXCLUDED.signup_otp_enabled,
  login_otp_enabled = EXCLUDED.login_otp_enabled,
  password_reset_otp_enabled = EXCLUDED.password_reset_otp_enabled,
  wallet_funding_otp_enabled = EXCLUDED.wallet_funding_otp_enabled,
  fund_transfer_otp_enabled = EXCLUDED.fund_transfer_otp_enabled,
  withdrawals_otp_enabled = EXCLUDED.withdrawals_otp_enabled,
  property_transactions_otp_enabled = EXCLUDED.property_transactions_otp_enabled,
  updated_at = now();

-- Create OTP settings table for email configuration
CREATE TABLE IF NOT EXISTS public.otp_settings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  setting_key text NOT NULL UNIQUE,
  setting_value text NOT NULL,
  description text,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Insert default OTP settings
INSERT INTO public.otp_settings (setting_key, setting_value, description, is_active) VALUES
  ('signup_otp_enabled', 'true', 'Enable OTP for user signup', true),
  ('login_otp_enabled', 'true', 'Enable OTP for user login', true),
  ('password_reset_otp_enabled', 'true', 'Enable OTP for password reset', true),
  ('wallet_funding_otp_enabled', 'true', 'Enable OTP for wallet funding', true),
  ('otp_expiry_minutes', '10', 'OTP expiry time in minutes', true),
  ('max_otp_attempts', '5', 'Maximum OTP verification attempts', true)
ON CONFLICT (setting_key) DO UPDATE SET
  setting_value = EXCLUDED.setting_value,
  updated_at = now();

-- Enable RLS on otp_settings table
ALTER TABLE public.otp_settings ENABLE ROW LEVEL SECURITY;

-- Create policy for OTP settings access
CREATE POLICY "Everyone can view OTP settings" 
  ON public.otp_settings 
  FOR SELECT 
  USING (is_active = true);

CREATE POLICY "Super admins can manage OTP settings" 
  ON public.otp_settings 
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id::text = auth.uid()::text 
      AND u.role = 'super_admin'
      AND u.is_active = true
    )
  );

-- Update user roles to include new role options
DO $$
BEGIN
  -- Check if the enum type exists and update it
  IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    -- Add new enum values if they don't exist
    IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'end_user' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'user_role')) THEN
      ALTER TYPE user_role ADD VALUE 'end_user';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'logistics_provider' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'user_role')) THEN
      ALTER TYPE user_role ADD VALUE 'logistics_provider';
    END IF;
  ELSE
    -- Create the enum if it doesn't exist
    CREATE TYPE user_role AS ENUM ('super_admin', 'admin', 'end_user', 'agent', 'developer', 'vendor', 'logistics_provider');
  END IF;
END $$;