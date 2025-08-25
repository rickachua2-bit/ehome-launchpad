-- Fix the security definer view issue by creating a regular view
DROP VIEW IF EXISTS public.property_listings;

CREATE OR REPLACE VIEW public.property_listings AS
SELECT 
    p.*,
    a.name as agent_name,
    a.email as agent_email,
    a.phone as agent_phone,
    a.is_verified as agent_verified,
    a.rating as agent_rating
FROM public.properties p
LEFT JOIN public.agents a ON p.agent_id = a.id;