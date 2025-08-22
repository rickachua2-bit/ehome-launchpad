-- AI Recommendations & Digital Escrow Module Database Schema

-- User preferences for AI recommendations
CREATE TABLE public.user_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  property_types TEXT[] DEFAULT '{}',
  preferred_locations TEXT[] DEFAULT '{}',
  min_price NUMERIC,
  max_price NUMERIC,
  bedrooms INTEGER,
  bathrooms INTEGER,
  amenities TEXT[] DEFAULT '{}',
  commute_preferences JSONB DEFAULT '{}',
  lifestyle_tags TEXT[] DEFAULT '{}',
  income_range TEXT,
  family_size INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Property browsing history for recommendation ML training
CREATE TABLE public.property_views (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id UUID NOT NULL,
  view_duration INTEGER, -- seconds spent viewing
  interaction_type TEXT NOT NULL, -- 'view', 'favorite', 'contact', 'skip'
  device_type TEXT,
  referrer_source TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- AI recommendation results cache
CREATE TABLE public.recommendation_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id UUID NOT NULL,
  recommendation_type TEXT NOT NULL, -- 'personalized', 'trending', 'similar'
  confidence_score NUMERIC DEFAULT 0.0,
  ranking_position INTEGER,
  algorithm_version TEXT DEFAULT 'v1.0',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + interval '24 hours')
);

-- Digital Escrow Transactions
CREATE TABLE public.escrow_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  transaction_reference TEXT NOT NULL DEFAULT ('ESC' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0')),
  payer_id UUID NOT NULL REFERENCES auth.users(id),
  payee_id UUID NOT NULL REFERENCES auth.users(id),
  property_id UUID,
  service_booking_id UUID,
  order_id UUID,
  escrow_type TEXT NOT NULL, -- 'property_rent', 'property_purchase', 'service_payment', 'product_payment'
  amount NUMERIC NOT NULL,
  currency TEXT DEFAULT 'NGN',
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'funded', 'released', 'refunded', 'disputed'
  payment_method TEXT,
  payment_reference TEXT,
  terms_conditions TEXT,
  release_conditions JSONB DEFAULT '{}',
  funded_at TIMESTAMP WITH TIME ZONE,
  released_at TIMESTAMP WITH TIME ZONE,
  dispute_raised_at TIMESTAMP WITH TIME ZONE,
  dispute_reason TEXT,
  admin_notes TEXT,
  auto_release_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(transaction_reference)
);

-- Escrow transaction events/timeline
CREATE TABLE public.escrow_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  escrow_id UUID NOT NULL REFERENCES public.escrow_transactions(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL, -- 'created', 'funded', 'payer_confirmed', 'payee_confirmed', 'released', 'disputed', 'refunded'
  actor_id UUID REFERENCES auth.users(id),
  event_description TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- User verification levels for trust system
CREATE TABLE public.user_verifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  verification_type TEXT NOT NULL, -- 'identity', 'income', 'employment', 'bank_account', 'property_ownership'
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'verified', 'rejected', 'expired'
  document_urls TEXT[] DEFAULT '{}',
  verified_by UUID REFERENCES auth.users(id),
  verification_data JSONB DEFAULT '{}',
  verified_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, verification_type)
);

-- Enable Row Level Security
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recommendation_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.escrow_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.escrow_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_verifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_preferences
CREATE POLICY "Users can manage their own preferences" 
ON public.user_preferences FOR ALL 
USING (auth.uid() = user_id);

-- RLS Policies for property_views
CREATE POLICY "Users can create their own property views" 
ON public.property_views FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "System can view all property views for analytics" 
ON public.property_views FOR SELECT 
USING (true);

-- RLS Policies for recommendation_results
CREATE POLICY "Users can view their own recommendations" 
ON public.recommendation_results FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "System can create recommendations" 
ON public.recommendation_results FOR ALL 
USING (true);

