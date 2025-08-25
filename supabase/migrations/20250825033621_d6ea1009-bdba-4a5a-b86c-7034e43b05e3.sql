-- Fix notification templates creation

-- Insert default notification templates with a temporary created_by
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
  gen_random_uuid() -- Temporary UUID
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
  gen_random_uuid()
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
  gen_random_uuid()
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
  gen_random_uuid()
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
  gen_random_uuid()
);