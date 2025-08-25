-- Create Smart Legal Notifications System

-- Create notification types enum
CREATE TYPE notification_priority AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE notification_delivery_status AS ENUM ('pending', 'sent', 'delivered', 'failed', 'read');

-- Create smart legal notifications table
CREATE TABLE IF NOT EXISTS public.smart_legal_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  notification_type TEXT NOT NULL, -- 'document_expiry', 'transaction_alert', 'verification_nudge', 'service_status', 'custom'
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  detailed_message TEXT,
  priority notification_priority DEFAULT 'medium',
  category TEXT NOT NULL, -- 'legal_reminder', 'transaction_alert', 'service_update', 'verification_required'
  
  -- Reference data
  related_entity_type TEXT, -- 'property', 'contract', 'legal_request', 'service'
  related_entity_id UUID,
  
  -- Scheduling and delivery
  scheduled_for TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ,
  delivery_channels TEXT[] DEFAULT ARRAY['in_app'], -- 'in_app', 'email', 'sms'
  
  -- Status tracking
  status notification_delivery_status DEFAULT 'pending',
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMPTZ,
  dismissed_at TIMESTAMPTZ,
  
  -- Metadata
  action_required BOOLEAN DEFAULT false,
  action_url TEXT,
  action_text TEXT,
  metadata JSONB DEFAULT '{}',
  
  -- Admin controls
  created_by UUID, -- Admin who created custom notifications
  is_system_generated BOOLEAN DEFAULT true,
  template_id UUID,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create notification templates table for reusable templates
CREATE TABLE IF NOT EXISTS public.legal_notification_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  notification_type TEXT NOT NULL,
  title_template TEXT NOT NULL,
  message_template TEXT NOT NULL,
  detailed_message_template TEXT,
  priority notification_priority DEFAULT 'medium',
  
  -- Delivery settings
  default_channels TEXT[] DEFAULT ARRAY['in_app'],
  action_required BOOLEAN DEFAULT false,
  action_text_template TEXT,
  action_url_template TEXT,
  
  -- Scheduling
  trigger_conditions JSONB DEFAULT '{}', -- Conditions when this template should be used
  schedule_offset_days INTEGER DEFAULT 0, -- Days before/after trigger event
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  created_by UUID NOT NULL,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create notification delivery log
CREATE TABLE IF NOT EXISTS public.notification_delivery_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id UUID NOT NULL REFERENCES public.smart_legal_notifications(id) ON DELETE CASCADE,
  delivery_channel TEXT NOT NULL,
  delivery_status notification_delivery_status NOT NULL,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  delivered_at TIMESTAMPTZ,
  failure_reason TEXT,
  provider_response JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create user notification preferences
CREATE TABLE IF NOT EXISTS public.user_legal_notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  
  -- Channel preferences
  in_app_enabled BOOLEAN DEFAULT true,
  email_enabled BOOLEAN DEFAULT true,
  sms_enabled BOOLEAN DEFAULT false,
  
  -- Category preferences
  document_expiry_enabled BOOLEAN DEFAULT true,
  transaction_alerts_enabled BOOLEAN DEFAULT true,
  verification_nudges_enabled BOOLEAN DEFAULT true,
  service_updates_enabled BOOLEAN DEFAULT true,
  
  -- Timing preferences
  reminder_days_before_expiry INTEGER DEFAULT 30,
  quiet_hours_start TIME DEFAULT '22:00',
  quiet_hours_end TIME DEFAULT '08:00',
  timezone TEXT DEFAULT 'Africa/Lagos',
  
  -- Contact info
  preferred_email TEXT,
  preferred_phone TEXT,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_smart_legal_notifications_user_id ON public.smart_legal_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_smart_legal_notifications_scheduled_for ON public.smart_legal_notifications(scheduled_for);
CREATE INDEX IF NOT EXISTS idx_smart_legal_notifications_status ON public.smart_legal_notifications(status);
CREATE INDEX IF NOT EXISTS idx_smart_legal_notifications_type ON public.smart_legal_notifications(notification_type);
CREATE INDEX IF NOT EXISTS idx_smart_legal_notifications_category ON public.smart_legal_notifications(category);
CREATE INDEX IF NOT EXISTS idx_smart_legal_notifications_priority ON public.smart_legal_notifications(priority);

