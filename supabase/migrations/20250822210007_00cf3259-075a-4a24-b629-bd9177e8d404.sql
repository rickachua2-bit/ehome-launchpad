-- Create wallets table
CREATE TABLE public.wallets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  balance DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  currency TEXT NOT NULL DEFAULT 'NGN',
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_transaction_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create wallet transactions table
CREATE TABLE public.wallet_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  wallet_id UUID NOT NULL,
  user_id UUID NOT NULL,
  transaction_type TEXT NOT NULL, -- 'credit', 'debit'
  transaction_category TEXT NOT NULL, -- 'top_up', 'withdrawal', 'payment', 'refund', 'commission', 'subscription'
  amount DECIMAL(15,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'NGN',
  reference_id TEXT NOT NULL UNIQUE,
  payment_method TEXT, -- 'paystack', 'flutterwave', 'stripe', 'mobile_money', 'crypto', 'wallet'
  payment_reference TEXT,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'cancelled'
  metadata JSONB DEFAULT '{}',
  processed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create subscription plans table
CREATE TABLE public.subscription_plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  user_role TEXT NOT NULL, -- 'agent', 'vendor', 'logistics_provider'
  tier TEXT NOT NULL, -- 'basic', 'pro', 'premium'
  price_monthly DECIMAL(10,2) NOT NULL,
  price_yearly DECIMAL(10,2) NOT NULL,
  features JSONB NOT NULL DEFAULT '{}', -- max_listings, featured_placement, etc.
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  UNIQUE(user_role, tier)
);

-- Create user subscriptions table
CREATE TABLE public.user_subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  subscription_plan_id UUID NOT NULL,
  status TEXT NOT NULL DEFAULT 'active', -- 'active', 'expired', 'cancelled', 'suspended'
  billing_cycle TEXT NOT NULL, -- 'monthly', 'yearly'
  start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE NOT NULL,
  auto_renew BOOLEAN NOT NULL DEFAULT true,
  last_payment_date TIMESTAMP WITH TIME ZONE,
  next_payment_date TIMESTAMP WITH TIME ZONE,
  payment_method TEXT, -- 'wallet', 'paystack', 'flutterwave', etc.
  usage_stats JSONB DEFAULT '{}', -- current_listings, featured_count, etc.
  cancelled_at TIMESTAMP WITH TIME ZONE,
  cancellation_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create withdrawal requests table
CREATE TABLE public.withdrawal_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  wallet_id UUID NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'NGN',
  withdrawal_method TEXT NOT NULL, -- 'bank_transfer', 'mobile_money'
  account_details JSONB NOT NULL, -- bank account, mobile money details
  reference_id TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'approved', 'rejected', 'processed'
  admin_notes TEXT,
  approved_by UUID,
  approved_at TIMESTAMP WITH TIME ZONE,
  processed_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create commission settings table
CREATE TABLE public.commission_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_role TEXT NOT NULL UNIQUE, -- 'agent', 'vendor', 'logistics_provider'
  commission_type TEXT NOT NULL, -- 'percentage', 'fixed'
  commission_value DECIMAL(10,4) NOT NULL, -- percentage (0.05 = 5%) or fixed amount
  minimum_amount DECIMAL(10,2) DEFAULT 0.00,
  maximum_amount DECIMAL(10,2),
  applies_to TEXT[], -- ['property_sale', 'property_rent', 'service_booking', 'product_sale']
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create subscription notifications table
CREATE TABLE public.subscription_notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  subscription_id UUID NOT NULL,
  notification_type TEXT NOT NULL, -- 'renewal_reminder', 'expired', 'cancelled', 'payment_failed'
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  scheduled_for TIMESTAMP WITH TIME ZONE NOT NULL,
  sent_at TIMESTAMP WITH TIME ZONE,
  email_sent BOOLEAN DEFAULT false,
  in_app_sent BOOLEAN DEFAULT false,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'sent', 'failed'
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.withdrawal_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commission_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for wallets
CREATE POLICY "Users can view their own wallet" 
ON public.wallets FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "System can create wallets" 
ON public.wallets FOR INSERT 
WITH CHECK (true);

CREATE POLICY "System can update wallets" 
ON public.wallets FOR UPDATE 
USING (true);

-- RLS Policies for wallet transactions
CREATE POLICY "Users can view their own transactions" 
ON public.wallet_transactions FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "System can create transactions" 
ON public.wallet_transactions FOR INSERT 
WITH CHECK (true);

