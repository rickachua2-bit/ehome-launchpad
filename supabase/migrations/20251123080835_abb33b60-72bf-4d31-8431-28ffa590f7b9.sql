-- Create table for admin settings
CREATE TABLE IF NOT EXISTS public.admin_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT NOT NULL UNIQUE,
  setting_value JSONB NOT NULL,
  setting_category TEXT NOT NULL,
  is_encrypted BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.admin_settings ENABLE ROW LEVEL SECURITY;

-- Only super_admin and admin can read settings
CREATE POLICY "Admins can view settings"
  ON public.admin_settings
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = auth.uid()
      AND users.role IN ('super_admin', 'admin')
    )
  );

-- Only super_admin and admin can update settings
CREATE POLICY "Admins can update settings"
  ON public.admin_settings
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = auth.uid()
      AND users.role IN ('super_admin', 'admin')
    )
  );

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_admin_settings_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for auto-updating timestamps
CREATE TRIGGER update_admin_settings_timestamp
  BEFORE UPDATE ON public.admin_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_admin_settings_timestamp();

-- Insert default settings
INSERT INTO public.admin_settings (setting_key, setting_value, setting_category) VALUES
  ('paystack_test_keys', '{"publicKey": "", "secretKey": ""}', 'api_keys'),
  ('paystack_live_keys', '{"publicKey": "", "secretKey": ""}', 'api_keys'),
  ('payment_mode', '"test"', 'api_keys'),
  ('app_name', '"eHomes Super App"', 'general'),
  ('maintenance_mode', 'false', 'general'),
  ('new_user_registration', 'true', 'general'),
  ('platform_commission', '5', 'finance'),
  ('service_fee', '500', 'finance'),
  ('auto_release_escrow', 'true', 'finance')
ON CONFLICT (setting_key) DO NOTHING;