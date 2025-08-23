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

-- Create function to check if user has specific permission
CREATE OR REPLACE FUNCTION public.has_permission(_user_id uuid, _module module_type, _permission permission_type)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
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
SET search_path = public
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
SET search_path = public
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