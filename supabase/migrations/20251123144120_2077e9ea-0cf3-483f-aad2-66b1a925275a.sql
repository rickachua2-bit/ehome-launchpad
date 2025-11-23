-- Create addon_catalog table
CREATE TABLE addon_catalog (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  addon_type TEXT NOT NULL CHECK (addon_type IN ('ai_360_tour', 'ai_calling_agent', 'verified_leads')),
  name TEXT NOT NULL,
  description TEXT,
  monthly_price_agent NUMERIC NOT NULL,
  monthly_price_developer NUMERIC NOT NULL,
  features JSONB DEFAULT '[]'::jsonb,
  usage_limits JSONB DEFAULT '{}'::jsonb,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create user_addon_subscriptions table
CREATE TABLE user_addon_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_type TEXT NOT NULL CHECK (user_type IN ('agent', 'developer')),
  addon_id UUID NOT NULL REFERENCES addon_catalog(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled', 'pending')),
  started_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ,
  monthly_amount NUMERIC NOT NULL,
  auto_renewal BOOLEAN DEFAULT true,
  payment_reference TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, addon_id)
);

-- Create ai_360_tours table
CREATE TABLE ai_360_tours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_type TEXT NOT NULL CHECK (user_type IN ('agent', 'developer')),
  tour_name TEXT,
  tour_data JSONB DEFAULT '[]'::jsonb,
  source_images JSONB DEFAULT '[]'::jsonb,
  generation_status TEXT NOT NULL DEFAULT 'processing' CHECK (generation_status IN ('processing', 'completed', 'failed')),
  ai_model_used TEXT DEFAULT 'google/gemini-2.5-flash-image-preview',
  error_message TEXT,
  views_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create addon_usage_tracking table
CREATE TABLE addon_usage_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id UUID NOT NULL REFERENCES user_addon_subscriptions(id) ON DELETE CASCADE,
  addon_type TEXT NOT NULL,
  usage_date DATE DEFAULT CURRENT_DATE,
  usage_count INTEGER DEFAULT 1,
  usage_metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create indexes
CREATE INDEX idx_user_addon_subscriptions_user_id ON user_addon_subscriptions(user_id);
CREATE INDEX idx_user_addon_subscriptions_status ON user_addon_subscriptions(status);
CREATE INDEX idx_ai_360_tours_property_id ON ai_360_tours(property_id);
CREATE INDEX idx_ai_360_tours_user_id ON ai_360_tours(user_id);
CREATE INDEX idx_ai_360_tours_status ON ai_360_tours(generation_status);
CREATE INDEX idx_addon_usage_tracking_subscription ON addon_usage_tracking(subscription_id);
CREATE INDEX idx_addon_usage_tracking_date ON addon_usage_tracking(usage_date);

-- Enable RLS
ALTER TABLE addon_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_addon_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_360_tours ENABLE ROW LEVEL SECURITY;
ALTER TABLE addon_usage_tracking ENABLE ROW LEVEL SECURITY;

-- RLS Policies for addon_catalog
CREATE POLICY "Anyone can view active addons"
ON addon_catalog FOR SELECT
TO public
USING (is_active = true);

-- RLS Policies for user_addon_subscriptions
CREATE POLICY "Users can view their own addon subscriptions"
ON user_addon_subscriptions FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own addon subscriptions"
ON user_addon_subscriptions FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own addon subscriptions"
ON user_addon_subscriptions FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- RLS Policies for ai_360_tours
CREATE POLICY "Users can view their own 360 tours"
ON ai_360_tours FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view completed tours for properties"
ON ai_360_tours FOR SELECT
TO public
USING (generation_status = 'completed');

CREATE POLICY "Users can create their own 360 tours"
ON ai_360_tours FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own 360 tours"
ON ai_360_tours FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own 360 tours"
ON ai_360_tours FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- RLS Policies for addon_usage_tracking
CREATE POLICY "Users can view their own usage tracking"
ON addon_usage_tracking FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_addon_subscriptions
    WHERE user_addon_subscriptions.id = addon_usage_tracking.subscription_id
    AND user_addon_subscriptions.user_id = auth.uid()
  )
);

-- Seed initial AI 360 Tour addon
INSERT INTO addon_catalog (addon_type, name, description, monthly_price_agent, monthly_price_developer, features, usage_limits)
VALUES (
  'ai_360_tour',
  'AI Virtual 360 Tour Generator',
  'Generate stunning 360° virtual tours of your properties using AI. Upload 5-10 images and let AI create immersive panoramic experiences.',
  10000,
  15000,
  '["AI-powered 360° panoramic views", "Interactive hotspot navigation", "Unlimited property tours", "Mobile & desktop optimized", "Embed in property listings", "Automatic room detection", "High-quality 4K output"]'::jsonb,
  '{"tours_per_month": -1, "images_per_tour": 10, "max_file_size_mb": 5}'::jsonb
);

-- Create storage bucket for 360 tours
INSERT INTO storage.buckets (id, name, public)
VALUES ('360-tours', '360-tours', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for 360 tours
CREATE POLICY "Users can upload their own 360 tours"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = '360-tours' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Anyone can view 360 tours"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = '360-tours');

CREATE POLICY "Users can update their own 360 tours"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = '360-tours' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can delete their own 360 tours"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = '360-tours' AND (storage.foldername(name))[1] = auth.uid()::text);