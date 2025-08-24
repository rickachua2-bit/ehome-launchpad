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

-- Function to schedule renewal reminders
CREATE OR REPLACE FUNCTION schedule_renewal_reminders()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Schedule reminders for subscriptions (3 days before renewal)
  INSERT INTO subscription_notifications (
    user_id, provider_type, provider_id, notification_type, reference_type,
    reference_id, title, message, scheduled_for, metadata
  )
  SELECT DISTINCT
    CASE 
      WHEN ps.provider_type = 'agent' THEN ps.provider_id
      WHEN ps.provider_type = 'developer' THEN d.user_id
      WHEN ps.provider_type = 'vendor' THEN v.user_id
      WHEN ps.provider_type = 'logistics' THEN lp.user_id
      WHEN ps.provider_type = 'handyman' THEN s.user_id
    END as user_id,
    ps.provider_type,
    ps.provider_id,
    'renewal_reminder',
    'subscription',
    ps.id,
    'Subscription Renewal Reminder',
    'Your ' || sp.plan_name || ' will renew on ' || ps.next_billing_date || '. Amount: ₦' || sp.price || '. Cancel anytime in your dashboard.',
    (ps.next_billing_date - INTERVAL '3 days')::timestamp with time zone,
    jsonb_build_object(
      'plan_name', sp.plan_name,
      'amount', sp.price,
      'renewal_date', ps.next_billing_date
    )
  FROM provider_subscriptions ps
  JOIN subscription_plans sp ON ps.plan_id = sp.id
  LEFT JOIN developers d ON ps.provider_type = 'developer' AND d.id = ps.provider_id
  LEFT JOIN vendors v ON ps.provider_type = 'vendor' AND v.id = ps.provider_id
  LEFT JOIN logistics_providers lp ON ps.provider_type = 'logistics' AND lp.id = ps.provider_id
  LEFT JOIN services s ON ps.provider_type = 'handyman' AND s.id = ps.provider_id
  WHERE ps.auto_renew = true 
    AND ps.status = 'active'
    AND ps.next_billing_date IS NOT NULL
    AND ps.next_billing_date > CURRENT_DATE
    AND NOT EXISTS (
      SELECT 1 FROM subscription_notifications sn 
      WHERE sn.reference_id = ps.id 
        AND sn.notification_type = 'renewal_reminder'
        AND sn.scheduled_for::date = (ps.next_billing_date - INTERVAL '3 days')::date
    );

  -- Schedule reminders for featured listings (1 day before renewal)
  INSERT INTO subscription_notifications (
    user_id, provider_type, provider_id, notification_type, reference_type,
    reference_id, title, message, scheduled_for, metadata
  )
  SELECT DISTINCT
    CASE 
      WHEN fl.provider_type = 'agent' THEN fl.provider_id
      WHEN fl.provider_type = 'developer' THEN d.user_id
      WHEN fl.provider_type = 'vendor' THEN v.user_id
      WHEN fl.provider_type = 'logistics' THEN lp.user_id
      WHEN fl.provider_type = 'handyman' THEN s.user_id
    END as user_id,
    fl.provider_type,
    fl.provider_id,
    'renewal_reminder',
    'featured_listing',
    fl.id,
    'Featured Listing Renewal Reminder',
    'Your featured listing will renew on ' || fl.next_billing_date || '. Amount: ₦' || fl.price_paid || '. Cancel anytime in your dashboard.',
    (fl.next_billing_date - INTERVAL '1 day')::timestamp with time zone,
    jsonb_build_object(
      'listing_type', fl.listing_type,
      'amount', fl.price_paid,
      'renewal_date', fl.next_billing_date
    )
  FROM featured_listings fl
  LEFT JOIN developers d ON fl.provider_type = 'developer' AND d.id = fl.provider_id
  LEFT JOIN vendors v ON fl.provider_type = 'vendor' AND v.id = fl.provider_id
  LEFT JOIN logistics_providers lp ON fl.provider_type = 'logistics' AND lp.id = fl.provider_id
  LEFT JOIN services s ON fl.provider_type = 'handyman' AND s.id = fl.provider_id
  WHERE fl.auto_renew = true 
    AND fl.is_active = true
    AND fl.next_billing_date IS NOT NULL
    AND fl.next_billing_date > CURRENT_DATE
    AND NOT EXISTS (
      SELECT 1 FROM subscription_notifications sn 
      WHERE sn.reference_id = fl.id 
        AND sn.notification_type = 'renewal_reminder'
        AND sn.scheduled_for::date = (fl.next_billing_date - INTERVAL '1 day')::date
    );
END;
$$;

-- Function to calculate next billing date
CREATE OR REPLACE FUNCTION calculate_next_billing_date(
  billing_cycle TEXT,
  current_date DATE DEFAULT CURRENT_DATE
)
RETURNS DATE
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
  CASE billing_cycle
    WHEN 'daily' THEN
      RETURN current_date + INTERVAL '1 day';
    WHEN 'weekly' THEN
      RETURN current_date + INTERVAL '1 week';
    WHEN 'monthly' THEN
      RETURN current_date + INTERVAL '1 month';
    ELSE
      RETURN current_date + INTERVAL '1 month';
  END CASE;
END;
$$;