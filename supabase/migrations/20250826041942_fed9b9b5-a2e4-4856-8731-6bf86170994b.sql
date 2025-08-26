-- Update vendors table to include tier system and Nigerian market fields
ALTER TABLE vendors 
ADD COLUMN IF NOT EXISTS store_address TEXT,
ADD COLUMN IF NOT EXISTS business_category TEXT,
ADD COLUMN IF NOT EXISTS tier TEXT DEFAULT 'tier_1_basic',
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Update vendors table tier field to use enum constraint
ALTER TABLE vendors 
ADD CONSTRAINT vendors_tier_check 
CHECK (tier IN ('tier_1_basic', 'tier_2_verified', 'tier_3_trusted'));

-- Update vendors table to set default tier for existing vendors
UPDATE vendors 
SET tier = 'tier_1_basic' 
WHERE tier IS NULL;

-- Create vendor tier upgrade requests table for Nigerian market
CREATE TABLE IF NOT EXISTS vendor_tier_upgrade_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  current_tier TEXT NOT NULL,
  requested_tier TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  documents JSONB DEFAULT '{}',
  payment_amount DECIMAL(10,2),
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed')),
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on vendor tier upgrade requests
ALTER TABLE vendor_tier_upgrade_requests ENABLE ROW LEVEL SECURITY;

-- Create policies for vendor tier upgrade requests
CREATE POLICY "Vendors can view their own upgrade requests"
ON vendor_tier_upgrade_requests
FOR SELECT
USING (vendor_id IN (
  SELECT id FROM vendors WHERE user_id = auth.uid()
));

CREATE POLICY "Vendors can create upgrade requests"
ON vendor_tier_upgrade_requests
FOR INSERT
WITH CHECK (vendor_id IN (
  SELECT id FROM vendors WHERE user_id = auth.uid()
));

CREATE POLICY "Super admins can manage all upgrade requests"
ON vendor_tier_upgrade_requests
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin'::app_role 
    AND ur.is_active = true
  )
);

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_vendors_updated_at
  BEFORE UPDATE ON vendors
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_vendor_tier_upgrade_requests_updated_at
  BEFORE UPDATE ON vendor_tier_upgrade_requests
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();