CREATE INDEX IF NOT EXISTS idx_notification_delivery_log_notification_id ON public.notification_delivery_log(notification_id);
CREATE INDEX IF NOT EXISTS idx_notification_delivery_log_channel ON public.notification_delivery_log(delivery_channel);

-- Enable RLS
ALTER TABLE public.smart_legal_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_notification_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_delivery_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_legal_notification_preferences ENABLE ROW LEVEL SECURITY;

-- RLS Policies for smart_legal_notifications
CREATE POLICY "Users can view their own legal notifications"
  ON public.smart_legal_notifications
  FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can update their own legal notifications"
  ON public.smart_legal_notifications
  FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "System can create legal notifications"
  ON public.smart_legal_notifications
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can manage all legal notifications"
  ON public.smart_legal_notifications
  FOR ALL
  USING (EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role IN ('super_admin', 'admin')
      AND ur.is_active = true
  ));

-- RLS Policies for notification templates
CREATE POLICY "Admins can manage notification templates"
  ON public.legal_notification_templates
  FOR ALL
  USING (EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role IN ('super_admin', 'admin')
      AND ur.is_active = true
  ));

CREATE POLICY "Everyone can view active templates"
  ON public.legal_notification_templates
  FOR SELECT
  USING (is_active = true);

-- RLS Policies for delivery log
CREATE POLICY "Users can view delivery logs for their notifications"
  ON public.notification_delivery_log
  FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.smart_legal_notifications sln
    WHERE sln.id = notification_delivery_log.notification_id
      AND sln.user_id = auth.uid()
  ));

CREATE POLICY "System can manage delivery logs"
  ON public.notification_delivery_log
  FOR ALL
  WITH CHECK (true);

-- RLS Policies for user preferences
CREATE POLICY "Users can manage their own notification preferences"
  ON public.user_legal_notification_preferences
  FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Insert default notification templates
INSERT INTO public.legal_notification_templates (
  name, category, notification_type, title_template, message_template, 
  detailed_message_template, priority, default_channels, action_required,
  action_text_template, trigger_conditions, schedule_offset_days, created_by
) VALUES 
(
  'Tenancy Agreement Expiry', 'legal_reminder', 'document_expiry',
  'Tenancy Agreement Expiring Soon', 
  'Your Tenancy Agreement will expire in {{days_remaining}} days. Renew now to avoid disputes.',
  'Your tenancy agreement for {{property_address}} is set to expire on {{expiry_date}}. To ensure continuous occupancy and avoid legal disputes, we recommend starting the renewal process now.',
  'high', ARRAY['in_app', 'email'], true,
  'Renew Agreement',
  '{"document_type": "tenancy_agreement", "trigger_event": "expiry_approaching"}',
  -30,
  (SELECT id FROM auth.users WHERE email = 'system@ehomes.ng' LIMIT 1)
),
(
  'Insurance Policy Expiry', 'legal_reminder', 'document_expiry',
  'Insurance Policy Expires Soon',
  'Your Insurance Policy expires in {{days_remaining}} days. Renew to stay covered.',
  'Your property insurance policy for {{property_address}} expires on {{expiry_date}}. Renewing your policy ensures continuous coverage and protection for your investment.',
  'medium', ARRAY['in_app', 'email'], true,
  'Renew Policy',
  '{"document_type": "insurance_policy", "trigger_event": "expiry_approaching"}',
  -15,
  (SELECT id FROM auth.users WHERE email = 'system@ehomes.ng' LIMIT 1)
),
(
  'Document Verification Required', 'verification_required', 'verification_nudge',
  'Document Verification Recommended',
  'Before proceeding with this transaction, we recommend document verification for your protection.',
  'For your security and legal protection, we strongly recommend verifying all property documents before making any payments or commitments. Our legal team can verify authenticity and legal compliance.',
  'high', ARRAY['in_app'], true,
  'Verify Documents',
  '{"trigger_event": "property_transaction_initiated"}',
  0,
  (SELECT id FROM auth.users WHERE email = 'system@ehomes.ng' LIMIT 1)
),
(
  'Legal Service Completed', 'service_update', 'service_status',
  'Legal Service Completed',
  'Your {{service_type}} has been completed. Download your documents now.',
  'Great news! Your {{service_type}} request has been completed by our legal team. Your documents are now ready for download and use.',
  'medium', ARRAY['in_app', 'email'], true,
  'Download Documents',
  '{"trigger_event": "legal_service_completed"}',
  0,
  (SELECT id FROM auth.users WHERE email = 'system@ehomes.ng' LIMIT 1)
),
(
  'Fraudulent Document Alert', 'transaction_alert', 'verification_nudge',
  'URGENT: Potential Document Issue Detected',
  'Our verification detected potential issues with the documents. Do not proceed with payment.',
  'CRITICAL ALERT: Our legal verification system has flagged potential authenticity issues with the provided documents. For your protection, we strongly advise against proceeding with any payments until these issues are resolved.',
  'critical', ARRAY['in_app', 'email', 'sms'], true,
  'Contact Support',
  '{"trigger_event": "fraud_detected"}',
  0,
  (SELECT id FROM auth.users WHERE email = 'system@ehomes.ng' LIMIT 1)
);

