-- Create subscription tiers table
CREATE TABLE IF NOT EXISTS public.subscription_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  role text NOT NULL, -- agent, vendor, logistics_provider
  tier_level text NOT NULL, -- basic, pro, premium
  price_monthly numeric NOT NULL,
  price_quarterly numeric,
  price_yearly numeric,
  max_listings integer,
  featured_listings integer DEFAULT 0,
  is_unlimited_listings boolean DEFAULT false,
  features jsonb DEFAULT '{}',
  is_active boolean DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create user subscriptions table
CREATE TABLE IF NOT EXISTS public.user_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  tier_id uuid NOT NULL REFERENCES subscription_tiers(id),
  status text NOT NULL DEFAULT 'active', -- active, expired, cancelled, pending
  billing_cycle text NOT NULL DEFAULT 'monthly', -- monthly, quarterly, yearly
  amount_paid numeric NOT NULL,
  currency text DEFAULT 'NGN',
  started_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  auto_renew boolean DEFAULT true,
  payment_reference text,
  wallet_transaction_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create withdrawal requests table
CREATE TABLE IF NOT EXISTS public.withdrawal_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  amount numeric NOT NULL,
  currency text DEFAULT 'NGN',
  bank_details jsonb NOT NULL,
  status text NOT NULL DEFAULT 'pending', -- pending, approved, rejected, processed
  admin_notes text,
  processed_by uuid,
  processed_at timestamptz,
  wallet_transaction_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create subscription notifications table
CREATE TABLE IF NOT EXISTS public.subscription_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  subscription_id uuid NOT NULL REFERENCES user_subscriptions(id),
  notification_type text NOT NULL, -- expiry_reminder, renewal_success, renewal_failed
  days_before_expiry integer,
  sent_at timestamptz,
  is_sent boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.subscription_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.withdrawal_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for subscription_tiers
CREATE POLICY "Everyone can view active subscription tiers" 
ON public.subscription_tiers 
FOR SELECT 
USING (is_active = true);

-- RLS Policies for user_subscriptions
CREATE POLICY "Users can view their own subscriptions" 
ON public.user_subscriptions 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own subscriptions" 
ON public.user_subscriptions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "System can update subscriptions" 
ON public.user_subscriptions 
FOR UPDATE 
USING (true);

-- RLS Policies for withdrawal_requests
CREATE POLICY "Users can manage their own withdrawal requests" 
ON public.withdrawal_requests 
FOR ALL 
USING (auth.uid() = user_id);

-- RLS Policies for subscription_notifications
CREATE POLICY "Users can view their own subscription notifications" 
ON public.subscription_notifications 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "System can create subscription notifications" 
ON public.subscription_notifications 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "System can update subscription notifications" 
ON public.subscription_notifications 
FOR UPDATE 
USING (true);

-- Add triggers for updated_at timestamps
CREATE TRIGGER update_subscription_tiers_updated_at 
BEFORE UPDATE ON subscription_tiers 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_subscriptions_updated_at 
BEFORE UPDATE ON user_subscriptions 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_withdrawal_requests_updated_at 
BEFORE UPDATE ON withdrawal_requests 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default subscription tiers for Nigerian market
INSERT INTO subscription_tiers (name, description, role, tier_level, price_monthly, price_quarterly, price_yearly, max_listings, featured_listings, features) VALUES
-- Agent tiers
('Agent Basic', 'Perfect for new agents starting their property business', 'agent', 'basic', 15000, 40000, 150000, 5, 0, '{"priority_support": false, "analytics": "basic", "verification_badge": false}'),
('Agent Pro', 'Ideal for growing agents with multiple properties', 'agent', 'pro', 35000, 95000, 350000, 20, 3, '{"priority_support": true, "analytics": "advanced", "verification_badge": true, "featured_placement": true}'),
('Agent Premium', 'For established agents with large property portfolios', 'agent', 'premium', 65000, 175000, 650000, 0, 10, '{"priority_support": true, "analytics": "premium", "verification_badge": true, "featured_placement": true, "lead_generation": true}'),

-- Vendor tiers
('Vendor Basic', 'Start selling furniture and home services', 'vendor', 'basic', 12000, 30000, 120000, 10, 0, '{"commission_rate": "5%", "priority_support": false, "analytics": "basic"}'),
('Vendor Pro', 'Grow your business with more visibility', 'vendor', 'pro', 28000, 75000, 280000, 50, 5, '{"commission_rate": "4%", "priority_support": true, "analytics": "advanced", "featured_placement": true}'),
('Vendor Premium', 'Maximum exposure for your products and services', 'vendor', 'premium', 55000, 145000, 550000, 0, 15, '{"commission_rate": "3%", "priority_support": true, "analytics": "premium", "featured_placement": true, "bulk_upload": true}'),

-- Logistics Provider tiers
('Logistics Basic', 'Start your moving and delivery services', 'logistics_provider', 'basic', 18000, 45000, 180000, 3, 0, '{"commission_rate": "6%", "priority_support": false, "vehicle_tracking": false}'),
('Logistics Pro', 'Expand with multiple vehicles and routes', 'logistics_provider', 'pro', 42000, 110000, 420000, 10, 2, '{"commission_rate": "5%", "priority_support": true, "vehicle_tracking": true, "route_optimization": true}'),
('Logistics Premium', 'Full fleet management and premium features', 'logistics_provider', 'premium', 75000, 195000, 750000, 0, 5, '{"commission_rate": "4%", "priority_support": true, "vehicle_tracking": true, "route_optimization": true, "insurance_coverage": true}');

-- Update unlimited listings flag for premium tiers
UPDATE subscription_tiers SET is_unlimited_listings = true WHERE tier_level = 'premium';

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_status ON user_subscriptions (user_id, status);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_expires_at ON user_subscriptions (expires_at);
CREATE INDEX IF NOT EXISTS idx_withdrawal_requests_status ON withdrawal_requests (status);
CREATE INDEX IF NOT EXISTS idx_subscription_notifications_user_sent ON subscription_notifications (user_id, is_sent);