-- Add dual-mode email provider support

-- 1. Add primary email provider selection to smtp_settings
ALTER TABLE smtp_settings 
ADD COLUMN primary_provider TEXT NOT NULL DEFAULT 'smtp' CHECK (primary_provider IN ('smtp', 'resend'));

-- 2. Add encrypted Resend API key storage
ALTER TABLE smtp_settings
ADD COLUMN resend_api_key_encrypted TEXT;

-- 3. Add provider configuration status
ALTER TABLE smtp_settings
ADD COLUMN smtp_status TEXT DEFAULT 'active' CHECK (smtp_status IN ('active', 'failed', 'testing'));

ALTER TABLE smtp_settings
ADD COLUMN resend_status TEXT DEFAULT 'inactive' CHECK (resend_status IN ('active', 'inactive', 'failed', 'testing'));

-- 4. Update email_delivery_logs to track provider used and fallback
ALTER TABLE email_delivery_logs
ADD COLUMN provider_used TEXT NOT NULL DEFAULT 'smtp' CHECK (provider_used IN ('smtp', 'resend'));

ALTER TABLE email_delivery_logs
ADD COLUMN fallback_used BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE email_delivery_logs
ADD COLUMN attempt_details JSONB DEFAULT '{}';

-- 5. Create email provider settings table for global configuration
CREATE TABLE email_provider_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  primary_provider TEXT NOT NULL DEFAULT 'smtp' CHECK (primary_provider IN ('smtp', 'resend')),
  enable_fallback BOOLEAN NOT NULL DEFAULT true,
  fallback_delay_seconds INTEGER NOT NULL DEFAULT 0,
  max_retry_attempts INTEGER NOT NULL DEFAULT 3,
  priority_order JSONB NOT NULL DEFAULT '["smtp", "resend"]',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- Insert default settings
INSERT INTO email_provider_settings (primary_provider, enable_fallback, priority_order)
VALUES ('smtp', true, '["smtp", "resend"]');

-- 6. Create email provider status tracking
CREATE TABLE email_provider_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_name TEXT NOT NULL CHECK (provider_name IN ('smtp', 'resend')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'failed', 'testing', 'maintenance')),
  last_success_at TIMESTAMP WITH TIME ZONE,
  last_failure_at TIMESTAMP WITH TIME ZONE,
  failure_count INTEGER NOT NULL DEFAULT 0,
  success_count INTEGER NOT NULL DEFAULT 0,
  total_sent INTEGER NOT NULL DEFAULT 0,
  average_response_time_ms INTEGER DEFAULT 0,
  last_error_message TEXT,
  configuration_valid BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(provider_name)
);

-- Insert initial status records
INSERT INTO email_provider_status (provider_name, status) 
VALUES 
  ('smtp', 'inactive'),
  ('resend', 'inactive');

-- 7. Add RLS policies for new tables
ALTER TABLE email_provider_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_provider_status ENABLE ROW LEVEL SECURITY;

-- Super admins can manage email provider settings
CREATE POLICY "Super admins can manage email provider settings" ON email_provider_settings
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin' 
    AND ur.is_active = true
  )
);

-- Super admins can view email provider status
CREATE POLICY "Super admins can view email provider status" ON email_provider_status
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin' 
    AND ur.is_active = true
  )
);

-- System can update email provider status
CREATE POLICY "System can update email provider status" ON email_provider_status
FOR ALL USING (true);

-- 8. Create function to update provider status
CREATE OR REPLACE FUNCTION update_email_provider_status(
  p_provider_name TEXT,
  p_success BOOLEAN,
  p_error_message TEXT DEFAULT NULL,
  p_response_time_ms INTEGER DEFAULT NULL
) RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO email_provider_status (provider_name, status, last_success_at, last_failure_at, failure_count, success_count, total_sent, last_error_message, average_response_time_ms)
  VALUES (p_provider_name, 
          CASE WHEN p_success THEN 'active' ELSE 'failed' END,
          CASE WHEN p_success THEN now() ELSE NULL END,
          CASE WHEN NOT p_success THEN now() ELSE NULL END,
          CASE WHEN NOT p_success THEN 1 ELSE 0 END,
          CASE WHEN p_success THEN 1 ELSE 0 END,
          1,
          p_error_message,
          COALESCE(p_response_time_ms, 0))
  ON CONFLICT (provider_name) DO UPDATE SET
    status = CASE WHEN p_success THEN 'active' ELSE 'failed' END,
    last_success_at = CASE WHEN p_success THEN now() ELSE email_provider_status.last_success_at END,
    last_failure_at = CASE WHEN NOT p_success THEN now() ELSE email_provider_status.last_failure_at END,
    failure_count = CASE WHEN NOT p_success THEN email_provider_status.failure_count + 1 ELSE email_provider_status.failure_count END,
    success_count = CASE WHEN p_success THEN email_provider_status.success_count + 1 ELSE email_provider_status.success_count END,
    total_sent = email_provider_status.total_sent + 1,
    last_error_message = COALESCE(p_error_message, email_provider_status.last_error_message),
    average_response_time_ms = CASE 
      WHEN p_response_time_ms IS NOT NULL THEN 
        (email_provider_status.average_response_time_ms + p_response_time_ms) / 2
      ELSE email_provider_status.average_response_time_ms 
    END,
    updated_at = now();
END;
$$;

-- 9. Add trigger to update timestamps
CREATE TRIGGER update_email_provider_settings_updated_at
  BEFORE UPDATE ON email_provider_settings
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER update_email_provider_status_updated_at
  BEFORE UPDATE ON email_provider_status
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();