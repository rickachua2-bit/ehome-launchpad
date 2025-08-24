-- Create a unified provider leaderboard system

-- Create developers table if not exists (for property developers)
CREATE TABLE IF NOT EXISTS developers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  company_name TEXT NOT NULL,
  contact_person TEXT,
  email TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  description TEXT,
  logo_url TEXT,
  business_registration TEXT,
  is_verified BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  rating NUMERIC(3,2) DEFAULT 0.0,
  total_reviews INTEGER DEFAULT 0,
  total_projects INTEGER DEFAULT 0,
  completed_projects INTEGER DEFAULT 0,
  trust_score NUMERIC(5,2) DEFAULT 100.0,
  performance_score NUMERIC(5,2) DEFAULT 0.0,
  subscription_tier TEXT DEFAULT 'basic',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Add missing fields to existing provider tables
ALTER TABLE agents 
  ADD COLUMN IF NOT EXISTS trust_score NUMERIC(5,2) DEFAULT 100.0,
  ADD COLUMN IF NOT EXISTS performance_score NUMERIC(5,2) DEFAULT 0.0,
  ADD COLUMN IF NOT EXISTS completed_transactions INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS subscription_tier TEXT DEFAULT 'basic',
  ADD COLUMN IF NOT EXISTS user_id UUID;

ALTER TABLE vendors 
  ADD COLUMN IF NOT EXISTS trust_score NUMERIC(5,2) DEFAULT 100.0,
  ADD COLUMN IF NOT EXISTS performance_score NUMERIC(5,2) DEFAULT 0.0,
  ADD COLUMN IF NOT EXISTS completed_transactions INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS subscription_tier TEXT DEFAULT 'basic';

ALTER TABLE services 
  ADD COLUMN IF NOT EXISTS trust_score NUMERIC(5,2) DEFAULT 100.0,
  ADD COLUMN IF NOT EXISTS performance_score NUMERIC(5,2) DEFAULT 0.0,
  ADD COLUMN IF NOT EXISTS completed_transactions INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS subscription_tier TEXT DEFAULT 'basic',
  ADD COLUMN IF NOT EXISTS user_id UUID,
  ADD COLUMN IF NOT EXISTS service_provider_name TEXT,
  ADD COLUMN IF NOT EXISTS provider_email TEXT,
  ADD COLUMN IF NOT EXISTS provider_phone TEXT,
  ADD COLUMN IF NOT EXISTS provider_logo TEXT,
  ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT false;

-- Create cross-provider leaderboard table
CREATE TABLE IF NOT EXISTS cross_provider_leaderboard (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID NOT NULL,
  provider_type TEXT NOT NULL, -- 'agent', 'vendor', 'logistics', 'service', 'developer'
  provider_name TEXT NOT NULL,
  provider_logo TEXT,
  provider_email TEXT,
  region TEXT,
  trust_score NUMERIC(5,2) DEFAULT 100.0,
  avg_rating NUMERIC(3,2) DEFAULT 0.0,
  performance_score NUMERIC(5,2) DEFAULT 0.0,
  subscription_tier TEXT DEFAULT 'basic',
  completed_transactions INTEGER DEFAULT 0,
  weighted_score NUMERIC(5,2) DEFAULT 0.0,
  global_ranking INTEGER,
  category_ranking INTEGER,
  regional_ranking INTEGER,
  is_featured BOOLEAN DEFAULT false,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create cross-provider ranking history
CREATE TABLE IF NOT EXISTS cross_provider_ranking_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID NOT NULL,
  provider_type TEXT NOT NULL,
  ranking_date DATE NOT NULL DEFAULT CURRENT_DATE,
  global_position INTEGER,
  category_position INTEGER,
  regional_position INTEGER,
  trust_score NUMERIC(5,2),
  avg_rating NUMERIC(3,2),
  performance_score NUMERIC(5,2),
  weighted_score NUMERIC(5,2),
  completed_transactions INTEGER,
  subscription_tier TEXT,
  region TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(provider_id, provider_type, ranking_date)
);

-- Create cross-provider notifications
CREATE TABLE IF NOT EXISTS cross_provider_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID NOT NULL,
  provider_type TEXT NOT NULL,
  notification_type TEXT NOT NULL, -- 'rank_up', 'rank_down', 'top_10', 'featured'
  previous_global_position INTEGER,
  current_global_position INTEGER,
  previous_category_position INTEGER,
  current_category_position INTEGER,
  region TEXT,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_cross_provider_leaderboard_weighted_score ON cross_provider_leaderboard(weighted_score DESC);