CREATE POLICY "System can update transactions" 
ON public.wallet_transactions FOR UPDATE 
USING (true);

-- RLS Policies for subscription plans
CREATE POLICY "Everyone can view active subscription plans" 
ON public.subscription_plans FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admins can manage subscription plans" 
ON public.subscription_plans FOR ALL 
USING (true); -- This will be restricted in the application layer

-- RLS Policies for user subscriptions
CREATE POLICY "Users can view their own subscriptions" 
ON public.user_subscriptions FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own subscriptions" 
ON public.user_subscriptions FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "System can update subscriptions" 
ON public.user_subscriptions FOR UPDATE 
USING (true);

-- RLS Policies for withdrawal requests
CREATE POLICY "Users can view their own withdrawal requests" 
ON public.withdrawal_requests FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own withdrawal requests" 
ON public.withdrawal_requests FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "System can update withdrawal requests" 
ON public.withdrawal_requests FOR UPDATE 
USING (true);

-- RLS Policies for commission settings
CREATE POLICY "Everyone can view commission settings" 
ON public.commission_settings FOR SELECT 
USING (true);

CREATE POLICY "Admins can manage commission settings" 
ON public.commission_settings FOR ALL 
USING (true); -- This will be restricted in the application layer

-- RLS Policies for subscription notifications
CREATE POLICY "Users can view their own notifications" 
ON public.subscription_notifications FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "System can manage notifications" 
ON public.subscription_notifications FOR ALL 
USING (true);

-- Create indexes for better performance
CREATE INDEX idx_wallets_user_id ON public.wallets(user_id);
CREATE INDEX idx_wallet_transactions_wallet_id ON public.wallet_transactions(wallet_id);
CREATE INDEX idx_wallet_transactions_user_id ON public.wallet_transactions(user_id, created_at DESC);
CREATE INDEX idx_wallet_transactions_reference ON public.wallet_transactions(reference_id);
CREATE INDEX idx_subscription_plans_role_tier ON public.subscription_plans(user_role, tier);
CREATE INDEX idx_user_subscriptions_user_id ON public.user_subscriptions(user_id, status);
CREATE INDEX idx_user_subscriptions_expiry ON public.user_subscriptions(end_date, status);
CREATE INDEX idx_withdrawal_requests_user_id ON public.withdrawal_requests(user_id, created_at DESC);
CREATE INDEX idx_withdrawal_requests_status ON public.withdrawal_requests(status, created_at);
CREATE INDEX idx_subscription_notifications_user ON public.subscription_notifications(user_id, status);
CREATE INDEX idx_subscription_notifications_scheduled ON public.subscription_notifications(scheduled_for, status);

-- Add foreign key constraints
ALTER TABLE public.wallets ADD CONSTRAINT fk_wallets_user_id 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.wallet_transactions ADD CONSTRAINT fk_wallet_transactions_wallet_id 
  FOREIGN KEY (wallet_id) REFERENCES public.wallets(id) ON DELETE CASCADE;

ALTER TABLE public.wallet_transactions ADD CONSTRAINT fk_wallet_transactions_user_id 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.user_subscriptions ADD CONSTRAINT fk_user_subscriptions_user_id 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.user_subscriptions ADD CONSTRAINT fk_user_subscriptions_plan_id 
  FOREIGN KEY (subscription_plan_id) REFERENCES public.subscription_plans(id) ON DELETE RESTRICT;

ALTER TABLE public.withdrawal_requests ADD CONSTRAINT fk_withdrawal_requests_user_id 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.withdrawal_requests ADD CONSTRAINT fk_withdrawal_requests_wallet_id 
  FOREIGN KEY (wallet_id) REFERENCES public.wallets(id) ON DELETE CASCADE;

ALTER TABLE public.subscription_notifications ADD CONSTRAINT fk_subscription_notifications_user_id 
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.subscription_notifications ADD CONSTRAINT fk_subscription_notifications_subscription_id 
  FOREIGN KEY (subscription_id) REFERENCES public.user_subscriptions(id) ON DELETE CASCADE;

-- Create triggers for updated_at columns
CREATE TRIGGER update_wallets_updated_at
  BEFORE UPDATE ON public.wallets
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_wallet_transactions_updated_at
  BEFORE UPDATE ON public.wallet_transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_subscription_plans_updated_at
  BEFORE UPDATE ON public.subscription_plans
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_subscriptions_updated_at
  BEFORE UPDATE ON public.user_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_withdrawal_requests_updated_at
  BEFORE UPDATE ON public.withdrawal_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_commission_settings_updated_at
  BEFORE UPDATE ON public.commission_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to generate transaction reference
