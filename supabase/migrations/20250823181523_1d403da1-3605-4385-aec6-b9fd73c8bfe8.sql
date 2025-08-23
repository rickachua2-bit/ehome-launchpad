-- Create app roles enum
CREATE TYPE public.app_role AS ENUM ('super_admin', 'sub_admin', 'admin', 'agent', 'developer', 'vendor', 'logistics_provider', 'end_user');

-- Create user roles table
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    created_by UUID REFERENCES auth.users(id),
    is_active BOOLEAN DEFAULT true,
    UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check user roles without RLS recursion
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
      AND is_active = true
  )
$$;

-- Function to get current user role
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS app_role
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT role 
  FROM public.user_roles 
  WHERE user_id = auth.uid() 
    AND is_active = true 
  ORDER BY 
    CASE role
      WHEN 'super_admin' THEN 1
      WHEN 'sub_admin' THEN 2
      WHEN 'admin' THEN 3
      ELSE 4
    END
  LIMIT 1
$$;

-- Function to check if current user is super admin
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT public.has_role(auth.uid(), 'super_admin')
$$;

-- RLS Policies for user_roles table
CREATE POLICY "Super admins can manage all roles"
ON public.user_roles
FOR ALL
USING (public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
USING (user_id = auth.uid());

-- Update profiles table to work with new role system
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS primary_role app_role DEFAULT 'end_user',
ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP WITH TIME ZONE;

-- Function to sync primary role with user_roles
CREATE OR REPLACE FUNCTION public.sync_primary_role()
RETURNS TRIGGER
LANGUAGE PLPGSQL
SECURITY DEFINER
AS $$
BEGIN
  -- Update primary role in profiles when user_roles changes
  UPDATE public.profiles 
  SET primary_role = (
    SELECT role 
    FROM public.user_roles 
    WHERE user_id = NEW.user_id 
      AND is_active = true 
    ORDER BY 
      CASE role
        WHEN 'super_admin' THEN 1
        WHEN 'sub_admin' THEN 2
        WHEN 'admin' THEN 3
        ELSE 4
      END
    LIMIT 1
  )
  WHERE user_id = NEW.user_id;
  
  RETURN NEW;
END;
$$;

-- Trigger to sync primary role
CREATE TRIGGER sync_primary_role_trigger
  AFTER INSERT OR UPDATE ON public.user_roles
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_primary_role();