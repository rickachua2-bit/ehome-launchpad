-- Add missing columns to vendors table
ALTER TABLE vendors 
ADD COLUMN username text UNIQUE,
ADD COLUMN shipping_policy text DEFAULT 'Standard shipping available',
ADD COLUMN return_policy text DEFAULT '7-day return policy';

-- Add missing columns to vendor_reviews table  
ALTER TABLE vendor_reviews
ADD COLUMN comment text,
ADD COLUMN vendor_reply text,
ADD COLUMN vendor_reply_date timestamp with time zone;

-- Update existing reviews to use comment field
UPDATE vendor_reviews SET comment = review_text WHERE comment IS NULL;

-- Create index on vendor username for storefront lookups
CREATE INDEX IF NOT EXISTS idx_vendors_username ON vendors(username) WHERE username IS NOT NULL;