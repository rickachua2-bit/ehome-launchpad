-- Create default Super Admin user
-- First, insert into auth.users (this will be handled via Supabase Auth)
-- We'll create a profiles entry and user_roles entry for the super admin

-- Insert default super admin profile
INSERT INTO public.profiles (
  user_id,
  full_name,
  phone,
  primary_role,
  is_verified,
  is_active
) VALUES (
  '00000000-0000-0000-0000-000000000001'::uuid,
  'Super Administrator',
  '+234-800-000-0001',
  'super_admin',
  true,
  true
) ON CONFLICT (user_id) DO NOTHING;

-- Insert default super admin role
INSERT INTO public.user_roles (
  user_id,
  role,
  is_active
) VALUES (
  '00000000-0000-0000-0000-000000000001'::uuid,
  'super_admin',
  true
) ON CONFLICT (user_id, role) DO NOTHING;

-- Create super admin settings table for enhanced security
CREATE TABLE IF NOT EXISTS public.super_admin_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  session_timeout_minutes integer NOT NULL DEFAULT 30,
  require_2fa boolean NOT NULL DEFAULT false,
  allowed_ip_addresses text[],
  last_password_change timestamp with time zone DEFAULT now(),
  password_reset_required boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS on super admin settings
ALTER TABLE public.super_admin_settings ENABLE ROW LEVEL SECURITY;

-- Create policy for super admin settings
CREATE POLICY "Super admins can manage their own settings"
ON public.super_admin_settings
FOR ALL
USING (user_id IN (
  SELECT profiles.user_id 
  FROM public.profiles 
  JOIN public.user_roles ON profiles.user_id = user_roles.user_id 
  WHERE user_roles.role = 'super_admin' 
  AND user_roles.is_active = true
  AND profiles.user_id = auth.uid()
))
WITH CHECK (user_id IN (
  SELECT profiles.user_id 
  FROM public.profiles 
  JOIN public.user_roles ON profiles.user_id = user_roles.user_id 
  WHERE user_roles.role = 'super_admin' 
  AND user_roles.is_active = true
  AND profiles.user_id = auth.uid()
));

-- Insert default settings for super admin
INSERT INTO public.super_admin_settings (
  user_id,
  session_timeout_minutes,
  require_2fa,
  password_reset_required
) VALUES (
  '00000000-0000-0000-0000-000000000001'::uuid,
  30,
  false,
  false
) ON CONFLICT (user_id) DO NOTHING;

-- Create super admin session logs table
CREATE TABLE IF NOT EXISTS public.super_admin_session_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  login_time timestamp with time zone NOT NULL DEFAULT now(),
  logout_time timestamp with time zone,
  ip_address inet,
  user_agent text,
  session_duration_minutes integer,
  logout_reason text DEFAULT 'manual',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on session logs
ALTER TABLE public.super_admin_session_logs ENABLE ROW LEVEL SECURITY;

-- Create policy for session logs
CREATE POLICY "Super admins can view their own session logs"
ON public.super_admin_session_logs
FOR SELECT
USING (user_id IN (
  SELECT profiles.user_id 
  FROM public.profiles 
  JOIN public.user_roles ON profiles.user_id = user_roles.user_id 
  WHERE user_roles.role = 'super_admin' 
  AND user_roles.is_active = true
  AND profiles.user_id = auth.uid()
));

CREATE POLICY "System can create session logs"
ON public.super_admin_session_logs
FOR INSERT
WITH CHECK (true);

CREATE POLICY "System can update session logs"
ON public.super_admin_session_logs
FOR UPDATE
USING (true);