-- Create function to create smart notification
CREATE OR REPLACE FUNCTION public.create_smart_legal_notification(
  p_user_id UUID,
  p_notification_type TEXT,
  p_title TEXT,
  p_message TEXT,
  p_category TEXT DEFAULT 'legal_reminder',
  p_priority notification_priority DEFAULT 'medium',
  p_related_entity_type TEXT DEFAULT NULL,
  p_related_entity_id UUID DEFAULT NULL,
  p_scheduled_for TIMESTAMPTZ DEFAULT now(),
  p_action_required BOOLEAN DEFAULT false,
  p_action_url TEXT DEFAULT NULL,
  p_action_text TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  notification_id UUID;
  user_prefs RECORD;
BEGIN
  -- Get user preferences
  SELECT * INTO user_prefs
  FROM public.user_legal_notification_preferences
  WHERE user_id = p_user_id;
  
  -- Create default preferences if none exist
  IF user_prefs IS NULL THEN
    INSERT INTO public.user_legal_notification_preferences (user_id)
    VALUES (p_user_id);
    
    SELECT * INTO user_prefs
    FROM public.user_legal_notification_preferences
    WHERE user_id = p_user_id;
  END IF;
  
  -- Check if user has enabled this category
  IF NOT (
    (p_category = 'legal_reminder' AND user_prefs.document_expiry_enabled) OR
    (p_category = 'transaction_alert' AND user_prefs.transaction_alerts_enabled) OR
    (p_category = 'verification_required' AND user_prefs.verification_nudges_enabled) OR
    (p_category = 'service_update' AND user_prefs.service_updates_enabled)
  ) THEN
    RETURN NULL; -- User has disabled this category
  END IF;
  
  -- Create notification
  INSERT INTO public.smart_legal_notifications (
    user_id, notification_type, title, message, category, priority,
    related_entity_type, related_entity_id, scheduled_for,
    action_required, action_url, action_text, metadata
  ) VALUES (
    p_user_id, p_notification_type, p_title, p_message, p_category, p_priority,
    p_related_entity_type, p_related_entity_id, p_scheduled_for,
    p_action_required, p_action_url, p_action_text, p_metadata
  )
  RETURNING id INTO notification_id;
  
  RETURN notification_id;
END;
$$;

-- Create function to process scheduled notifications
CREATE OR REPLACE FUNCTION public.process_scheduled_legal_notifications()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  processed_count INTEGER := 0;
  notification_record RECORD;
BEGIN
  -- Process pending notifications that are due
  FOR notification_record IN
    SELECT * FROM public.smart_legal_notifications
    WHERE status = 'pending'
      AND scheduled_for <= now()
      AND (expires_at IS NULL OR expires_at > now())
    ORDER BY priority DESC, scheduled_for ASC
    LIMIT 100 -- Process in batches
  LOOP
    -- Update status to sent
    UPDATE public.smart_legal_notifications
    SET status = 'sent', updated_at = now()
    WHERE id = notification_record.id;
    
    -- Log delivery attempt
    INSERT INTO public.notification_delivery_log (
      notification_id, delivery_channel, delivery_status
    ) VALUES (
      notification_record.id, 'in_app', 'delivered'
    );
    
    processed_count := processed_count + 1;
  END LOOP;
  
  RETURN processed_count;
END;
$$;