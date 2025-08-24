-- Create custom users table to replace Supabase Auth
CREATE TABLE public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'agent', 'developer', 'vendor', 'logistics', 'admin', 'super_admin')),
  is_verified BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create OTP codes table for custom OTP system
CREATE TABLE public.otp_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  otp_code TEXT NOT NULL,
  purpose TEXT NOT NULL CHECK (purpose IN ('signup', 'login', 'password_reset', 'wallet_funding', 'fund_transfer', 'withdrawals', 'property_transactions')),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  attempts INTEGER DEFAULT 0,
  max_attempts INTEGER DEFAULT 5,
  is_used BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create user sessions table for custom session management
CREATE TABLE public.user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  session_token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  last_accessed_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create password reset tokens table
CREATE TABLE public.password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  is_used BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create custom auth settings table
CREATE TABLE public.custom_auth_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  signup_otp_enabled BOOLEAN DEFAULT true,
  login_otp_enabled BOOLEAN DEFAULT true,
  password_reset_otp_enabled BOOLEAN DEFAULT true,
  wallet_funding_otp_enabled BOOLEAN DEFAULT true,
  fund_transfer_otp_enabled BOOLEAN DEFAULT true,
  withdrawals_otp_enabled BOOLEAN DEFAULT true,
  property_transactions_otp_enabled BOOLEAN DEFAULT true,
  otp_expiry_minutes INTEGER DEFAULT 10,
  max_otp_attempts INTEGER DEFAULT 5,
  session_expiry_days INTEGER DEFAULT 30,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Insert default auth settings
INSERT INTO public.custom_auth_settings DEFAULT VALUES;

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.otp_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.password_reset_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_auth_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view their own profile" ON public.users
  FOR SELECT USING (id = auth.uid()::text::uuid OR id IN (
    SELECT user_id FROM public.user_sessions WHERE session_token = current_setting('app.session_token', true)
  ));

CREATE POLICY "Super admins can manage all users" ON public.users
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users u 
      JOIN public.user_sessions s ON u.id = s.user_id 
      WHERE s.session_token = current_setting('app.session_token', true) 
      AND u.role = 'super_admin'
    )
  );

CREATE POLICY "Allow user registration" ON public.users
  FOR INSERT WITH CHECK (true);

-- RLS Policies for otp_codes table
CREATE POLICY "Users can view their own OTP codes" ON public.otp_codes
  FOR SELECT USING (
    user_id IN (
      SELECT user_id FROM public.user_sessions WHERE session_token = current_setting('app.session_token', true)
    ) OR email IN (
      SELECT email FROM public.users WHERE id IN (
        SELECT user_id FROM public.user_sessions WHERE session_token = current_setting('app.session_token', true)
      )
    )
  );

CREATE POLICY "System can manage OTP codes" ON public.otp_codes
  FOR ALL USING (true) WITH CHECK (true);

-- RLS Policies for user_sessions table  
CREATE POLICY "Users can view their own sessions" ON public.user_sessions
  FOR SELECT USING (session_token = current_setting('app.session_token', true));

CREATE POLICY "System can manage sessions" ON public.user_sessions
  FOR ALL USING (true) WITH CHECK (true);

-- RLS Policies for password_reset_tokens table
CREATE POLICY "System can manage password reset tokens" ON public.password_reset_tokens
  FOR ALL USING (true) WITH CHECK (true);

-- RLS Policies for custom_auth_settings table
CREATE POLICY "Super admins can manage auth settings" ON public.custom_auth_settings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users u 
      JOIN public.user_sessions s ON u.id = s.user_id 
      WHERE s.session_token = current_setting('app.session_token', true) 
      AND u.role = 'super_admin'
    )
  );

CREATE POLICY "Everyone can view auth settings" ON public.custom_auth_settings
  FOR SELECT USING (true);

-- Create indexes for performance
CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_role ON public.users(role);
CREATE INDEX idx_otp_codes_email_purpose ON public.otp_codes(email, purpose);
CREATE INDEX idx_otp_codes_expires_at ON public.otp_codes(expires_at);
CREATE INDEX idx_user_sessions_token ON public.user_sessions(session_token);
CREATE INDEX idx_user_sessions_expires_at ON public.user_sessions(expires_at);
CREATE INDEX idx_password_reset_tokens_token ON public.password_reset_tokens(token);

-- Function to clean up expired OTP codes
CREATE OR REPLACE FUNCTION cleanup_expired_otp_codes()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM public.otp_codes WHERE expires_at < now();
END;
$$;

-- Function to clean up expired sessions
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM public.user_sessions WHERE expires_at < now();
END;
$$;

-- Function to generate session token
CREATE OR REPLACE FUNCTION generate_session_token()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN encode(gen_random_bytes(32), 'hex');
END;
$$;

-- Function to hash password (placeholder - will be implemented in frontend)
CREATE OR REPLACE FUNCTION hash_password(password text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- This is a placeholder - actual hashing will be done in the frontend
  -- using bcrypt or similar secure hashing algorithm
  RETURN password;
END;
$$;

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_custom_auth_settings_updated_at
  BEFORE UPDATE ON public.custom_auth_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();