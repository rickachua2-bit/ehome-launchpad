-- Create utility providers table
CREATE TABLE public.utility_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL, -- 'electricity', 'water', 'internet', 'waste'
  logo_url TEXT,
  api_endpoint TEXT,
  api_key_required BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  service_fee_percentage NUMERIC DEFAULT 2.5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create utility accounts table (user's utility accounts)
CREATE TABLE public.utility_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  provider_id UUID NOT NULL REFERENCES public.utility_providers(id),
  account_number TEXT NOT NULL,
  account_name TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create utility bills table
CREATE TABLE public.utility_bills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL REFERENCES public.utility_accounts(id),
  user_id UUID NOT NULL,
  provider_id UUID NOT NULL REFERENCES public.utility_providers(id),
  bill_reference TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  service_fee NUMERIC DEFAULT 0,
  total_amount NUMERIC NOT NULL,
  due_date DATE NOT NULL,
  bill_period_start DATE,
  bill_period_end DATE,
  status TEXT NOT NULL DEFAULT 'unpaid', -- 'unpaid', 'paid', 'overdue'
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create utility payments table
CREATE TABLE public.utility_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  bill_id UUID REFERENCES public.utility_bills(id),
  provider_id UUID NOT NULL REFERENCES public.utility_providers(id),
  account_id UUID NOT NULL REFERENCES public.utility_accounts(id),
  payment_reference TEXT NOT NULL DEFAULT ('UP' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0')),
  amount NUMERIC NOT NULL,
  service_fee NUMERIC DEFAULT 0,
  total_amount NUMERIC NOT NULL,
  payment_method TEXT NOT NULL, -- 'wallet', 'card', 'bank_transfer', 'mobile_money'
  payment_status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'refunded'
  wallet_transaction_id UUID,
  receipt_url TEXT,
  provider_response JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create recurring payments table
CREATE TABLE public.utility_recurring_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  account_id UUID NOT NULL REFERENCES public.utility_accounts(id),
  provider_id UUID NOT NULL REFERENCES public.utility_providers(id),
  payment_method TEXT NOT NULL,
  frequency TEXT NOT NULL, -- 'weekly', 'monthly', 'quarterly'
  amount NUMERIC,
  is_active BOOLEAN DEFAULT true,
  next_payment_date DATE,
  last_payment_date DATE,
  auto_amount_detection BOOLEAN DEFAULT true, -- If true, fetches current bill amount
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.utility_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.utility_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.utility_bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.utility_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.utility_recurring_payments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for utility_providers
CREATE POLICY "Everyone can view active providers" ON public.utility_providers
  FOR SELECT USING (is_active = true);

-- RLS Policies for utility_accounts
CREATE POLICY "Users can manage their own accounts" ON public.utility_accounts
  FOR ALL USING (auth.uid()::text = user_id::text);

-- RLS Policies for utility_bills
CREATE POLICY "Users can view their own bills" ON public.utility_bills
  FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "System can create and update bills" ON public.utility_bills
  FOR ALL USING (true);

-- RLS Policies for utility_payments
CREATE POLICY "Users can view their own payments" ON public.utility_payments
  FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can create their own payments" ON public.utility_payments
  FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "System can update payments" ON public.utility_payments
  FOR UPDATE USING (true);

-- RLS Policies for recurring payments
CREATE POLICY "Users can manage their own recurring payments" ON public.utility_recurring_payments
  FOR ALL USING (auth.uid()::text = user_id::text);

-- Create triggers for updated_at
CREATE TRIGGER update_utility_providers_updated_at
  BEFORE UPDATE ON public.utility_providers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_utility_accounts_updated_at
  BEFORE UPDATE ON public.utility_accounts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_utility_bills_updated_at
  BEFORE UPDATE ON public.utility_bills
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_utility_payments_updated_at
  BEFORE UPDATE ON public.utility_payments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_utility_recurring_payments_updated_at
  BEFORE UPDATE ON public.utility_recurring_payments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample utility providers
INSERT INTO public.utility_providers (name, category, logo_url, is_active) VALUES
('Electricity Company of Ghana (ECG)', 'electricity', null, true),
('Ghana Water Company Limited', 'water', null, true),
('MTN Ghana', 'internet', null, true),
('Vodafone Ghana', 'internet', null, true),
('AirtelTigo', 'internet', null, true),
('Zoomlion Ghana Limited', 'waste', null, true),
('Northern Electricity Distribution Company', 'electricity', null, true),
('Volta River Authority', 'electricity', null, true);

-- Create indexes for better performance
CREATE INDEX idx_utility_accounts_user_id ON public.utility_accounts(user_id);
CREATE INDEX idx_utility_bills_user_id ON public.utility_bills(user_id);
CREATE INDEX idx_utility_bills_status ON public.utility_bills(status);
CREATE INDEX idx_utility_payments_user_id ON public.utility_payments(user_id);
CREATE INDEX idx_utility_payments_status ON public.utility_payments(payment_status);
CREATE INDEX idx_utility_recurring_payments_user_id ON public.utility_recurring_payments(user_id);
CREATE INDEX idx_utility_recurring_payments_next_payment ON public.utility_recurring_payments(next_payment_date) WHERE is_active = true;