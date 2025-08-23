-- Create subscription tiers table
CREATE TABLE public.subscription_tiers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  role TEXT NOT NULL, -- 'agent', 'vendor', 'logistics_provider', etc.
  tier_level TEXT NOT NULL, -- 'basic', 'pro', 'premium'
  price_monthly NUMERIC NOT NULL,
  price_quarterly NUMERIC,
  price_yearly NUMERIC,
  max_listings INTEGER,
  featured_listings INTEGER NOT NULL DEFAULT 0,
  is_unlimited_listings BOOLEAN NOT NULL DEFAULT false,
  features JSONB NOT NULL DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user subscriptions table
CREATE TABLE public.user_subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  tier_id UUID NOT NULL REFERENCES public.subscription_tiers(id),
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'active', 'expired', 'cancelled'
  billing_cycle TEXT NOT NULL, -- 'monthly', 'quarterly', 'yearly'
  amount_paid NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'NGN',
  started_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  auto_renew BOOLEAN NOT NULL DEFAULT true,
  payment_reference TEXT,
  payment_method TEXT DEFAULT 'paystack',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create subscription notifications table
CREATE TABLE public.subscription_notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  subscription_id UUID NOT NULL REFERENCES public.user_subscriptions(id),
  notification_type TEXT NOT NULL, -- 'expiry_warning', 'expired', 'renewed'
  days_before_expiry INTEGER,
  sent_at TIMESTAMP WITH TIME ZONE,
  is_sent BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.subscription_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for subscription_tiers
CREATE POLICY "Subscription tiers are viewable by everyone"
ON public.subscription_tiers
FOR SELECT
USING (is_active = true);

-- RLS Policies for user_subscriptions
CREATE POLICY "Users can view their own subscriptions"
ON public.user_subscriptions
FOR SELECT
USING (user_id::text = auth.uid()::text);

CREATE POLICY "Users can create their own subscriptions"
ON public.user_subscriptions
FOR INSERT
WITH CHECK (user_id::text = auth.uid()::text);

CREATE POLICY "Users can update their own subscriptions"
ON public.user_subscriptions
FOR UPDATE
USING (user_id::text = auth.uid()::text);

-- RLS Policies for subscription_notifications
CREATE POLICY "Users can view their own notifications"
ON public.subscription_notifications
FOR SELECT
USING (user_id::text = auth.uid()::text);

CREATE POLICY "System can create notifications"
ON public.subscription_notifications
FOR INSERT
WITH CHECK (true);

CREATE POLICY "System can update notifications"
ON public.subscription_notifications
FOR UPDATE
USING (true);

-- Add triggers for updated_at
CREATE TRIGGER update_subscription_tiers_updated_at
BEFORE UPDATE ON public.subscription_tiers
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_subscriptions_updated_at
BEFORE UPDATE ON public.user_subscriptions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample subscription tiers
INSERT INTO public.subscription_tiers (name, description, role, tier_level, price_monthly, price_quarterly, price_yearly, max_listings, featured_listings, is_unlimited_listings, features) VALUES
-- Agent tiers
('Basic Agent', 'Perfect for getting started', 'agent', 'basic', 5000, 13500, 50000, 5, 1, false, '{"priority_support": false, "analytics": "Basic", "verification_badge": false, "featured_placement": false, "lead_generation": false, "commission_rate": "5%"}'),
('Pro Agent', 'For growing real estate professionals', 'agent', 'pro', 15000, 40500, 150000, 25, 5, false, '{"priority_support": true, "analytics": "Advanced", "verification_badge": true, "featured_placement": true, "lead_generation": true, "commission_rate": "3%"}'),
('Premium Agent', 'For top-performing agents', 'agent', 'premium', 35000, 94500, 350000, 0, 15, true, '{"priority_support": true, "analytics": "Premium", "verification_badge": true, "featured_placement": true, "lead_generation": true, "bulk_upload": true, "commission_rate": "2%"}'),

-- Vendor tiers
('Basic Vendor', 'Start selling your services', 'vendor', 'basic', 8000, 21600, 80000, 10, 2, false, '{"priority_support": false, "analytics": "Basic", "verification_badge": false, "featured_placement": false, "commission_rate": "8%"}'),
('Pro Vendor', 'Grow your service business', 'vendor', 'pro', 20000, 54000, 200000, 50, 10, false, '{"priority_support": true, "analytics": "Advanced", "verification_badge": true, "featured_placement": true, "lead_generation": true, "commission_rate": "5%"}'),
('Premium Vendor', 'Maximum exposure and tools', 'vendor', 'premium', 45000, 121500, 450000, 0, 25, true, '{"priority_support": true, "analytics": "Premium", "verification_badge": true, "featured_placement": true, "lead_generation": true, "bulk_upload": true, "commission_rate": "3%"}'),

-- Logistics Provider tiers
('Basic Logistics', 'Start your logistics business', 'logistics_provider', 'basic', 12000, 32400, 120000, 15, 3, false, '{"priority_support": false, "analytics": "Basic", "vehicle_tracking": false, "route_optimization": false, "insurance_coverage": false, "commission_rate": "7%"}'),
('Pro Logistics', 'Advanced fleet management', 'logistics_provider', 'pro', 30000, 81000, 300000, 75, 15, false, '{"priority_support": true, "analytics": "Advanced", "vehicle_tracking": true, "route_optimization": true, "insurance_coverage": true, "commission_rate": "4%"}'),
('Premium Logistics', 'Enterprise logistics solution', 'logistics_provider', 'premium', 65000, 175500, 650000, 0, 35, true, '{"priority_support": true, "analytics": "Premium", "vehicle_tracking": true, "route_optimization": true, "insurance_coverage": true, "bulk_upload": true, "commission_rate": "2%"}')