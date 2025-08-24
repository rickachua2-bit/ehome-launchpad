-- Insert default custom authentication settings for role-based OTP system
INSERT INTO public.custom_auth_settings (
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

-- Create test users for each role (if they don't exist)
DO $$
BEGIN
  -- Create end_user test account
  IF NOT EXISTS (SELECT 1 FROM public.users WHERE email = 'user@ehomes.ng') THEN
    INSERT INTO public.users (
      name,
      email,
      password_hash,
      role,
      is_verified,
      is_active
    ) VALUES (
      'Test End User',
      'user@ehomes.ng',
      '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LEb5XpvpW8Q8z8.MG', -- bcrypt hash for "test123456"
      'end_user',
      true,
      true
    );
    RAISE NOTICE 'Created test end user: user@ehomes.ng with password: test123456';
  END IF;

  -- Create agent test account
  IF NOT EXISTS (SELECT 1 FROM public.users WHERE email = 'agent@ehomes.ng') THEN
    INSERT INTO public.users (
      name,
      email,
      password_hash,
      role,
      is_verified,
      is_active
    ) VALUES (
      'Test Agent',
      'agent@ehomes.ng',
      '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LEb5XpvpW8Q8z8.MG', -- bcrypt hash for "test123456"
      'agent',
      true,
      true
    );
    RAISE NOTICE 'Created test agent: agent@ehomes.ng with password: test123456';
  END IF;

  -- Create vendor test account
  IF NOT EXISTS (SELECT 1 FROM public.users WHERE email = 'vendor@ehomes.ng') THEN
    INSERT INTO public.users (
      name,
      email,
      password_hash,
      role,
      is_verified,
      is_active
    ) VALUES (
      'Test Vendor',
      'vendor@ehomes.ng',
      '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LEb5XpvpW8Q8z8.MG', -- bcrypt hash for "test123456"
      'vendor',
      true,
      true
    );
    RAISE NOTICE 'Created test vendor: vendor@ehomes.ng with password: test123456';
  END IF;

  -- Create logistics_provider test account
  IF NOT EXISTS (SELECT 1 FROM public.users WHERE email = 'logistics@ehomes.ng') THEN
    INSERT INTO public.users (
      name,
      email,
      password_hash,
      role,
      is_verified,
      is_active
    ) VALUES (
      'Test Logistics Provider',
      'logistics@ehomes.ng',
      '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LEb5XpvpW8Q8z8.MG', -- bcrypt hash for "test123456"
      'logistics_provider',
      true,
      true
    );
    RAISE NOTICE 'Created test logistics provider: logistics@ehomes.ng with password: test123456';
  END IF;
END $$;