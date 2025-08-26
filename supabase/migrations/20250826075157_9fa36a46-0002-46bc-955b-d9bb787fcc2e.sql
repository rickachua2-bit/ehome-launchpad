-- Create vendor-uploads storage bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public) 
VALUES ('vendor-uploads', 'vendor-uploads', true)
ON CONFLICT (id) DO NOTHING;

-- Ensure vendors table has proper defaults for required fields
ALTER TABLE vendors 
ALTER COLUMN business_category SET DEFAULT 'general',
ALTER COLUMN address SET DEFAULT '',
ALTER COLUMN phone SET DEFAULT '',
ALTER COLUMN shipping_policy SET DEFAULT 'Standard shipping available. Contact vendor for details.',
ALTER COLUMN return_policy SET DEFAULT '30-day return policy. Contact vendor for details.';