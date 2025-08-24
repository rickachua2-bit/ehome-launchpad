-- Add performance and ranking fields to logistics_providers table
ALTER TABLE logistics_providers 
  ADD COLUMN IF NOT EXISTS completed_deliveries INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS on_time_deliveries INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_bookings INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS trust_score NUMERIC(5,2) DEFAULT 100.0,
  ADD COLUMN IF NOT EXISTS avg_rating NUMERIC(3,2) DEFAULT 0.0,
  ADD COLUMN IF NOT EXISTS performance_score NUMERIC(5,2) DEFAULT 0.0,
  ADD COLUMN IF NOT EXISTS weighted_score NUMERIC(5,2) DEFAULT 0.0,
  ADD COLUMN IF NOT EXISTS ranking_position INTEGER DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS regional_ranking INTEGER DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS last_ranking_update TIMESTAMP WITH TIME ZONE DEFAULT now(),
  ADD COLUMN IF NOT EXISTS dispute_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS resolved_disputes INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS main_region TEXT DEFAULT NULL;

-- Update main_region from service_areas (use first area as main region)
UPDATE logistics_providers 
SET main_region = service_areas[1] 
WHERE service_areas IS NOT NULL AND array_length(service_areas, 1) > 0;

-- Add status column if not exists
ALTER TABLE logistics_providers 
  ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';

-- Update existing providers to have approved status
UPDATE logistics_providers SET status = 'approved' WHERE status IS NULL OR status = '';

-- Create provider rankings table for historical tracking
CREATE TABLE IF NOT EXISTS provider_rankings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID REFERENCES logistics_providers(id) ON DELETE CASCADE,
  ranking_date DATE NOT NULL DEFAULT CURRENT_DATE,
  global_position INTEGER,
  regional_position INTEGER,
  trust_score NUMERIC(5,2),
  avg_rating NUMERIC(3,2),
  performance_score NUMERIC(5,2),
  weighted_score NUMERIC(5,2),
  completed_deliveries INTEGER,
  total_bookings INTEGER,
  main_region TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create ranking notification table
CREATE TABLE IF NOT EXISTS ranking_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID REFERENCES logistics_providers(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL, -- 'rank_up', 'rank_down', 'top_performer'
  previous_position INTEGER,
  current_position INTEGER,
  region TEXT,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_logistics_providers_weighted_score ON logistics_providers(weighted_score DESC);
CREATE INDEX IF NOT EXISTS idx_logistics_providers_region_ranking ON logistics_providers(main_region, regional_ranking);
CREATE INDEX IF NOT EXISTS idx_provider_rankings_date ON provider_rankings(ranking_date DESC);
CREATE INDEX IF NOT EXISTS idx_provider_rankings_provider ON provider_rankings(provider_id);

-- Enable RLS for new tables
ALTER TABLE provider_rankings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ranking_notifications ENABLE ROW LEVEL SECURITY;

-- RLS policies for provider_rankings
CREATE POLICY "Everyone can view provider rankings" ON provider_rankings
  FOR SELECT USING (true);

CREATE POLICY "System can manage provider rankings" ON provider_rankings
  FOR ALL USING (true) WITH CHECK (true);

-- RLS policies for ranking_notifications
CREATE POLICY "Providers can view their own ranking notifications" ON ranking_notifications
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM logistics_providers lp 
      WHERE lp.id = provider_id AND lp.user_id = auth.uid()
    )
  );

CREATE POLICY "Providers can update their own notifications" ON ranking_notifications
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM logistics_providers lp 
      WHERE lp.id = provider_id AND lp.user_id = auth.uid()
    )
  );

CREATE POLICY "System can create ranking notifications" ON ranking_notifications
  FOR INSERT WITH CHECK (true);

-- Function to calculate weighted ranking score
CREATE OR REPLACE FUNCTION calculate_provider_ranking_score(
  trust_score_param NUMERIC,
  avg_rating_param NUMERIC,
  completed_deliveries_param INTEGER,
  total_bookings_param INTEGER,
  on_time_deliveries_param INTEGER
) RETURNS NUMERIC AS $$
DECLARE
  trust_weight NUMERIC := 0.5; -- 50%
  rating_weight NUMERIC := 0.3; -- 30%
  performance_weight NUMERIC := 0.2; -- 20%
  
  normalized_trust NUMERIC;
  normalized_rating NUMERIC;
  normalized_performance NUMERIC;
  on_time_rate NUMERIC;
