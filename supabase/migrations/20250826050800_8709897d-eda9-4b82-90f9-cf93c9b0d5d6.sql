-- Ensure vendors table allows NULL values for CAC and Business Permit fields
-- and update any constraints that might prevent Tier 1 vendors from signing up

-- Check if columns exist and modify them to ensure they're properly nullable
ALTER TABLE public.vendors 
ALTER COLUMN cac_certificate_url DROP NOT NULL,
ALTER COLUMN business_permit_url DROP NOT NULL;

-- Ensure vendors can be created with Tier 1 (basic) without CAC/Business Permit
-- Update any check constraints if they exist
DO $$ 
BEGIN
    -- Check if any constraints prevent NULL values for these fields
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints tc
        JOIN information_schema.constraint_column_usage ccu
        ON tc.constraint_name = ccu.constraint_name
        WHERE tc.table_name = 'vendors' 
        AND ccu.column_name IN ('cac_certificate_url', 'business_permit_url')
        AND tc.constraint_type = 'CHECK'
    ) THEN
        -- Remove any check constraints that might require these fields
        ALTER TABLE public.vendors DROP CONSTRAINT IF EXISTS vendors_cac_certificate_url_check;
        ALTER TABLE public.vendors DROP CONSTRAINT IF EXISTS vendors_business_permit_url_check;
    END IF;
END $$;