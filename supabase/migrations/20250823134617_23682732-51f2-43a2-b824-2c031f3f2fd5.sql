-- Insert default commission settings if missing
INSERT INTO public.inspection_settings (setting_key, setting_value, description)
VALUES 
  ('platform_commission_type', 'percentage', 'Commission type: percentage or flat'),
  ('platform_commission_flat_amount', '0', 'Flat commission amount in NGN'),
  ('platform_commission_rate', '0.10', 'Default platform commission rate (decimal)')
ON CONFLICT (setting_key) DO NOTHING;