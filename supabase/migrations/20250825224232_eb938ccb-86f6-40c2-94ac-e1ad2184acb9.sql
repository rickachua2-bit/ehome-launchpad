-- Create vendor signup and verification tables
CREATE TABLE IF NOT EXISTS vendor_signups (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  business_type TEXT NOT NULL,
  government_id_type TEXT NOT NULL CHECK (government_id_type IN ('nin', 'drivers_license', 'passport')),
  government_id_number TEXT NOT NULL,
  cac_document_url TEXT,
  business_permit_url TEXT,
  tier VARCHAR(20) NOT NULL DEFAULT 'tier_1_basic' CHECK (tier IN ('tier_1_basic', 'tier_2_verified', 'tier_3_trusted')),
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE vendor_signups ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Vendors can view their own signup data" 
ON vendor_signups 
FOR SELECT 
USING (user_id = auth.uid());

CREATE POLICY "Vendors can update their own signup data" 
ON vendor_signups 
FOR UPDATE 
USING (user_id = auth.uid());

CREATE POLICY "System can create vendor signups" 
ON vendor_signups 
FOR INSERT 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Super admins can manage vendor signups" 
ON vendor_signups 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin'::app_role 
  AND ur.is_active = true
));

-- Update vendors table to include tier information
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS tier VARCHAR(20) DEFAULT 'tier_1_basic' CHECK (tier IN ('tier_1_basic', 'tier_2_verified', 'tier_3_trusted'));
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS government_id_type TEXT;
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS government_id_number TEXT;
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS tier_upgraded_at TIMESTAMP WITH TIME ZONE;

-- Update existing vendors to have basic tier
UPDATE vendors SET tier = 'tier_1_basic' WHERE tier IS NULL;

-- Create vendor welcome email log table  
CREATE TABLE IF NOT EXISTS vendor_welcome_emails (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id UUID NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  sent_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  email_status TEXT NOT NULL DEFAULT 'sent' CHECK (email_status IN ('sent', 'failed', 'bounced')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE vendor_welcome_emails ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "System can manage vendor welcome emails" 
ON vendor_welcome_emails 
FOR ALL 
USING (true);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_vendor_signups_user_id ON vendor_signups(user_id);
CREATE INDEX IF NOT EXISTS idx_vendor_signups_verification_status ON vendor_signups(verification_status);
CREATE INDEX IF NOT EXISTS idx_vendors_tier ON vendors(tier);
CREATE INDEX IF NOT EXISTS idx_vendor_welcome_emails_vendor_id ON vendor_welcome_emails(vendor_id);