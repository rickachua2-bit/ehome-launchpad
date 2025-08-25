-- Update users table to include kyc_tier and government_id_number columns
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS government_id_number TEXT,
ADD COLUMN IF NOT EXISTS kyc_tier TEXT DEFAULT 'tier_1_basic';

-- Add check constraint for valid kyc_tier values
ALTER TABLE public.users 
ADD CONSTRAINT valid_kyc_tier 
CHECK (kyc_tier IN ('tier_1_basic', 'tier_2_business_lite', 'tier_3_verified_business'));

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_users_kyc_tier ON public.users(kyc_tier);

-- Update existing users to have default tier
UPDATE public.users 
SET kyc_tier = 'tier_1_basic' 
WHERE kyc_tier IS NULL;