CREATE INDEX IF NOT EXISTS idx_cross_provider_leaderboard_type_region ON cross_provider_leaderboard(provider_type, region);
CREATE INDEX IF NOT EXISTS idx_cross_provider_leaderboard_global_ranking ON cross_provider_leaderboard(global_ranking);
CREATE INDEX IF NOT EXISTS idx_cross_provider_history_date ON cross_provider_ranking_history(ranking_date DESC);

-- Enable RLS for new tables
ALTER TABLE developers ENABLE ROW LEVEL SECURITY;
ALTER TABLE cross_provider_leaderboard ENABLE ROW LEVEL SECURITY;
ALTER TABLE cross_provider_ranking_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE cross_provider_notifications ENABLE ROW LEVEL SECURITY;

-- RLS policies for developers
CREATE POLICY "Everyone can view verified developers" ON developers
  FOR SELECT USING (is_active = true);

CREATE POLICY "Developers can manage their own profile" ON developers
  FOR ALL USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- RLS policies for cross_provider_leaderboard
CREATE POLICY "Everyone can view leaderboard" ON cross_provider_leaderboard
  FOR SELECT USING (true);

CREATE POLICY "System can manage leaderboard" ON cross_provider_leaderboard
  FOR ALL USING (true) WITH CHECK (true);

-- RLS policies for cross_provider_ranking_history
CREATE POLICY "Everyone can view ranking history" ON cross_provider_ranking_history
  FOR SELECT USING (true);

CREATE POLICY "System can create ranking history" ON cross_provider_ranking_history
  FOR INSERT WITH CHECK (true);

-- RLS policies for cross_provider_notifications
CREATE POLICY "Providers can view their own notifications" ON cross_provider_notifications
  FOR SELECT USING (
    (provider_type = 'agent' AND provider_id::text = auth.uid()::text) OR
    (provider_type = 'vendor' AND EXISTS (
      SELECT 1 FROM vendors v WHERE v.id = provider_id AND v.user_id = auth.uid()
    )) OR
    (provider_type = 'logistics' AND EXISTS (
      SELECT 1 FROM logistics_providers lp WHERE lp.id = provider_id AND lp.user_id = auth.uid()
    )) OR
    (provider_type = 'service' AND EXISTS (
      SELECT 1 FROM services s WHERE s.id = provider_id AND s.user_id = auth.uid()
    )) OR
    (provider_type = 'developer' AND EXISTS (
      SELECT 1 FROM developers d WHERE d.id = provider_id AND d.user_id = auth.uid()
    ))
  );

CREATE POLICY "Providers can update their own notifications" ON cross_provider_notifications
  FOR UPDATE USING (
    (provider_type = 'agent' AND provider_id::text = auth.uid()::text) OR
    (provider_type = 'vendor' AND EXISTS (
      SELECT 1 FROM vendors v WHERE v.id = provider_id AND v.user_id = auth.uid()
    )) OR
    (provider_type = 'logistics' AND EXISTS (
      SELECT 1 FROM logistics_providers lp WHERE lp.id = provider_id AND lp.user_id = auth.uid()
    )) OR
    (provider_type = 'service' AND EXISTS (
      SELECT 1 FROM services s WHERE s.id = provider_id AND s.user_id = auth.uid()
    )) OR
    (provider_type = 'developer' AND EXISTS (
      SELECT 1 FROM developers d WHERE d.id = provider_id AND d.user_id = auth.uid()
    ))
  );

CREATE POLICY "System can create notifications" ON cross_provider_notifications
  FOR INSERT WITH CHECK (true);

-- Function to calculate cross-provider weighted score
CREATE OR REPLACE FUNCTION calculate_cross_provider_score(
  trust_score_param NUMERIC,
  avg_rating_param NUMERIC,
  performance_score_param NUMERIC,
  subscription_tier_param TEXT
) RETURNS NUMERIC AS $$
DECLARE
  trust_weight NUMERIC := 0.4; -- 40%
  rating_weight NUMERIC := 0.3; -- 30%
  performance_weight NUMERIC := 0.2; -- 20%
  subscription_weight NUMERIC := 0.1; -- 10%
  
  normalized_trust NUMERIC;
  normalized_rating NUMERIC;
  normalized_performance NUMERIC;
  subscription_bonus NUMERIC;
