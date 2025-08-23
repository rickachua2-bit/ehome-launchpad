-- Add location-based search functionality (corrected)

-- Create saved searches table
CREATE TABLE IF NOT EXISTS saved_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  search_name TEXT NOT NULL,
  search_filters JSONB NOT NULL DEFAULT '{}',
  search_lat NUMERIC,
  search_lng NUMERIC,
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
CREATE INDEX IF NOT EXISTS idx_saved_searches_location ON saved_searches(search_lat, search_lng);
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