CREATE OR REPLACE FUNCTION public.generate_transaction_reference()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN 'TXN' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 100000)::text, 5, '0');
END;
$$;

-- Function to generate withdrawal reference
CREATE OR REPLACE FUNCTION public.generate_withdrawal_reference()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN 'WDR' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 100000)::text, 5, '0');
END;
$$;

-- Function to update wallet balance after transaction
CREATE OR REPLACE FUNCTION public.update_wallet_balance()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    IF NEW.transaction_type = 'credit' THEN
      UPDATE public.wallets 
      SET 
        balance = balance + NEW.amount,
        last_transaction_at = NEW.processed_at,
        updated_at = now()
      WHERE id = NEW.wallet_id;
    ELSIF NEW.transaction_type = 'debit' THEN
      UPDATE public.wallets 
      SET 
        balance = balance - NEW.amount,
        last_transaction_at = NEW.processed_at,
        updated_at = now()
      WHERE id = NEW.wallet_id;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger to update wallet balance when transaction status changes
CREATE TRIGGER update_wallet_balance_on_transaction
  AFTER UPDATE ON public.wallet_transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_wallet_balance();

-- Function to check subscription expiry and update status
CREATE OR REPLACE FUNCTION public.check_subscription_expiry()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Check if subscription has expired
  IF NEW.end_date <= now() AND NEW.status = 'active' THEN
    NEW.status = 'expired';
    NEW.updated_at = now();
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger to automatically expire subscriptions
CREATE TRIGGER check_subscription_expiry_trigger
  BEFORE UPDATE ON public.user_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION public.check_subscription_expiry();

-- Insert default subscription plans
INSERT INTO public.subscription_plans (name, description, user_role, tier, price_monthly, price_yearly, features) VALUES
-- Agent plans
('Agent Basic', 'Perfect for new agents getting started', 'agent', 'basic', 5000.00, 50000.00, '{"max_listings": 5, "featured_placement": false, "priority_support": false, "analytics": "basic"}'),
('Agent Pro', 'For established agents with growing portfolios', 'agent', 'pro', 15000.00, 150000.00, '{"max_listings": 20, "featured_placement": true, "priority_support": true, "analytics": "advanced", "custom_branding": true}'),
('Agent Premium', 'Unlimited power for top-performing agents', 'agent', 'premium', 30000.00, 300000.00, '{"max_listings": -1, "featured_placement": true, "priority_support": true, "analytics": "premium", "custom_branding": true, "lead_generation": true}'),

-- Vendor plans
('Vendor Basic', 'Essential plan for service providers', 'vendor', 'basic', 3000.00, 30000.00, '{"max_services": 5, "featured_placement": false, "priority_support": false, "booking_management": "basic"}'),
('Vendor Pro', 'Advanced features for growing businesses', 'vendor', 'pro', 10000.00, 100000.00, '{"max_services": 20, "featured_placement": true, "priority_support": true, "booking_management": "advanced", "promotional_tools": true}'),
('Vendor Premium', 'Complete solution for established businesses', 'vendor', 'premium', 20000.00, 200000.00, '{"max_services": -1, "featured_placement": true, "priority_support": true, "booking_management": "premium", "promotional_tools": true, "analytics_dashboard": true}'),

-- Logistics Provider plans
('Logistics Basic', 'Start your logistics business', 'logistics_provider', 'basic', 4000.00, 40000.00, '{"max_vehicles": 5, "featured_placement": false, "priority_support": false, "route_optimization": false}'),
('Logistics Pro', 'Scale your fleet operations', 'logistics_provider', 'pro', 12000.00, 120000.00, '{"max_vehicles": 20, "featured_placement": true, "priority_support": true, "route_optimization": true, "fleet_management": true}'),
('Logistics Premium', 'Enterprise-level logistics solutions', 'logistics_provider', 'premium', 25000.00, 250000.00, '{"max_vehicles": -1, "featured_placement": true, "priority_support": true, "route_optimization": true, "fleet_management": true, "advanced_analytics": true}');

-- Insert default commission settings
INSERT INTO public.commission_settings (user_role, commission_type, commission_value, applies_to) VALUES
('agent', 'percentage', 0.03, ARRAY['property_sale', 'property_rent']),
('vendor', 'percentage', 0.05, ARRAY['service_booking']),
('logistics_provider', 'percentage', 0.10, ARRAY['logistics_booking']);