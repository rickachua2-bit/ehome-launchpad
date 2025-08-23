-- Update function signatures to match exact parameter names and fix typing issues
CREATE OR REPLACE FUNCTION search_properties_near_location(
  search_lat NUMERIC,
  search_lng NUMERIC,
  radius_km INTEGER DEFAULT 10,
  property_type_param TEXT DEFAULT NULL,
  listing_type_param TEXT DEFAULT NULL,
  min_price_param NUMERIC DEFAULT NULL,
  max_price_param NUMERIC DEFAULT NULL,
  bedrooms_param INTEGER DEFAULT NULL
) RETURNS TABLE (
  property_id UUID,
  title TEXT,
  description TEXT,
  price NUMERIC,
  location TEXT,
  property_type TEXT,
  listing_type TEXT,
  bedrooms INTEGER,
  bathrooms INTEGER,
  size_sqft NUMERIC,
  latitude NUMERIC,
  longitude NUMERIC,
  distance_km NUMERIC,
  agent_name TEXT,
  agent_verified BOOLEAN,
  images TEXT[],
  amenities TEXT[]
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.title,
    p.description,
    p.price,
    p.location,
    p.property_type,
    COALESCE(p.listing_type, p.availability) as listing_type,
    p.bedrooms,
    p.bathrooms,
    p.size_sqft,
    p.latitude,
    p.longitude,
    calculate_distance(search_lat, search_lng, p.latitude, p.longitude) as distance_km,
    a.name as agent_name,
    a.is_verified as agent_verified,
    p.images,
    p.amenities
  FROM properties p
  LEFT JOIN agents a ON p.agent_id = a.id
  WHERE p.latitude IS NOT NULL 
    AND p.longitude IS NOT NULL
    AND calculate_distance(search_lat, search_lng, p.latitude, p.longitude) <= radius_km
    AND (property_type_param IS NULL OR p.property_type = property_type_param)
    AND (listing_type_param IS NULL OR COALESCE(p.listing_type, p.availability) = listing_type_param)
    AND (min_price_param IS NULL OR p.price >= min_price_param)
    AND (max_price_param IS NULL OR p.price <= max_price_param)
    AND (bedrooms_param IS NULL OR p.bedrooms >= bedrooms_param)
  ORDER BY distance_km ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public';