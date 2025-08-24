-- Create smtp_settings table for email configuration
CREATE TABLE IF NOT EXISTS public.smtp_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  smtp_host text NOT NULL,
  smtp_port integer NOT NULL DEFAULT 587,
  encryption_type text NOT NULL DEFAULT 'TLS' CHECK (encryption_type IN ('TLS', 'SSL', 'NONE')),
  smtp_username text NOT NULL,
  smtp_password_encrypted text NOT NULL,
  from_email text NOT NULL,
  from_name text DEFAULT 'eHomes',
  is_enabled boolean DEFAULT false,
  use_default_supabase boolean DEFAULT true,
  test_email_status text CHECK (test_email_status IN ('success', 'failed')),
  test_email_sent_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on smtp_settings
ALTER TABLE public.smtp_settings ENABLE ROW LEVEL SECURITY;

-- Create policy for super admins to manage SMTP settings
CREATE POLICY "Super admins can manage SMTP settings"
ON public.smtp_settings
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin' 
    AND ur.is_active = true
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin' 
    AND ur.is_active = true
  )
);

-- Create trigger for updating updated_at
CREATE TRIGGER set_smtp_settings_updated_at
  BEFORE UPDATE ON public.smtp_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Insert default SMTP settings record
INSERT INTO public.smtp_settings (
  smtp_host,
  smtp_port,
  encryption_type,
  smtp_username,
  smtp_password_encrypted,
  from_email,
  from_name,
  is_enabled,
  use_default_supabase
) VALUES (
  'smtp.gmail.com',
  587,
  'TLS',
  'admin@ehomes.com',
  '',
  'noreply@ehomes.com',
  'eHomes',
  false,
  true
) ON CONFLICT DO NOTHING;