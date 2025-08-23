-- Create location-based search tables

-- Saved searches table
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

-- Location preferences table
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

-- Property location analytics
CREATE TABLE IF NOT EXISTS property_location_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL,
  user_id UUID,
  discovery_method TEXT NOT NULL DEFAULT 'search',
  user_lat NUMERIC,
  user_lng NUMERIC,
  distance_km NUMERIC,
  search_radius INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);