BEGIN
  -- Normalize trust score (0-100 to 0-1)
  normalized_trust := LEAST(trust_score_param, 100.0) / 100.0;
  
  -- Normalize rating (0-5 to 0-1)
  normalized_rating := LEAST(avg_rating_param, 5.0) / 5.0;
  
  -- Normalize performance (0-100 to 0-1)
  normalized_performance := LEAST(performance_score_param, 100.0) / 100.0;
  
  -- Subscription tier bonus
  subscription_bonus := CASE subscription_tier_param
    WHEN 'premium' THEN 1.0
    WHEN 'standard' THEN 0.7
    WHEN 'basic' THEN 0.4
    ELSE 0.0
  END;
  
  -- Calculate weighted score
  RETURN ROUND(
    (normalized_trust * trust_weight + 
     normalized_rating * rating_weight + 
     normalized_performance * performance_weight +
     subscription_bonus * subscription_weight) * 100, 2
  );
END;
$$ LANGUAGE plpgsql STABLE;

-- Function to update cross-provider leaderboard
CREATE OR REPLACE FUNCTION update_cross_provider_leaderboard() RETURNS void AS $$
DECLARE
  provider_record RECORD;
  new_score NUMERIC;
  global_position_counter INTEGER := 1;
  category_position_counter INTEGER := 1;
  current_provider_type TEXT;
