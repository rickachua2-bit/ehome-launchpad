-- Enable PostGIS extension for geo-proximity matching
CREATE EXTENSION IF NOT EXISTS postgis;

-- Add property fingerprint column to properties table
ALTER TABLE public.properties 
ADD COLUMN IF NOT EXISTS property_fingerprint TEXT,
ADD COLUMN IF NOT EXISTS normalized_address TEXT,
ADD COLUMN IF NOT EXISTS geo_location GEOGRAPHY(POINT, 4326);

-- Create index on fingerprint for fast lookups
CREATE INDEX IF NOT EXISTS idx_properties_fingerprint ON public.properties(property_fingerprint);
CREATE INDEX IF NOT EXISTS idx_properties_geo_location ON public.properties USING GIST(geo_location);

-- Create property duplicate groups table
CREATE TABLE IF NOT EXISTS public.property_duplicate_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  master_property_id UUID REFERENCES public.properties(id) ON DELETE CASCADE,
  duplicate_property_ids UUID[] DEFAULT '{}',
  status TEXT DEFAULT 'pending_review' CHECK (status IN ('pending_review', 'confirmed_duplicate', 'false_positive', 'converted_to_cobroking')),
  similarity_score INTEGER DEFAULT 0 CHECK (similarity_score >= 0 AND similarity_score <= 100),
  detection_method TEXT CHECK (detection_method IN ('address', 'gps', 'image', 'manual', 'combined')),
  reviewed_by UUID,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on property_duplicate_groups
ALTER TABLE public.property_duplicate_groups ENABLE ROW LEVEL SECURITY;

-- Admin can view all duplicate groups
CREATE POLICY "Admins can view all duplicate groups"
ON public.property_duplicate_groups
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);

-- Admin can manage duplicate groups
CREATE POLICY "Admins can manage duplicate groups"
ON public.property_duplicate_groups
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);

