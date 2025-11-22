-- Create utilities provider settings table
CREATE TABLE IF NOT EXISTS public.utilities_provider_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  active_provider TEXT NOT NULL DEFAULT 'payscribe' CHECK (active_provider IN ('payscribe', 'vtpass')),
  payscribe_enabled BOOLEAN DEFAULT true,
  vtpass_enabled BOOLEAN DEFAULT false,
  auto_failover BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.utilities_provider_settings ENABLE ROW LEVEL SECURITY;

-- Only super admins can view and modify provider settings
CREATE POLICY "Super admins can manage provider settings"
ON public.utilities_provider_settings
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_roles.user_id = auth.uid()
    AND user_roles.role = 'super_admin'
  )
);

-- Insert default settings
INSERT INTO public.utilities_provider_settings (active_provider, payscribe_enabled, vtpass_enabled)
VALUES ('payscribe', true, false)
ON CONFLICT DO NOTHING;

-- Create updated_at trigger
CREATE TRIGGER set_utilities_provider_settings_updated_at
BEFORE UPDATE ON public.utilities_provider_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();