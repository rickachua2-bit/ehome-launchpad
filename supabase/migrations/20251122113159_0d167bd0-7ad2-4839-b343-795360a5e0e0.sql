-- Fix the valid_kyc_tier constraint to include tier_4_enterprise
-- This allows super admins to have the enterprise tier

ALTER TABLE public.users 
DROP CONSTRAINT IF EXISTS valid_kyc_tier;

ALTER TABLE public.users 
ADD CONSTRAINT valid_kyc_tier 
CHECK (kyc_tier IN ('tier_1_basic', 'tier_2_business_lite', 'tier_3_verified_business', 'tier_4_enterprise'));