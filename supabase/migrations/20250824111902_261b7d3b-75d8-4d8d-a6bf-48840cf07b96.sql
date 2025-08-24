-- Fix function search_path and enable automatic edge function call on fraud alert insert
CREATE OR REPLACE FUNCTION public.create_fraud_alert(
  _legal_request_id uuid,
  _fraud_category text,
  _description text,
  _flagged_by uuid DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $$
DECLARE
  alert_id uuid;
BEGIN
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

CREATE OR REPLACE FUNCTION public.trigger_fraud_alert_notifications()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $$
DECLARE
  v_resp jsonb;
BEGIN
  -- Call edge function to dispatch notifications (email/SMS)
  BEGIN
    SELECT net.http_post(
      url := 'https://nkqqwzehyakeegrockyt.supabase.co/functions/v1/legal-fraud-alerts',
      headers := jsonb_build_object(
        'Content-Type','application/json',
        'Authorization','Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5rcXF3emVoeWFrZWVncm9ja3l0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU4OTA0NzAsImV4cCI6MjA3MTQ2NjQ3MH0.b8tVIgcKCoijgO3FYelJc6XxHdOneehvuoXg5axXR_k'
      ),
      body := jsonb_build_object('fraud_alert_id', NEW.id)
    ) INTO v_resp;
  EXCEPTION WHEN others THEN
    -- swallow errors; do not block tx
    NULL;
  END;

  -- Also log to admin_alert_logs for in-app tracking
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