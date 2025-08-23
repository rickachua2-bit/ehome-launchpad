-- Create location-based search tables

CREATE TABLE IF NOT EXISTS saved_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  search_name TEXT NOT NULL,
  search_filters JSONB NOT NULL DEFAULT '{}',
  search_lat NUMERIC,
  search_lng NUMERIC,
  search_radius INTEGER DEFAULT 5,
  is_active BOOLEAN DEFAULT true,
  notification_enabled BOOLEAN DEFAULT false,
  last_notified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_location_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  default_radius INTEGER DEFAULT 5,
  auto_detect_location BOOLEAN DEFAULT true,
  location_notifications BOOLEAN DEFAULT true,
  saved_location_lat NUMERIC,
  saved_location_lng NUMERIC,
  saved_location_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE IF NOT EXISTS property_location_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL,
  user_id UUID,
  discovery_method TEXT NOT NULL,
  user_lat NUMERIC,
  user_lng NUMERIC,
  distance_km NUMERIC,
  search_radius INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE saved_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_location_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_location_analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own saved searches" ON saved_searches FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users manage own location preferences" ON user_location_preferences FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users view property analytics" ON property_location_analytics FOR SELECT USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = property_location_analytics.property_id AND p.agent_id = auth.uid()));
CREATE POLICY "System creates analytics" ON property_location_analytics FOR INSERT WITH CHECK (true);