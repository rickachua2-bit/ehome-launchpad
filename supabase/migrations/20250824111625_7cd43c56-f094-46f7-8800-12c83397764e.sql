-- Create fraud alerts table for legal services
CREATE TABLE public.fraud_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  legal_request_id uuid NOT NULL REFERENCES public.legal_services_requests(id) ON DELETE CASCADE,
  alert_type text NOT NULL DEFAULT 'fraud_detected',
  severity_level text NOT NULL DEFAULT 'high', -- low, medium, high, critical
  fraud_category text NOT NULL, -- fraudulent_document, invalid_document, suspicious_activity
  description text NOT NULL,
  flagged_by uuid REFERENCES auth.users(id),
  flagged_at timestamp with time zone DEFAULT now(),
  status text NOT NULL DEFAULT 'open', -- open, under_review, escalated, resolved, dismissed
  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamp with time zone,
  resolution_notes text,
  action_taken text, -- refund_issued, user_warned, account_suspended, reported_to_authorities
  email_sent boolean DEFAULT false,
  sms_sent boolean DEFAULT false,
  in_app_notification_sent boolean DEFAULT false,
  metadata jsonb DEFAULT '{}',
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Add RLS policies for fraud alerts
ALTER TABLE public.fraud_alerts ENABLE ROW LEVEL SECURITY;

-- Super admins can view and manage all fraud alerts
CREATE POLICY "Super admins can manage all fraud alerts" ON public.fraud_alerts
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin' 
    AND ur.is_active = true
  )
);

-- System can create fraud alerts
CREATE POLICY "System can create fraud alerts" ON public.fraud_alerts
FOR INSERT WITH CHECK (true);

-- Add updated_at trigger
CREATE TRIGGER fraud_alerts_updated_at
BEFORE UPDATE ON public.fraud_alerts
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- Add fraud detection fields to legal_services_requests if not exists
ALTER TABLE public.legal_services_requests 
ADD COLUMN IF NOT EXISTS fraud_detected boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS fraud_reason text,
ADD COLUMN IF NOT EXISTS fraud_detected_at timestamp with time zone;

-- Create notification preferences table for admins
CREATE TABLE public.admin_notification_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  notification_type text NOT NULL, -- fraud_alerts, payment_issues, system_alerts
  email_enabled boolean DEFAULT true,
  sms_enabled boolean DEFAULT false,
  in_app_enabled boolean DEFAULT true,
  phone_number text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  UNIQUE(admin_user_id, notification_type)
);

-- Enable RLS on notification preferences
ALTER TABLE public.admin_notification_preferences ENABLE ROW LEVEL SECURITY;

-- Super admins can manage notification preferences
CREATE POLICY "Super admins can manage notification preferences" ON public.admin_notification_preferences
FOR ALL USING (
  auth.uid() = admin_user_id OR
  EXISTS (
    SELECT 1 FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin' 
    AND ur.is_active = true
  )
);

-- Add updated_at trigger
CREATE TRIGGER admin_notification_preferences_updated_at
BEFORE UPDATE ON public.admin_notification_preferences
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- Insert default notification preferences for super admins
INSERT INTO public.admin_notification_preferences (admin_user_id, notification_type, email_enabled, in_app_enabled)
SELECT ur.user_id, 'fraud_alerts', true, true
FROM public.user_roles ur
WHERE ur.role = 'super_admin' AND ur.is_active = true
ON CONFLICT (admin_user_id, notification_type) DO NOTHING;

-- Function to create fraud alert
CREATE OR REPLACE FUNCTION public.create_fraud_alert(
  _legal_request_id uuid,
  _fraud_category text,
  _description text,
  _flagged_by uuid DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  alert_id uuid;
BEGIN
  -- Insert fraud alert
  INSERT INTO public.fraud_alerts (
    legal_request_id,
    fraud_category,
    description,
    flagged_by
  ) VALUES (
    _legal_request_id,
    _fraud_category,
    _description,
    _flagged_by
  ) RETURNING id INTO alert_id;
  
  -- Update legal services request
  UPDATE public.legal_services_requests 
  SET 
    fraud_detected = true,
    fraud_reason = _description,
    fraud_detected_at = now(),
    status = 'rejected'
  WHERE id = _legal_request_id;
  
  RETURN alert_id;
END;
$$;

-- Function to trigger fraud alert notifications
CREATE OR REPLACE FUNCTION public.trigger_fraud_alert_notifications()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- This will be called by the edge function
  -- Just log the event for now
  INSERT INTO public.admin_alert_logs (
    alert_type,
    message,
    meta
  ) VALUES (
    'fraud_detected',
    'Fraudulent document detected in legal services',
    jsonb_build_object(
      'fraud_alert_id', NEW.id,
      'legal_request_id', NEW.legal_request_id,
      'fraud_category', NEW.fraud_category
    )
  );
  
  RETURN NEW;
END;
$$;

-- Create trigger for fraud alert notifications
CREATE TRIGGER fraud_alert_notifications_trigger
AFTER INSERT ON public.fraud_alerts
FOR EACH ROW
EXECUTE FUNCTION public.trigger_fraud_alert_notifications();

-- Create indexes for better performance
CREATE INDEX idx_fraud_alerts_legal_request_id ON public.fraud_alerts(legal_request_id);
CREATE INDEX idx_fraud_alerts_status ON public.fraud_alerts(status);
CREATE INDEX idx_fraud_alerts_created_at ON public.fraud_alerts(created_at);
CREATE INDEX idx_legal_services_fraud_detected ON public.legal_services_requests(fraud_detected);