-- First, let's check what constraint exists and alter it to allow super_admin
-- Update the role column constraint to allow super_admin
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check 
CHECK (role IN ('end_user', 'agent', 'vendor', 'logistics_provider', 'admin', 'super_admin', 'sub_admin', 'finance_admin', 'property_admin', 'support_admin', 'content_admin', 'developer'));

-- Now insert default super admin profile
INSERT INTO public.profiles (
  user_id,
  full_name,
  phone,
  role,
  primary_role,
  is_verified,
  is_active
) VALUES (
  '00000000-0000-0000-0000-000000000001'::uuid,
  'Super Administrator',
  '+234-800-000-0001',
  'super_admin',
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
  user_id uuid NOT NULL,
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
USING (user_id = auth.uid() AND EXISTS (
  SELECT 1 FROM public.user_roles 
  WHERE user_roles.user_id = auth.uid() 
  AND user_roles.role = 'super_admin' 
  AND user_roles.is_active = true
))
WITH CHECK (user_id = auth.uid() AND EXISTS (
  SELECT 1 FROM public.user_roles 
  WHERE user_roles.user_id = auth.uid() 
  AND user_roles.role = 'super_admin' 
  AND user_roles.is_active = true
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