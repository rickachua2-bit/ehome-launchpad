-- Add location-based search functionality

-- Create saved searches table
CREATE TABLE IF NOT EXISTS saved_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  search_name TEXT NOT NULL,
  search_filters JSONB NOT NULL DEFAULT '{}',
  location_lat NUMERIC,
  location_lng NUMERIC,
  search_radius INTEGER, -- in kilometers
  is_active BOOLEAN DEFAULT true,
  notification_enabled BOOLEAN DEFAULT false,
  last_notified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create location preferences table
CREATE TABLE IF NOT EXISTS user_location_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  default_radius INTEGER DEFAULT 5, -- in kilometers
  auto_detect_location BOOLEAN DEFAULT true,
  location_notifications BOOLEAN DEFAULT true,
  saved_location_lat NUMERIC,
  saved_location_lng NUMERIC,
  saved_location_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create property analytics table for location-based discovery
CREATE TABLE IF NOT EXISTS property_location_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL,
  user_id UUID,
  discovery_method TEXT NOT NULL, -- 'near_me', 'search', 'browse', etc.
  user_lat NUMERIC,
  user_lng NUMERIC,
  distance_km NUMERIC,
  search_radius INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE saved_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_location_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_location_analytics ENABLE ROW LEVEL SECURITY;

-- RLS Policies for saved_searches
CREATE POLICY "Users can manage their own saved searches"
ON saved_searches FOR ALL
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- RLS Policies for user_location_preferences  
CREATE POLICY "Users can manage their own location preferences"
ON user_location_preferences FOR ALL
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- RLS Policies for property_location_analytics
CREATE POLICY "Users can view analytics for their properties"
ON property_location_analytics FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM properties p 
    WHERE p.id = property_location_analytics.property_id 
    AND p.agent_id = auth.uid()
  )
);

CREATE POLICY "System can create analytics"
ON property_location_analytics FOR INSERT
WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_saved_searches_user_id ON saved_searches(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_searches_location ON saved_searches(location_lat, location_lng);
CREATE INDEX IF NOT EXISTS idx_user_location_preferences_user_id ON user_location_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_property_location_analytics_property_id ON property_location_analytics(property_id);
CREATE INDEX IF NOT EXISTS idx_property_location_analytics_discovery_method ON property_location_analytics(discovery_method);
CREATE INDEX IF NOT EXISTS idx_properties_location ON properties(latitude, longitude) WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

-- Update triggers
CREATE TRIGGER update_saved_searches_updated_at
  BEFORE UPDATE ON saved_searches
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_location_preferences_updated_at
  BEFORE UPDATE ON user_location_preferences
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate distance between two points (Haversine formula)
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
$$ LANGUAGE plpgsql IMMUTABLE;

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
    AND (property_type IS NULL OR p.property_type = search_properties_near_location.property_type)
    AND (listing_type IS NULL OR COALESCE(p.listing_type, p.availability) = search_properties_near_location.listing_type)
    AND (min_price IS NULL OR p.price >= search_properties_near_location.min_price)
    AND (max_price IS NULL OR p.price <= search_properties_near_location.max_price)
    AND (bedrooms IS NULL OR p.bedrooms >= search_properties_near_location.bedrooms)
  ORDER BY distance_km ASC;
END;
$$ LANGUAGE plpgsql;