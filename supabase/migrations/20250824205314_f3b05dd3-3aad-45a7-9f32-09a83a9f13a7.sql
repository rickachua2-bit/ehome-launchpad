-- Fix RLS disabled errors by enabling RLS on tables that don't have it
-- Check and enable RLS on any public tables that might be missing it

-- Enable RLS on admin_alert_logs if not already enabled
DO $$
BEGIN
    IF NOT (SELECT schemaname = 'public' AND tablename = 'admin_alert_logs' AND rowsecurity = true 
           FROM pg_tables WHERE schemaname = 'public' AND tablename = 'admin_alert_logs') THEN
        ALTER TABLE public.admin_alert_logs ENABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- Enable RLS on admin_report_logs if not already enabled
DO $$
BEGIN
    IF NOT (SELECT schemaname = 'public' AND tablename = 'admin_report_logs' AND rowsecurity = true 
           FROM pg_tables WHERE schemaname = 'public' AND tablename = 'admin_report_logs') THEN
        ALTER TABLE public.admin_report_logs ENABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- Enable RLS on admin_report_settings if not already enabled
DO $$
BEGIN
    IF NOT (SELECT schemaname = 'public' AND tablename = 'admin_report_settings' AND rowsecurity = true 
           FROM pg_tables WHERE schemaname = 'public' AND tablename = 'admin_report_settings') THEN
        ALTER TABLE public.admin_report_settings ENABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- Fix function search paths for the new functions I created
CREATE OR REPLACE FUNCTION public.update_verification_requirements()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Set requires_documents based on role
  IF NEW.role IN ('agent', 'developer', 'vendor', 'logistics_provider') THEN
    NEW.requires_documents := true;
    NEW.verification_status := 'documents_required';
  ELSE
    NEW.requires_documents := false;
    NEW.verification_status := 'approved'; -- End users and admins don't need document verification
    NEW.is_verified := true;
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.initialize_verification_status()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Create verification status record for users who need document verification
  IF NEW.requires_documents = true THEN
    INSERT INTO public.user_verification_status (user_id, verification_status)
    VALUES (NEW.id, 'pending')
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_required_documents_by_role(user_role TEXT)
RETURNS TEXT[] 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  CASE user_role
    WHEN 'agent', 'developer' THEN
      RETURN ARRAY['cac_certificate', 'id_card'];
    WHEN 'vendor' THEN
      RETURN ARRAY['cac_certificate', 'business_permit'];
    WHEN 'logistics_provider' THEN
      RETURN ARRAY['cac_certificate', 'vehicle_papers'];
    ELSE
      RETURN ARRAY[]::TEXT[];
  END CASE;
END;
$$;

-- Create basic RLS policies for admin tables to secure them
CREATE POLICY "Super admins can manage admin alert logs"
ON public.admin_alert_logs
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin'::app_role 
    AND ur.is_active = true
  )
);

CREATE POLICY "Super admins can manage admin report logs"
ON public.admin_report_logs
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin'::app_role 
    AND ur.is_active = true
  )
);

CREATE POLICY "Super admins can manage admin report settings"
ON public.admin_report_settings
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin'::app_role 
    AND ur.is_active = true
  )
);