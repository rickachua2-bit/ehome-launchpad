-- Enable RLS on tables that need it
ALTER TABLE public.otp_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.otp_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.smtp_settings ENABLE ROW LEVEL SECURITY;

-- OTP Settings policies (Super admin only)
CREATE POLICY "Super admins can manage OTP settings" ON public.otp_settings
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM user_roles ur
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin'
    AND ur.is_active = true
  )
) WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_roles ur
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin'
    AND ur.is_active = true
  )
);

-- OTP Verifications policies
CREATE POLICY "System can manage OTP verifications" ON public.otp_verifications
FOR ALL USING (true) WITH CHECK (true);

-- SMTP Settings policies (Super admin only)
CREATE POLICY "Super admins can manage SMTP settings" ON public.smtp_settings
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM user_roles ur
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin'
    AND ur.is_active = true
  )
) WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_roles ur
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin'
    AND ur.is_active = true
  )
);