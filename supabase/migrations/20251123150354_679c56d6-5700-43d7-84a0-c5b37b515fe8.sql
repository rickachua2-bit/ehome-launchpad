-- Fix error-level security issues
-- Issue 1: Enable RLS on legal_service_pricing_config table

ALTER TABLE legal_service_pricing_config ENABLE ROW LEVEL SECURITY;

-- Create policy for super admins to view and manage legal service pricing
CREATE POLICY "Super admins can view legal pricing config"
ON legal_service_pricing_config
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_roles.user_id = auth.uid()
    AND user_roles.role = 'super_admin'
  )
);

CREATE POLICY "Super admins can manage legal pricing config"
ON legal_service_pricing_config
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_roles.user_id = auth.uid()
    AND user_roles.role = 'super_admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_roles.user_id = auth.uid()
    AND user_roles.role = 'super_admin'
  )
);

-- Issue 2: Recreate property_listings view as SECURITY INVOKER instead of SECURITY DEFINER
-- Drop existing view
DROP VIEW IF EXISTS property_listings CASCADE;

-- Recreate as regular view (SECURITY INVOKER by default)
CREATE VIEW property_listings
WITH (security_invoker = true)
AS
SELECT 
  p.id,
  p.title,
  p.description,
  p.price,
  p.property_type,
  p.availability,
  p.bedrooms,
  p.bathrooms,
  p.size_sqft,
  p.location,
  p.latitude,
  p.longitude,
  p.images,
  p.amenities,
  p.is_verified,
  p.agent_id,
  p.created_at,
  p.updated_at,
  p.verification_id,
  p.verification_score,
  p.last_verified_at,
  p.property_status,
  p.status_updated_at,
  p.status_updated_by,
  p.last_inspection_date,
  p.needs_status_update,
  p.service_apartment_details,
  p.weekday_rate,
  p.weekend_rate,
  p.peak_season_rates,
  p.is_featured,
  p.featured_until,
  p.listing_type,
  a.name AS agent_name,
  a.email AS agent_email,
  a.phone AS agent_phone,
  a.is_verified AS agent_verified,
  a.rating AS agent_rating
FROM properties p
LEFT JOIN agents a ON p.agent_id = a.id;