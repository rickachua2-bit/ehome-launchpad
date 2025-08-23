-- Add new admin roles to the existing app_role enum
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'finance_admin';
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'property_admin'; 
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'support_admin';
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'content_admin';

-- Create permissions enum
CREATE TYPE permission_type AS ENUM ('create', 'read', 'update', 'delete');

-- Create modules enum  
CREATE TYPE module_type AS ENUM (
  'users', 'agents', 'developers', 'properties', 'inspections', 
  'escrow', 'payments', 'wallets', 'commissions', 'disputes', 
  'contracts', 'subscriptions', 'settings', 'content', 'analytics',
  'notifications', 'logistics', 'insurance', 'marketplace'
);

-- Create role permissions table
CREATE TABLE public.role_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role app_role NOT NULL,
  module module_type NOT NULL,
  permission permission_type NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  UNIQUE(role, module, permission)
);

-- Enable RLS on role_permissions
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;

-- Create policy for role permissions (only super_admin can manage)
CREATE POLICY "Only super admin can manage role permissions"
ON public.role_permissions
FOR ALL
USING (public.is_super_admin());

-- Create admin audit log table
CREATE TABLE public.admin_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id uuid NOT NULL REFERENCES auth.users(id),
  admin_role app_role NOT NULL,
  action_type text NOT NULL,
  module_name text NOT NULL,
  target_id uuid,
  target_type text,
  action_details jsonb DEFAULT '{}',
  ip_address inet,
  user_agent text,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on audit log
ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;

-- Create policies for audit log
CREATE POLICY "Super admin can view all audit logs"
ON public.admin_audit_log
FOR SELECT
USING (public.is_super_admin());

CREATE POLICY "System can create audit logs"
ON public.admin_audit_log
FOR INSERT
WITH CHECK (true);

-- Insert default permissions for each role
INSERT INTO public.role_permissions (role, module, permission) VALUES
-- Super Admin (full access to everything)
('super_admin', 'users', 'create'),
('super_admin', 'users', 'read'),
('super_admin', 'users', 'update'),
('super_admin', 'users', 'delete'),
('super_admin', 'agents', 'create'),
('super_admin', 'agents', 'read'),
('super_admin', 'agents', 'update'),
('super_admin', 'agents', 'delete'),
('super_admin', 'developers', 'create'),
('super_admin', 'developers', 'read'),
('super_admin', 'developers', 'update'),
('super_admin', 'developers', 'delete'),
('super_admin', 'properties', 'create'),
('super_admin', 'properties', 'read'),
('super_admin', 'properties', 'update'),
('super_admin', 'properties', 'delete'),
('super_admin', 'inspections', 'create'),
('super_admin', 'inspections', 'read'),
('super_admin', 'inspections', 'update'),
('super_admin', 'inspections', 'delete'),
('super_admin', 'escrow', 'create'),
('super_admin', 'escrow', 'read'),
('super_admin', 'escrow', 'update'),
('super_admin', 'escrow', 'delete'),
('super_admin', 'payments', 'create'),
('super_admin', 'payments', 'read'),
('super_admin', 'payments', 'update'),
('super_admin', 'payments', 'delete'),
('super_admin', 'wallets', 'create'),
('super_admin', 'wallets', 'read'),
('super_admin', 'wallets', 'update'),
('super_admin', 'wallets', 'delete'),
('super_admin', 'commissions', 'create'),
('super_admin', 'commissions', 'read'),
('super_admin', 'commissions', 'update'),
('super_admin', 'commissions', 'delete'),
('super_admin', 'disputes', 'create'),
('super_admin', 'disputes', 'read'),
('super_admin', 'disputes', 'update'),
('super_admin', 'disputes', 'delete'),
('super_admin', 'contracts', 'create'),
('super_admin', 'contracts', 'read'),
('super_admin', 'contracts', 'update'),
('super_admin', 'contracts', 'delete'),
('super_admin', 'subscriptions', 'create'),
('super_admin', 'subscriptions', 'read'),
('super_admin', 'subscriptions', 'update'),
('super_admin', 'subscriptions', 'delete'),
('super_admin', 'settings', 'create'),
('super_admin', 'settings', 'read'),
('super_admin', 'settings', 'update'),
('super_admin', 'settings', 'delete'),
('super_admin', 'content', 'create'),
('super_admin', 'content', 'read'),
('super_admin', 'content', 'update'),
('super_admin', 'content', 'delete'),
('super_admin', 'analytics', 'create'),
('super_admin', 'analytics', 'read'),
('super_admin', 'analytics', 'update'),
('super_admin', 'analytics', 'delete'),
('super_admin', 'notifications', 'create'),
('super_admin', 'notifications', 'read'),
('super_admin', 'notifications', 'update'),
('super_admin', 'notifications', 'delete'),
('super_admin', 'logistics', 'create'),
('super_admin', 'logistics', 'read'),
('super_admin', 'logistics', 'update'),
('super_admin', 'logistics', 'delete'),
('super_admin', 'insurance', 'create'),
('super_admin', 'insurance', 'read'),
('super_admin', 'insurance', 'update'),
('super_admin', 'insurance', 'delete'),
('super_admin', 'marketplace', 'create'),
('super_admin', 'marketplace', 'read'),
('super_admin', 'marketplace', 'update'),
('super_admin', 'marketplace', 'delete'),

