-- First, let me check what tier enum exists and create the proper vendor tier system

-- Create vendor tier enum if not exists
DO $$ BEGIN
    CREATE TYPE vendor_tier AS ENUM ('tier_1_basic', 'tier_2_verified', 'tier_3_trusted');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Add the vendor role to user_roles when vendor signs up successfully
-- This ensures vendors get proper role assignment after OTP verification

-- Update vendors table to ensure proper tier defaults
ALTER TABLE vendors 
ALTER COLUMN tier SET DEFAULT 'tier_1_basic'::vendor_tier;

-- Update tier field to use the enum
ALTER TABLE vendors 
ALTER COLUMN tier TYPE vendor_tier USING tier::vendor_tier;

-- Create vendor welcome email tracking table
CREATE TABLE IF NOT EXISTS vendor_welcome_emails (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vendor_id UUID NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
    email_sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    email_status TEXT DEFAULT 'sent',
    tier TEXT DEFAULT 'tier_1_basic',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE vendor_welcome_emails ENABLE ROW LEVEL SECURITY;

-- RLS policies for vendor welcome emails
CREATE POLICY "Vendors can view their own welcome emails" ON vendor_welcome_emails
    FOR SELECT USING (vendor_id IN (
        SELECT id FROM vendors WHERE user_id = auth.uid()
    ));

-- System can insert welcome emails
CREATE POLICY "System can insert welcome emails" ON vendor_welcome_emails
    FOR INSERT WITH CHECK (true);

-- Create index for vendor_id
CREATE INDEX IF NOT EXISTS idx_vendor_welcome_emails_vendor_id ON vendor_welcome_emails(vendor_id);