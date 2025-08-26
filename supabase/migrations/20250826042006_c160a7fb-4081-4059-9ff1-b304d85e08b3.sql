-- Update vendors table to include tier system and Nigerian market fields
ALTER TABLE vendors 
ADD COLUMN IF NOT EXISTS store_address TEXT,
ADD COLUMN IF NOT EXISTS business_category TEXT,
ADD COLUMN IF NOT EXISTS tier TEXT DEFAULT 'tier_1_basic';

-- Update vendors table tier field to use enum constraint (drop existing first)
ALTER TABLE vendors DROP CONSTRAINT IF EXISTS vendors_tier_check;
ALTER TABLE vendors 
ADD CONSTRAINT vendors_tier_check 
CHECK (tier IN ('tier_1_basic', 'tier_2_verified', 'tier_3_trusted'));

-- Update vendors table to set default tier for existing vendors
UPDATE vendors 
SET tier = 'tier_1_basic' 
WHERE tier IS NULL;