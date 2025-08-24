-- Update subscription tables to support auto-renewal
ALTER TABLE provider_subscriptions ADD COLUMN IF NOT EXISTS auto_renew BOOLEAN DEFAULT false;
ALTER TABLE provider_subscriptions ADD COLUMN IF NOT EXISTS next_billing_date DATE;
ALTER TABLE provider_subscriptions ADD COLUMN IF NOT EXISTS payment_method_token TEXT;
ALTER TABLE provider_subscriptions ADD COLUMN IF NOT EXISTS billing_provider TEXT DEFAULT 'paystack';
ALTER TABLE provider_subscriptions ADD COLUMN IF NOT EXISTS renewal_attempts INTEGER DEFAULT 0;
ALTER TABLE provider_subscriptions ADD COLUMN IF NOT EXISTS last_renewal_attempt TIMESTAMP WITH TIME ZONE;
ALTER TABLE provider_subscriptions ADD COLUMN IF NOT EXISTS renewal_failure_reason TEXT;

-- Update featured listings to support auto-renewal
ALTER TABLE featured_listings ADD COLUMN IF NOT EXISTS auto_renew BOOLEAN DEFAULT false;
ALTER TABLE featured_listings ADD COLUMN IF NOT EXISTS next_billing_date DATE;
ALTER TABLE featured_listings ADD COLUMN IF NOT EXISTS payment_method_token TEXT;
ALTER TABLE featured_listings ADD COLUMN IF NOT EXISTS billing_provider TEXT DEFAULT 'paystack';
ALTER TABLE featured_listings ADD COLUMN IF NOT EXISTS renewal_attempts INTEGER DEFAULT 0;
ALTER TABLE featured_listings ADD COLUMN IF NOT EXISTS last_renewal_attempt TIMESTAMP WITH TIME ZONE;
ALTER TABLE featured_listings ADD COLUMN IF NOT EXISTS renewal_failure_reason TEXT;

-- Create payment methods table for stored payment information
CREATE TABLE IF NOT EXISTS payment_methods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  provider_type TEXT NOT NULL,
  provider_id UUID NOT NULL,
  payment_provider TEXT NOT NULL DEFAULT 'paystack',
  authorization_code TEXT NOT NULL,
  card_type TEXT,
  last_4_digits TEXT,
  expiry_month INTEGER,
  expiry_year INTEGER,
  bank_name TEXT,
  account_name TEXT,
  is_default BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create billing history table
CREATE TABLE IF NOT EXISTS billing_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  provider_type TEXT NOT NULL,
  provider_id UUID NOT NULL,
  billing_type TEXT NOT NULL, -- 'subscription' or 'featured_listing'
  reference_id UUID NOT NULL, -- subscription_id or featured_listing_id
  amount NUMERIC NOT NULL,
  currency TEXT DEFAULT 'NGN',
  payment_provider TEXT NOT NULL,
  payment_reference TEXT NOT NULL,
  authorization_code TEXT,
  billing_cycle TEXT, -- 'monthly', 'weekly', 'daily'
  status TEXT DEFAULT 'pending', -- 'pending', 'successful', 'failed', 'cancelled'
  failure_reason TEXT,
  transaction_date TIMESTAMP WITH TIME ZONE DEFAULT now(),
  next_billing_date DATE,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create subscription notifications table
CREATE TABLE IF NOT EXISTS subscription_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  provider_type TEXT NOT NULL,
  provider_id UUID NOT NULL,
  notification_type TEXT NOT NULL, -- 'renewal_reminder', 'renewal_success', 'renewal_failed', 'cancellation'
  reference_type TEXT NOT NULL, -- 'subscription' or 'featured_listing'
  reference_id UUID NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  scheduled_for TIMESTAMP WITH TIME ZONE NOT NULL,
  sent_at TIMESTAMP WITH TIME ZONE,
  is_sent BOOLEAN DEFAULT false,
  delivery_method TEXT DEFAULT 'in_app', -- 'in_app', 'email', 'sms'
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on new tables
ALTER TABLE payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_notifications ENABLE ROW LEVEL SECURITY;

-- RLS policies for payment_methods
CREATE POLICY "Users can manage their payment methods" ON payment_methods
FOR ALL USING (user_id = auth.uid());

CREATE POLICY "System can manage payment methods" ON payment_methods
FOR ALL USING (true) WITH CHECK (true);

-- RLS policies for billing_history
CREATE POLICY "Users can view their billing history" ON billing_history
FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "System can manage billing history" ON billing_history
FOR ALL USING (true) WITH CHECK (true);

-- RLS policies for subscription_notifications
CREATE POLICY "Users can view their notifications" ON subscription_notifications
FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can update their notifications" ON subscription_notifications
FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "System can manage notifications" ON subscription_notifications
FOR ALL USING (true) WITH CHECK (true);

-- Function to calculate next billing date
CREATE OR REPLACE FUNCTION calculate_next_billing_date(
  billing_cycle TEXT,
  base_date DATE DEFAULT NULL
)
RETURNS DATE
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
  IF base_date IS NULL THEN
    base_date := CURRENT_DATE;
  END IF;
  
  CASE billing_cycle
    WHEN 'daily' THEN
      RETURN base_date + INTERVAL '1 day';
    WHEN 'weekly' THEN
      RETURN base_date + INTERVAL '1 week';
    WHEN 'monthly' THEN
      RETURN base_date + INTERVAL '1 month';
    ELSE
      RETURN base_date + INTERVAL '1 month';
  END CASE;
END;
$$;