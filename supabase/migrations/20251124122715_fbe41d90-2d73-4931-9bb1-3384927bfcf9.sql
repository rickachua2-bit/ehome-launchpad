-- First, drop the existing check constraint
ALTER TABLE addon_catalog DROP CONSTRAINT IF EXISTS addon_catalog_addon_type_check;

-- Add the new constraint with the additional addon type
ALTER TABLE addon_catalog ADD CONSTRAINT addon_catalog_addon_type_check 
CHECK (addon_type IN ('ai_360_tour', 'ai_calling_agent', 'ai_listing_content_writer', 'ai_lead_generator'));

-- Insert AI Lead Generator addon into catalog (only if not exists)
INSERT INTO addon_catalog (
  addon_type,
  name,
  description,
  monthly_price_agent,
  monthly_price_developer,
  features,
  usage_limits,
  is_active
)
SELECT 
  'ai_lead_generator',
  'AI Lead Generator',
  'Intelligent lead capture and qualification system that automatically scores, nurtures, and converts property inquiries into qualified leads using AI-powered conversations and smart follow-ups',
  15000,
  25000,
  to_jsonb(ARRAY[
    'AI-powered lead qualification chatbot',
    'Smart lead scoring and prioritization',
    'Automated follow-up sequences',
    'Lead analytics and insights dashboard',
    'Multi-channel lead capture (web, phone, email)',
    'CRM integration ready',
    'Custom qualification questions',
    'Real-time lead notifications'
  ]),
  jsonb_build_object(
    'leads_per_month', 500,
    'automated_followups', true,
    'ai_qualification', true,
    'analytics_access', true
  ),
  true
WHERE NOT EXISTS (
  SELECT 1 FROM addon_catalog WHERE addon_type = 'ai_lead_generator'
);