-- RLS Policies for escrow_transactions
CREATE POLICY "Users can view escrow transactions they're involved in" 
ON public.escrow_transactions FOR SELECT 
USING (auth.uid() = payer_id OR auth.uid() = payee_id);

CREATE POLICY "Users can create escrow transactions as payer" 
ON public.escrow_transactions FOR INSERT 
WITH CHECK (auth.uid() = payer_id);

CREATE POLICY "Users can update escrow transactions they're involved in" 
ON public.escrow_transactions FOR UPDATE 
USING (auth.uid() = payer_id OR auth.uid() = payee_id);

-- RLS Policies for escrow_events
CREATE POLICY "Users can view escrow events for their transactions" 
ON public.escrow_events FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.escrow_transactions et 
  WHERE et.id = escrow_events.escrow_id 
  AND (et.payer_id = auth.uid() OR et.payee_id = auth.uid())
));

CREATE POLICY "System can create escrow events" 
ON public.escrow_events FOR INSERT 
WITH CHECK (true);

-- RLS Policies for user_verifications
CREATE POLICY "Users can view their own verifications" 
ON public.user_verifications FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own verification requests" 
ON public.user_verifications FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage all verifications" 
ON public.user_verifications FOR ALL 
USING (true); -- Will be restricted by admin role check in application

-- Create indexes for performance
CREATE INDEX idx_user_preferences_user_id ON public.user_preferences(user_id);
CREATE INDEX idx_property_views_user_id ON public.property_views(user_id);
CREATE INDEX idx_property_views_property_id ON public.property_views(property_id);
CREATE INDEX idx_recommendation_results_user_id ON public.recommendation_results(user_id);
CREATE INDEX idx_recommendation_results_expires_at ON public.recommendation_results(expires_at);
CREATE INDEX idx_escrow_transactions_payer_id ON public.escrow_transactions(payer_id);
CREATE INDEX idx_escrow_transactions_payee_id ON public.escrow_transactions(payee_id);
CREATE INDEX idx_escrow_transactions_status ON public.escrow_transactions(status);
CREATE INDEX idx_escrow_events_escrow_id ON public.escrow_events(escrow_id);
CREATE INDEX idx_user_verifications_user_id ON public.user_verifications(user_id);

-- Add updated_at triggers
CREATE TRIGGER update_user_preferences_updated_at
  BEFORE UPDATE ON public.user_preferences
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_escrow_transactions_updated_at
  BEFORE UPDATE ON public.escrow_transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_verifications_updated_at
  BEFORE UPDATE ON public.user_verifications
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample data for testing
INSERT INTO public.user_preferences (user_id, property_types, preferred_locations, min_price, max_price, bedrooms, bathrooms, amenities, income_range, family_size) VALUES
  ('11111111-1111-1111-1111-111111111111', ARRAY['Apartment', 'House'], ARRAY['Victoria Island', 'Lekki'], 1000000, 5000000, 2, 2, ARRAY['Pool', 'Gym', 'Security'], '500k-1M', 2),
  ('22222222-2222-2222-2222-222222222222', ARRAY['House'], ARRAY['Ikeja', 'Surulere'], 2000000, 8000000, 3, 2, ARRAY['Parking', 'Garden'], '1M-2M', 4)
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO public.escrow_transactions (payer_id, payee_id, property_id, escrow_type, amount, status, terms_conditions) VALUES
  ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333', 'property_rent', 250000, 'funded', 'Monthly rent payment for luxury apartment'),
  ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', 'service_payment', 45000, 'pending', 'Home cleaning service payment');

INSERT INTO public.user_verifications (user_id, verification_type, status, verification_data) VALUES
  ('11111111-1111-1111-1111-111111111111', 'identity', 'verified', '{"document_type": "national_id", "verified_name": "John Doe"}'),
  ('11111111-1111-1111-1111-111111111111', 'income', 'verified', '{"annual_income": 2400000, "employment_status": "employed"}'),
  ('22222222-2222-2222-2222-222222222222', 'identity', 'pending', '{"document_type": "passport", "submitted_date": "2024-03-20"}');