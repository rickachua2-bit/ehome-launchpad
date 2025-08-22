-- Create wallets table for user balance management
CREATE TABLE public.wallets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  balance DECIMAL(15,2) DEFAULT 0.00,
  currency TEXT DEFAULT 'NGN',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create wallet_transactions table for all wallet activities
CREATE TABLE public.wallet_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  wallet_id UUID NOT NULL REFERENCES public.wallets(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('credit', 'debit')),
  amount DECIMAL(15,2) NOT NULL,
  description TEXT NOT NULL,
  reference TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed', 'cancelled')),
  payment_method TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create rent_payments table for tracking rent payments
CREATE TABLE public.rent_payments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL,
  landlord_id UUID,
  amount DECIMAL(15,2) NOT NULL,
  due_date DATE NOT NULL,
  paid_date TIMESTAMP WITH TIME ZONE,
  payment_method TEXT,
  payment_reference TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue', 'cancelled')),
  late_fee DECIMAL(15,2) DEFAULT 0.00,
  receipt_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create pay_to_own_tracking table for equity tracking
CREATE TABLE public.pay_to_own_tracking (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL,
  total_property_value DECIMAL(15,2) NOT NULL,
  total_paid_toward_equity DECIMAL(15,2) DEFAULT 0.00,
  equity_percentage DECIMAL(5,2) DEFAULT 0.00,
  monthly_rent_portion DECIMAL(15,2) NOT NULL,
  monthly_equity_portion DECIMAL(15,2) NOT NULL,
  contract_start_date DATE NOT NULL,
  contract_end_date DATE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create payment_reminders table for automated reminders
CREATE TABLE public.payment_reminders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  rent_payment_id UUID NOT NULL REFERENCES public.rent_payments(id) ON DELETE CASCADE,
  reminder_type TEXT NOT NULL CHECK (reminder_type IN ('7_days', '3_days', '1_day', 'overdue')),
  sent_at TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create withdrawal_requests table for wallet withdrawals
CREATE TABLE public.withdrawal_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  wallet_id UUID NOT NULL REFERENCES public.wallets(id) ON DELETE CASCADE,
  amount DECIMAL(15,2) NOT NULL,
  bank_account_details JSONB,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'processed')),
  admin_notes TEXT,
  requested_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  processed_at TIMESTAMP WITH TIME ZONE
);

-- Create payment_settings table for admin configurations
CREATE TABLE public.payment_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  setting_key TEXT NOT NULL UNIQUE,
  setting_value TEXT NOT NULL,
  description TEXT,
  updated_by UUID,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rent_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pay_to_own_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.withdrawal_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;

-- Wallet policies - users can only access their own wallet
CREATE POLICY "Users can view their own wallet" 
ON public.wallets 
FOR SELECT 
TO authenticated
USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update their own wallet" 
ON public.wallets 
FOR UPDATE 
TO authenticated
USING (auth.uid()::text = user_id::text);

-- Wallet transactions policies
CREATE POLICY "Users can view their own wallet transactions" 
ON public.wallet_transactions 
FOR SELECT 
TO authenticated
USING (auth.uid()::text = user_id::text);

CREATE POLICY "System can create wallet transactions" 
ON public.wallet_transactions 
FOR INSERT 
TO authenticated
WITH CHECK (true);

-- Rent payments policies
CREATE POLICY "Users can view their rent payments" 
ON public.rent_payments 
FOR SELECT 
TO authenticated
USING (auth.uid()::text = tenant_id::text OR auth.uid()::text = landlord_id::text);

CREATE POLICY "Users can create rent payments" 
ON public.rent_payments 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid()::text = tenant_id::text);

CREATE POLICY "Users can update their rent payments" 
ON public.rent_payments 
FOR UPDATE 
TO authenticated
USING (auth.uid()::text = tenant_id::text);

-- Pay-to-own tracking policies
CREATE POLICY "Users can view their pay-to-own tracking" 
ON public.pay_to_own_tracking 
FOR SELECT 
TO authenticated
USING (auth.uid()::text = tenant_id::text);

CREATE POLICY "Users can create pay-to-own tracking" 
ON public.pay_to_own_tracking 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid()::text = tenant_id::text);

CREATE POLICY "Users can update their pay-to-own tracking" 
ON public.pay_to_own_tracking 
FOR UPDATE 
TO authenticated
USING (auth.uid()::text = tenant_id::text);

-- Withdrawal requests policies
CREATE POLICY "Users can view their withdrawal requests" 
ON public.withdrawal_requests 
FOR SELECT 
TO authenticated
USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can create withdrawal requests" 
ON public.withdrawal_requests 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid()::text = user_id::text);

-- Payment settings - readable by all, only admin can modify
CREATE POLICY "Payment settings are viewable by authenticated users" 
ON public.payment_settings 
FOR SELECT 
TO authenticated
USING (true);

-- Create indexes for better performance
CREATE INDEX idx_wallets_user_id ON public.wallets(user_id);
CREATE INDEX idx_wallet_transactions_user_id ON public.wallet_transactions(user_id);
CREATE INDEX idx_wallet_transactions_wallet_id ON public.wallet_transactions(wallet_id);
CREATE INDEX idx_rent_payments_tenant_id ON public.rent_payments(tenant_id);
CREATE INDEX idx_rent_payments_property_id ON public.rent_payments(property_id);
CREATE INDEX idx_rent_payments_due_date ON public.rent_payments(due_date);
CREATE INDEX idx_pay_to_own_tracking_tenant_id ON public.pay_to_own_tracking(tenant_id);
CREATE INDEX idx_pay_to_own_tracking_property_id ON public.pay_to_own_tracking(property_id);

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_wallets_updated_at
    BEFORE UPDATE ON public.wallets
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_rent_payments_updated_at
    BEFORE UPDATE ON public.rent_payments
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_pay_to_own_tracking_updated_at
    BEFORE UPDATE ON public.pay_to_own_tracking
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default payment settings
INSERT INTO public.payment_settings (setting_key, setting_value, description) VALUES
('late_fee_percentage', '5.0', 'Late payment fee as percentage of rent amount'),
('late_fee_grace_days', '3', 'Number of days before late fee is applied'),
('reminder_7_days_enabled', 'true', 'Send reminder 7 days before due date'),
('reminder_3_days_enabled', 'true', 'Send reminder 3 days before due date'),
('reminder_1_day_enabled', 'true', 'Send reminder 1 day before due date'),
('overdue_reminder_enabled', 'true', 'Send overdue payment reminders'),
('paystack_public_key', '', 'Paystack public key for payments'),
('default_currency', 'NGN', 'Default currency for transactions'),
('withdrawal_processing_fee', '100.00', 'Fee charged for wallet withdrawals');

-- Create function to initialize user wallet
CREATE OR REPLACE FUNCTION public.initialize_user_wallet()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.wallets (user_id, balance, currency)
  VALUES (NEW.id, 0.00, 'NGN');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to auto-create wallet for new users
CREATE TRIGGER on_auth_user_created_wallet
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.initialize_user_wallet();