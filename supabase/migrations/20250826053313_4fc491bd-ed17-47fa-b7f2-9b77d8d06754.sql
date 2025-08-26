-- Fix vendor signup flow to allow immediate Tier 1 access after OTP verification
-- Make CAC and Business Permit documents optional for Tier 1 vendors

-- Update vendors table to make CAC and business permit optional
ALTER TABLE vendors ALTER COLUMN cac_document DROP NOT NULL;
ALTER TABLE vendors ALTER COLUMN business_permit DROP NOT NULL;

-- Add missing columns if they don't exist
ALTER TABLE vendors 
ADD COLUMN IF NOT EXISTS government_id_type VARCHAR(50),
ADD COLUMN IF NOT EXISTS government_id_number VARCHAR(100),
ADD COLUMN IF NOT EXISTS product_limit INTEGER DEFAULT 20,
ADD COLUMN IF NOT EXISTS featured_listings_limit INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS priority_support BOOLEAN DEFAULT false;

-- Update existing vendor records to have proper Tier 1 defaults
UPDATE vendors 
SET 
  product_limit = COALESCE(product_limit, 20),
  featured_listings_limit = COALESCE(featured_listings_limit, 0),
  priority_support = COALESCE(priority_support, false),
  tier = COALESCE(tier, 'tier_1_basic')
WHERE tier IS NULL OR product_limit IS NULL;