-- Finance Admin (financial operations only)
('finance_admin', 'payments', 'read'),
('finance_admin', 'payments', 'update'),
('finance_admin', 'escrow', 'read'),
('finance_admin', 'escrow', 'update'),
('finance_admin', 'wallets', 'read'),
('finance_admin', 'wallets', 'update'),
('finance_admin', 'commissions', 'read'),
('finance_admin', 'commissions', 'update'),
('finance_admin', 'contracts', 'read'),
('finance_admin', 'analytics', 'read'),
('finance_admin', 'users', 'read'),

-- Property Admin (property management only)
('property_admin', 'properties', 'read'),
('property_admin', 'properties', 'update'),
('property_admin', 'agents', 'read'),
('property_admin', 'agents', 'update'),
('property_admin', 'developers', 'read'),
('property_admin', 'developers', 'update'),
('property_admin', 'inspections', 'read'),
('property_admin', 'inspections', 'update'),
('property_admin', 'marketplace', 'read'),
('property_admin', 'marketplace', 'update'),
('property_admin', 'analytics', 'read'),

-- Support Admin (disputes and support)
('support_admin', 'disputes', 'read'),
('support_admin', 'disputes', 'update'),
('support_admin', 'contracts', 'read'),
('support_admin', 'notifications', 'create'),
('support_admin', 'notifications', 'read'),
('support_admin', 'notifications', 'update'),
('support_admin', 'users', 'read'),
('support_admin', 'agents', 'read'),
('support_admin', 'developers', 'read'),

-- Content Admin (content management only)
('content_admin', 'content', 'create'),
('content_admin', 'content', 'read'),
('content_admin', 'content', 'update'),
('content_admin', 'content', 'delete'),
('content_admin', 'analytics', 'read');

-- Create function to check if user has specific permission
CREATE OR REPLACE FUNCTION public.has_permission(_user_id uuid, _module module_type, _permission permission_type)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.role_permissions rp ON ur.role = rp.role
    WHERE ur.user_id = _user_id
      AND ur.is_active = true
      AND rp.module = _module
      AND rp.permission = _permission
  )
$$;

-- Create function to get user permissions
CREATE OR REPLACE FUNCTION public.get_user_permissions(_user_id uuid)
RETURNS TABLE(module module_type, permission permission_type)
LANGUAGE sql
STABLE SECURITY DEFINER
AS $$
  SELECT rp.module, rp.permission
  FROM public.user_roles ur
  JOIN public.role_permissions rp ON ur.role = rp.role
  WHERE ur.user_id = _user_id
    AND ur.is_active = true
$$;

-- Create function to log admin actions
CREATE OR REPLACE FUNCTION public.log_admin_action(
  _admin_user_id uuid,
  _action_type text,
  _module_name text,
  _target_id uuid DEFAULT NULL,
  _target_type text DEFAULT NULL,
  _action_details jsonb DEFAULT '{}'
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  admin_role app_role;
BEGIN
  -- Get admin role
  SELECT ur.role INTO admin_role
  FROM public.user_roles ur
  WHERE ur.user_id = _admin_user_id
    AND ur.is_active = true
  ORDER BY 
    CASE ur.role
      WHEN 'super_admin' THEN 1
      WHEN 'finance_admin' THEN 2
      WHEN 'property_admin' THEN 3
      WHEN 'support_admin' THEN 4
      WHEN 'content_admin' THEN 5
      ELSE 6
    END
  LIMIT 1;

  -- Insert audit log
  INSERT INTO public.admin_audit_log (
    admin_user_id,
    admin_role,
    action_type,
    module_name,
    target_id,
    target_type,
    action_details
  ) VALUES (
    _admin_user_id,
    admin_role,
    _action_type,
    _module_name,
    _target_id,
    _target_type,
    _action_details
  );
END;
$$;