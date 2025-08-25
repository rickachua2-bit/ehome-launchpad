-- First, let's check if we need to update the properties table structure
-- Check current properties table structure
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'properties' AND table_schema = 'public'
ORDER BY ordinal_position;

-- Add listing_type column if it doesn't exist (will fail silently if it exists)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'properties' 
        AND column_name = 'listing_type' 
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.properties ADD COLUMN listing_type TEXT DEFAULT 'rent';
    END IF;
END $$;

-- Create an index for better query performance
CREATE INDEX IF NOT EXISTS idx_properties_listing_type ON public.properties (listing_type);

-- Update any existing properties without listing_type based on property_type or availability
UPDATE public.properties 
SET listing_type = CASE 
    WHEN availability = 'rent' OR property_type ILIKE '%rent%' THEN 'rent'
    WHEN availability = 'sale' OR property_type ILIKE '%sale%' OR property_type ILIKE '%buy%' THEN 'buy'
    WHEN property_type ILIKE '%rent-to-own%' OR property_type ILIKE '%rent_to_own%' THEN 'rent-to-own'
    WHEN property_type ILIKE '%pay-to-own%' OR property_type ILIKE '%pay_to_own%' THEN 'pay-to-own'
    WHEN property_type ILIKE '%service%' OR property_type ILIKE '%apartment%' THEN 'service-apartment'
    ELSE 'rent'
END
WHERE listing_type IS NULL OR listing_type = '';

-- Ensure RLS policies are properly set for properties
CREATE POLICY IF NOT EXISTS "Everyone can view active properties" 
ON public.properties FOR SELECT 
USING (true);

-- Create a view for easy property listing queries
CREATE OR REPLACE VIEW public.property_listings AS
SELECT 
    p.*,
    a.name as agent_name,
    a.email as agent_email,
    a.phone as agent_phone,
    a.is_verified as agent_verified,
    a.rating as agent_rating
FROM public.properties p
LEFT JOIN public.agents a ON p.agent_id = a.id
WHERE p.is_active = true OR p.is_active IS NULL;