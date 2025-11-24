-- First, drop the existing check constraint on addon_type
ALTER TABLE addon_catalog DROP CONSTRAINT IF EXISTS addon_catalog_addon_type_check;

-- Add the new check constraint with the new addon type included
ALTER TABLE addon_catalog ADD CONSTRAINT addon_catalog_addon_type_check 
  CHECK (addon_type IN ('ai_360_tour', 'ai_calling_agent', 'verified_leads', 'ai_listing_content_writer'));

-- Now insert the AI Listing Content Writer as a free addon
INSERT INTO addon_catalog (
  addon_type, 
  name, 
  description, 
  monthly_price_agent, 
  monthly_price_developer, 
  features, 
  is_active, 
  usage_limits
) VALUES (
  'ai_listing_content_writer',
  'AI Listing Content Writer',
  'Generate professional property descriptions, headlines, and marketing content instantly using AI. Perfect for creating compelling listings that attract more buyers.',
  0,
  0,
  '["AI-powered listing descriptions", "SEO-optimized headlines", "Multiple content variations", "Tone and style customization", "Instant generation", "Unlimited usage"]'::jsonb,
  true,
  '{"unlimited": true}'::jsonb
);