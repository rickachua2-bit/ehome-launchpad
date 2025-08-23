-- Add distance calculation function and search function
CREATE OR REPLACE FUNCTION calculate_distance(
  lat1 NUMERIC,
  lng1 NUMERIC,
  lat2 NUMERIC,
  lng2 NUMERIC
) RETURNS NUMERIC AS $$
DECLARE
  earth_radius CONSTANT NUMERIC := 6371; -- Earth's radius in kilometers
  dlat NUMERIC;
  dlng NUMERIC;
  a NUMERIC;
  c NUMERIC;
BEGIN
  -- Convert degrees to radians
  dlat := radians(lat2 - lat1);
  dlng := radians(lng2 - lng1);
  
  -- Haversine formula
  a := sin(dlat/2) * sin(dlat/2) + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlng/2) * sin(dlng/2);
  c := 2 * atan2(sqrt(a), sqrt(1-a));
  
  RETURN earth_radius * c;
END;
$$ LANGUAGE plpgsql IMMUTABLE SECURITY DEFINER SET search_path TO 'public';

-- Function to search properties near a location
CREATE OR REPLACE FUNCTION search_properties_near_location(
  search_lat NUMERIC,
  search_lng NUMERIC,
  radius_km INTEGER DEFAULT 10,
  property_type TEXT DEFAULT NULL,
  listing_type TEXT DEFAULT NULL,
  min_price NUMERIC DEFAULT NULL,
  max_price NUMERIC DEFAULT NULL,
  bedrooms INTEGER DEFAULT NULL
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
    AND (search_properties_near_location.property_type IS NULL OR p.property_type = search_properties_near_location.property_type)
    AND (search_properties_near_location.listing_type IS NULL OR COALESCE(p.listing_type, p.availability) = search_properties_near_location.listing_type)
    AND (search_properties_near_location.min_price IS NULL OR p.price >= search_properties_near_location.min_price)
    AND (search_properties_near_location.max_price IS NULL OR p.price <= search_properties_near_location.max_price)
    AND (search_properties_near_location.bedrooms IS NULL OR p.bedrooms >= search_properties_near_location.bedrooms)
  ORDER BY distance_km ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public';