BEGIN
  -- Clear existing leaderboard
  DELETE FROM cross_provider_leaderboard;
  
  -- Insert agents
  INSERT INTO cross_provider_leaderboard (
    provider_id, provider_type, provider_name, provider_logo, provider_email,
    trust_score, avg_rating, performance_score, subscription_tier,
    completed_transactions, weighted_score
  )
  SELECT 
    a.id,
    'agent',
    a.name,
    a.profile_image,
    a.email,
    COALESCE(a.trust_score, 100.0),
    COALESCE(a.rating, 0.0),
    COALESCE(a.performance_score, 0.0),
    COALESCE(a.subscription_tier, 'basic'),
    COALESCE(a.completed_transactions, 0),
    calculate_cross_provider_score(
      COALESCE(a.trust_score, 100.0),
      COALESCE(a.rating, 0.0),
      COALESCE(a.performance_score, 0.0),
      COALESCE(a.subscription_tier, 'basic')
    )
  FROM agents a
  WHERE a.is_verified = true;
  
  -- Insert vendors
  INSERT INTO cross_provider_leaderboard (
    provider_id, provider_type, provider_name, provider_logo, provider_email,
    trust_score, avg_rating, performance_score, subscription_tier,
    completed_transactions, weighted_score
  )
  SELECT 
    v.id,
    'vendor',
    v.business_name,
    v.logo_url,
    v.email,
    COALESCE(v.trust_score, 100.0),
    COALESCE(v.rating, 0.0),
    COALESCE(v.performance_score, 0.0),
    COALESCE(v.subscription_tier, 'basic'),
    COALESCE(v.completed_transactions, v.total_sales, 0),
    calculate_cross_provider_score(
      COALESCE(v.trust_score, 100.0),
      COALESCE(v.rating, 0.0),
      COALESCE(v.performance_score, 0.0),
      COALESCE(v.subscription_tier, 'basic')
    )
  FROM vendors v
  WHERE v.is_active = true AND v.is_verified = true;
  
  -- Insert logistics providers
  INSERT INTO cross_provider_leaderboard (
    provider_id, provider_type, provider_name, provider_logo, provider_email,
    region, trust_score, avg_rating, performance_score, subscription_tier,
    completed_transactions, weighted_score
  )
  SELECT 
    lp.id,
    'logistics',
    lp.company_name,
    lp.logo_url,
    lp.email,
    lp.main_region,
    COALESCE(lp.trust_score, 100.0),
    COALESCE(lp.avg_rating, 0.0),
    COALESCE(lp.performance_score, 0.0),
    COALESCE(lp.subscription_tier, 'basic'),
    COALESCE(lp.completed_deliveries, 0),
    calculate_cross_provider_score(
      COALESCE(lp.trust_score, 100.0),
      COALESCE(lp.avg_rating, 0.0),
      COALESCE(lp.performance_score, 0.0),
      COALESCE(lp.subscription_tier, 'basic')
    )
  FROM logistics_providers lp
  WHERE lp.status = 'approved' AND lp.is_verified = true;
  
  -- Insert service providers
  INSERT INTO cross_provider_leaderboard (
    provider_id, provider_type, provider_name, provider_logo, provider_email,
    trust_score, avg_rating, performance_score, subscription_tier,
    completed_transactions, weighted_score
  )
  SELECT 
    s.id,
    'service',
    COALESCE(s.service_provider_name, s.name),
    s.provider_logo,
    s.provider_email,
    COALESCE(s.trust_score, 100.0),
    COALESCE(s.rating, 0.0),
    COALESCE(s.performance_score, 0.0),
    COALESCE(s.subscription_tier, 'basic'),
    COALESCE(s.completed_transactions, 0),
    calculate_cross_provider_score(
      COALESCE(s.trust_score, 100.0),
      COALESCE(s.rating, 0.0),
      COALESCE(s.performance_score, 0.0),
      COALESCE(s.subscription_tier, 'basic')
    )
  FROM services s
  WHERE s.is_active = true AND s.is_verified = true;
  
  -- Insert developers
  INSERT INTO cross_provider_leaderboard (
    provider_id, provider_type, provider_name, provider_logo, provider_email,
    trust_score, avg_rating, performance_score, subscription_tier,
    completed_transactions, weighted_score
  )
  SELECT 
    d.id,
    'developer',
    d.company_name,
    d.logo_url,
    d.email,
    COALESCE(d.trust_score, 100.0),
    COALESCE(d.rating, 0.0),
    COALESCE(d.performance_score, 0.0),
    COALESCE(d.subscription_tier, 'basic'),
    COALESCE(d.completed_projects, 0),
    calculate_cross_provider_score(
      COALESCE(d.trust_score, 100.0),
      COALESCE(d.rating, 0.0),
      COALESCE(d.performance_score, 0.0),
      COALESCE(d.subscription_tier, 'basic')
    )
  FROM developers d
  WHERE d.is_active = true AND d.is_verified = true;
  
  -- Update global rankings
  FOR provider_record IN 
    SELECT * FROM cross_provider_leaderboard
    ORDER BY weighted_score DESC, completed_transactions DESC
  LOOP
    UPDATE cross_provider_leaderboard 
    SET global_ranking = global_position_counter,
        last_updated = now()
    WHERE id = provider_record.id;
    
    global_position_counter := global_position_counter + 1;
  END LOOP;
  
  -- Update category rankings
  FOR current_provider_type IN 
    SELECT DISTINCT provider_type FROM cross_provider_leaderboard
  LOOP
    category_position_counter := 1;
    
    FOR provider_record IN 
      SELECT * FROM cross_provider_leaderboard
      WHERE provider_type = current_provider_type
      ORDER BY weighted_score DESC, completed_transactions DESC
    LOOP
      UPDATE cross_provider_leaderboard 
      SET category_ranking = category_position_counter
      WHERE id = provider_record.id;
      
      category_position_counter := category_position_counter + 1;
    END LOOP;
  END LOOP;
  
  -- Insert historical data
  INSERT INTO cross_provider_ranking_history (
    provider_id, provider_type, ranking_date, global_position, category_position,
    trust_score, avg_rating, performance_score, weighted_score,
    completed_transactions, subscription_tier, region
  )
  SELECT 
    provider_id, provider_type, CURRENT_DATE, global_ranking, category_ranking,
    trust_score, avg_rating, performance_score, weighted_score,
    completed_transactions, subscription_tier, region
  FROM cross_provider_leaderboard
  ON CONFLICT (provider_id, provider_type, ranking_date) DO UPDATE SET
    global_position = EXCLUDED.global_position,
    category_position = EXCLUDED.category_position,
    trust_score = EXCLUDED.trust_score,
    avg_rating = EXCLUDED.avg_rating,
    performance_score = EXCLUDED.performance_score,
    weighted_score = EXCLUDED.weighted_score,
    completed_transactions = EXCLUDED.completed_transactions,
    subscription_tier = EXCLUDED.subscription_tier;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;