-- Create property co-listings table
CREATE TABLE IF NOT EXISTS public.property_co_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES public.properties(id) ON DELETE CASCADE,
  primary_agent_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  co_agent_ids UUID[] DEFAULT '{}',
  commission_splits JSONB DEFAULT '{}',
  agreement_status TEXT DEFAULT 'pending' CHECK (agreement_status IN ('pending', 'active', 'rejected', 'expired')),
  agreement_terms TEXT,
  co_broking_request_id UUID REFERENCES public.co_broking_requests(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on property_co_listings
ALTER TABLE public.property_co_listings ENABLE ROW LEVEL SECURITY;

-- Agents can view co-listings they're part of
CREATE POLICY "Agents can view their co-listings"
ON public.property_co_listings
FOR SELECT
TO authenticated
USING (
  auth.uid() = primary_agent_id OR
  auth.uid() = ANY(co_agent_ids) OR
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);

-- Primary agent can manage their co-listings
CREATE POLICY "Primary agent can manage co-listings"
ON public.property_co_listings
FOR ALL
TO authenticated
USING (auth.uid() = primary_agent_id);

-- Create function to normalize address
CREATE OR REPLACE FUNCTION normalize_address(address_text TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN LOWER(
    REGEXP_REPLACE(
      REGEXP_REPLACE(address_text, '[^a-zA-Z0-9\s]', '', 'g'),
      '\s+', ' ', 'g'
    )
  );
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Create function to generate property fingerprint
CREATE OR REPLACE FUNCTION generate_property_fingerprint(
  p_address TEXT,
  p_property_type TEXT,
  p_bedrooms INTEGER,
  p_bathrooms INTEGER
)
RETURNS TEXT AS $$
BEGIN
  RETURN MD5(
    normalize_address(p_address) || '_' ||
    LOWER(p_property_type) || '_' ||
    COALESCE(p_bedrooms::TEXT, '0') || '_' ||
    COALESCE(p_bathrooms::TEXT, '0')
  );
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Create function to update property fingerprint automatically
CREATE OR REPLACE FUNCTION update_property_fingerprint()
RETURNS TRIGGER AS $$
BEGIN
  -- Generate fingerprint
  NEW.property_fingerprint := generate_property_fingerprint(
    NEW.location,
    NEW.property_type,
    NEW.bedrooms,
    NEW.bathrooms
  );
  
  -- Normalize address
  NEW.normalized_address := normalize_address(NEW.location);
  
  -- Set geo_location if latitude and longitude are provided
  IF NEW.latitude IS NOT NULL AND NEW.longitude IS NOT NULL THEN
    NEW.geo_location := ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::geography;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update fingerprint on insert/update
DROP TRIGGER IF EXISTS trigger_update_property_fingerprint ON public.properties;
CREATE TRIGGER trigger_update_property_fingerprint
  BEFORE INSERT OR UPDATE OF location, property_type, bedrooms, bathrooms, latitude, longitude
  ON public.properties
  FOR EACH ROW
  EXECUTE FUNCTION update_property_fingerprint();

-- Create function to find duplicate properties
CREATE OR REPLACE FUNCTION find_duplicate_properties(
  p_property_id UUID,
  p_fingerprint TEXT,
  p_geo_location GEOGRAPHY,
  p_bedrooms INTEGER,
  p_bathrooms INTEGER,
  p_property_type TEXT
)
RETURNS TABLE (
  property_id UUID,
  similarity_score INTEGER,
  detection_method TEXT,
  agent_id UUID,
  agent_name TEXT,
  agent_email TEXT
) AS $$
BEGIN
  RETURN QUERY
  WITH matches AS (
    -- Exact fingerprint match
    SELECT 
      p.id,
      100 AS score,
      'address'::TEXT AS method,
      u.id AS a_id,
      u.name AS a_name,
      u.email AS a_email
    FROM public.properties p
    JOIN public.users u ON p.agent_id = u.id
    WHERE p.property_fingerprint = p_fingerprint
      AND p.id != p_property_id
      AND p.availability != 'sold'
      AND p.availability != 'rented'
    
    UNION ALL
    
    -- Geo-proximity match (within 100 meters with similar characteristics)
    SELECT 
      p.id,
      CASE 
        WHEN ABS(COALESCE(p.bedrooms, 0) - COALESCE(p_bedrooms, 0)) = 0 
         AND ABS(COALESCE(p.bathrooms, 0) - COALESCE(p_bathrooms, 0)) = 0 
        THEN 90
        WHEN ABS(COALESCE(p.bedrooms, 0) - COALESCE(p_bedrooms, 0)) <= 1 
         AND ABS(COALESCE(p.bathrooms, 0) - COALESCE(p_bathrooms, 0)) <= 1 
        THEN 75
        ELSE 60
      END AS score,
      'gps'::TEXT AS method,
      u.id AS a_id,
      u.name AS a_name,
      u.email AS a_email
    FROM public.properties p
    JOIN public.users u ON p.agent_id = u.id
    WHERE p.id != p_property_id
      AND p.geo_location IS NOT NULL
      AND p_geo_location IS NOT NULL
      AND ST_DWithin(p.geo_location, p_geo_location, 100) -- 100 meters
      AND LOWER(p.property_type) = LOWER(p_property_type)
      AND p.availability != 'sold'
      AND p.availability != 'rented'
  )
  SELECT DISTINCT ON (m.id)
    m.id,
    MAX(m.score) AS similarity_score,
    CASE 
      WHEN MAX(m.score) = 100 THEN 'address'
      ELSE 'gps'
    END AS detection_method,
    m.a_id,
    m.a_name,
    m.a_email
  FROM matches m
  GROUP BY m.id, m.a_id, m.a_name, m.a_email
  ORDER BY m.id, MAX(m.score) DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Update existing properties to have fingerprints
UPDATE public.properties 
SET property_fingerprint = generate_property_fingerprint(location, property_type, bedrooms, bathrooms),
    normalized_address = normalize_address(location),
    geo_location = CASE 
      WHEN latitude IS NOT NULL AND longitude IS NOT NULL 
      THEN ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)::geography
      ELSE NULL
    END
WHERE property_fingerprint IS NULL;