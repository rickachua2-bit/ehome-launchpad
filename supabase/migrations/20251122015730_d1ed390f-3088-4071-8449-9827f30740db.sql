-- Create notification settings table for admin control
CREATE TABLE IF NOT EXISTS public.notification_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT UNIQUE NOT NULL,
  setting_value TEXT NOT NULL,
  setting_type TEXT NOT NULL DEFAULT 'text', -- 'text', 'boolean', 'number', 'json'
  description TEXT,
  category TEXT NOT NULL DEFAULT 'general', -- 'agent', 'verification', 'message', 'general'
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.notification_settings ENABLE ROW LEVEL SECURITY;

-- Admin can do everything
CREATE POLICY "Admins can manage notification settings"
  ON public.notification_settings
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = auth.uid()
      AND users.role IN ('super_admin', 'admin')
    )
  );

-- Everyone can read
CREATE POLICY "Everyone can view notification settings"
  ON public.notification_settings
  FOR SELECT
  TO authenticated
  USING (true);

-- Insert default notification settings
INSERT INTO public.notification_settings (setting_key, setting_value, setting_type, description, category) VALUES
  ('agent_verification_reminder_enabled', 'true', 'boolean', 'Enable automated verification reminder emails to unverified agents', 'verification'),
  ('agent_verification_reminder_days', '1', 'number', 'Minimum days since registration before sending verification reminders', 'verification'),
  ('agent_verification_reminder_frequency', 'daily', 'text', 'How often to send verification reminders (daily, weekly)', 'verification'),
  
  ('agent_message_notification_enabled', 'true', 'boolean', 'Enable instant email notifications when agents receive messages', 'message'),
  ('agent_message_notification_delay', '0', 'number', 'Delay in minutes before sending message notification (0 for instant)', 'message'),
  ('agent_message_batch_notifications', 'false', 'boolean', 'Batch multiple messages into one notification', 'message'),
  
  ('notification_from_name', 'eHomes Platform', 'text', 'Display name for notification emails', 'general'),
  ('notification_reply_to', 'support@ehomesng.com', 'text', 'Reply-to email address for notifications', 'general'),
  ('notification_test_mode', 'false', 'boolean', 'Enable test mode (notifications only sent to admins)', 'general')
ON CONFLICT (setting_key) DO NOTHING;

-- Create notification logs table for tracking
CREATE TABLE IF NOT EXISTS public.notification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_type TEXT NOT NULL, -- 'verification_reminder', 'message_alert', etc.
  recipient_email TEXT NOT NULL,
  recipient_id UUID REFERENCES public.users(id),
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'sent', 'failed'
  sent_at TIMESTAMPTZ,
  failed_at TIMESTAMPTZ,
  error_message TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.notification_logs ENABLE ROW LEVEL SECURITY;

-- Admins can view all logs
CREATE POLICY "Admins can view all notification logs"
  ON public.notification_logs
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = auth.uid()
      AND users.role IN ('super_admin', 'admin')
    )
  );

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_notification_logs_type ON public.notification_logs(notification_type);
CREATE INDEX IF NOT EXISTS idx_notification_logs_recipient ON public.notification_logs(recipient_id);
CREATE INDEX IF NOT EXISTS idx_notification_logs_created_at ON public.notification_logs(created_at DESC);

-- Create updated_at trigger for notification_settings
CREATE OR REPLACE FUNCTION update_notification_settings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER notification_settings_updated_at
  BEFORE UPDATE ON public.notification_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_notification_settings_updated_at();