BEGIN
  -- Normalize trust score (0-100 to 0-1)
  normalized_trust := LEAST(trust_score_param, 100.0) / 100.0;
  
  -- Normalize rating (0-5 to 0-1)
  normalized_rating := LEAST(avg_rating_param, 5.0) / 5.0;
  
  -- Calculate on-time rate (0-1)
  IF total_bookings_param > 0 THEN
    on_time_rate := LEAST(on_time_deliveries_param::NUMERIC / total_bookings_param, 1.0);
  ELSE
    on_time_rate := 0.0;
  END IF;
  
  -- Normalize performance based on completion rate and on-time rate
  normalized_performance := (on_time_rate + LEAST(completed_deliveries_param::NUMERIC / GREATEST(total_bookings_param, 1), 1.0)) / 2.0;
  
  -- Calculate weighted score
  RETURN ROUND(
    (normalized_trust * trust_weight + 
     normalized_rating * rating_weight + 
     normalized_performance * performance_weight) * 100, 2
  );
END;
$$ LANGUAGE plpgsql STABLE;

-- Function to update provider rankings
CREATE OR REPLACE FUNCTION update_provider_rankings() RETURNS void AS $$
DECLARE
  provider_record RECORD;
  new_score NUMERIC;
  position_counter INTEGER := 1;
BEGIN
  -- Calculate scores and update weighted_score
  FOR provider_record IN 
    SELECT id, trust_score, avg_rating, completed_deliveries, total_bookings, on_time_deliveries, main_region
    FROM logistics_providers 
    WHERE status = 'approved'
  LOOP
    new_score := calculate_provider_ranking_score(
      provider_record.trust_score,
      provider_record.avg_rating,
      provider_record.completed_deliveries,
      provider_record.total_bookings,
      provider_record.on_time_deliveries
    );
    
    UPDATE logistics_providers 
    SET weighted_score = new_score,
        last_ranking_update = now()
    WHERE id = provider_record.id;
  END LOOP;
  
  -- Update global rankings
  FOR provider_record IN 
    SELECT id, weighted_score, main_region
    FROM logistics_providers 
    WHERE status = 'approved'
    ORDER BY weighted_score DESC, completed_deliveries DESC
  LOOP
    UPDATE logistics_providers 
    SET ranking_position = position_counter
    WHERE id = provider_record.id;
    
    position_counter := position_counter + 1;
  END LOOP;
  
  -- Update regional rankings
  FOR provider_record IN 
    SELECT DISTINCT main_region FROM logistics_providers WHERE status = 'approved' AND main_region IS NOT NULL
  LOOP
    position_counter := 1;
    
    FOR provider_record IN 
      SELECT id, weighted_score
      FROM logistics_providers 
      WHERE status = 'approved' AND main_region = provider_record.main_region
      ORDER BY weighted_score DESC, completed_deliveries DESC
    LOOP
      UPDATE logistics_providers 
      SET regional_ranking = position_counter
      WHERE id = provider_record.id;
      
      position_counter := position_counter + 1;
    END LOOP;
  END LOOP;
  
  -- Insert historical ranking data
  INSERT INTO provider_rankings (
    provider_id, ranking_date, global_position, regional_position, 
    trust_score, avg_rating, weighted_score, completed_deliveries, 
    total_bookings, main_region, performance_score
  )
  SELECT 
    id, CURRENT_DATE, ranking_position, regional_ranking,
    trust_score, avg_rating, weighted_score, completed_deliveries,
    total_bookings, main_region,
    ROUND((on_time_deliveries::NUMERIC / GREATEST(total_bookings, 1)) * 100, 2)
  FROM logistics_providers 
  WHERE status = 'approved'
  ON CONFLICT (provider_id, ranking_date) DO UPDATE SET
    global_position = EXCLUDED.global_position,
    regional_position = EXCLUDED.regional_position,
    trust_score = EXCLUDED.trust_score,
    avg_rating = EXCLUDED.avg_rating,
    weighted_score = EXCLUDED.weighted_score,
    completed_deliveries = EXCLUDED.completed_deliveries,
    total_bookings = EXCLUDED.total_bookings,
    performance_score = EXCLUDED.performance_score;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add unique constraint for daily rankings
ALTER TABLE provider_rankings ADD CONSTRAINT unique_provider_ranking_date 
  UNIQUE (provider_id, ranking_date);