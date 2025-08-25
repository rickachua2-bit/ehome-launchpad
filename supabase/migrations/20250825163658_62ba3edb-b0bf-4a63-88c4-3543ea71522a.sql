-- Create escrow transactions table
CREATE TABLE public.escrow_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_reference TEXT UNIQUE NOT NULL,
  buyer_id UUID NOT NULL,
  seller_id UUID NOT NULL,
  property_id UUID REFERENCES public.properties(id),
  transaction_type TEXT NOT NULL, -- 'rent', 'sale', 'rent-to-own', 'pay-to-own', 'service-apartment'
  total_amount NUMERIC NOT NULL,
  escrow_status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'funded', 'released', 'refunded', 'disputed'
  payment_provider TEXT NOT NULL, -- 'paystack', 'payscribe', 'wallet'
  payment_reference TEXT,
  payment_status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'refunded'
  
  -- Cost breakdown fields
  breakdown JSONB NOT NULL DEFAULT '{}', -- Store detailed cost breakdown
  
  -- Commission fields
  agent_commission_percentage NUMERIC DEFAULT 0,
  agent_commission_amount NUMERIC DEFAULT 0,
  co_broking_commissions JSONB DEFAULT '[]', -- Array of commission splits for co-broking
  
  -- Release conditions
  auto_release_at TIMESTAMP WITH TIME ZONE,
  buyer_confirmed_at TIMESTAMP WITH TIME ZONE,
  seller_confirmed_at TIMESTAMP WITH TIME ZONE,
  released_at TIMESTAMP WITH TIME ZONE,
  
  -- Metadata
  metadata JSONB DEFAULT '{}',
  notes TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create payment methods table
CREATE TABLE public.user_payment_methods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  method_type TEXT NOT NULL, -- 'card', 'bank', 'wallet'
  provider TEXT NOT NULL, -- 'paystack', 'payscribe'
  
  -- Card details (encrypted/tokenized)
  last_four TEXT,
  card_brand TEXT,
  exp_month INTEGER,
  exp_year INTEGER,
  
  -- Bank details
  bank_name TEXT,
  account_number_masked TEXT,
  
  -- Provider-specific data
  provider_customer_code TEXT,
  provider_authorization_code TEXT,
  
  -- Status
  is_default BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create transaction receipts table
CREATE TABLE public.transaction_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  escrow_transaction_id UUID REFERENCES public.escrow_transactions(id),
  receipt_number TEXT UNIQUE NOT NULL,
  receipt_data JSONB NOT NULL,
  pdf_url TEXT,
  email_sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create OTP verification table for sensitive transactions
CREATE TABLE public.transaction_otps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  escrow_transaction_id UUID REFERENCES public.escrow_transactions(id),
  otp_code TEXT NOT NULL,
  otp_type TEXT NOT NULL, -- 'payment_confirmation', 'escrow_release'
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  verified_at TIMESTAMP WITH TIME ZONE,
  attempts INTEGER DEFAULT 0,
  max_attempts INTEGER DEFAULT 3,
  is_used BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create wallet transactions table
CREATE TABLE public.wallet_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  transaction_reference TEXT UNIQUE NOT NULL,
  transaction_type TEXT NOT NULL, -- 'credit', 'debit', 'escrow_hold', 'escrow_release'
  amount NUMERIC NOT NULL,
  balance_before NUMERIC NOT NULL,
  balance_after NUMERIC NOT NULL,
  description TEXT NOT NULL,
  
  -- Related records
  escrow_transaction_id UUID REFERENCES public.escrow_transactions(id),
  property_id UUID REFERENCES public.properties(id),
  
  -- Status
  status TEXT NOT NULL DEFAULT 'completed', -- 'pending', 'completed', 'failed', 'reversed'
  
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user wallets table
CREATE TABLE public.user_wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL,
  available_balance NUMERIC NOT NULL DEFAULT 0,
  escrow_balance NUMERIC NOT NULL DEFAULT 0, -- Funds held in escrow
  total_balance NUMERIC GENERATED ALWAYS AS (available_balance + escrow_balance) STORED,
  currency TEXT NOT NULL DEFAULT 'NGN',
  
  -- Security
  pin_hash TEXT, -- For wallet PIN
  pin_enabled BOOLEAN DEFAULT false,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX idx_escrow_transactions_buyer ON public.escrow_transactions(buyer_id);
CREATE INDEX idx_escrow_transactions_seller ON public.escrow_transactions(seller_id);
CREATE INDEX idx_escrow_transactions_property ON public.escrow_transactions(property_id);
CREATE INDEX idx_escrow_transactions_status ON public.escrow_transactions(escrow_status);
CREATE INDEX idx_escrow_transactions_reference ON public.escrow_transactions(transaction_reference);

CREATE INDEX idx_payment_methods_user ON public.user_payment_methods(user_id);
CREATE INDEX idx_payment_methods_default ON public.user_payment_methods(user_id, is_default) WHERE is_default = true;

CREATE INDEX idx_wallet_transactions_user ON public.wallet_transactions(user_id);
CREATE INDEX idx_wallet_transactions_reference ON public.wallet_transactions(transaction_reference);

CREATE INDEX idx_transaction_otps_user ON public.transaction_otps(user_id);
CREATE INDEX idx_transaction_otps_escrow ON public.transaction_otps(escrow_transaction_id);

-- Enable Row Level Security
ALTER TABLE public.escrow_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transaction_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transaction_otps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_wallets ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Escrow transactions: Users can view transactions they're involved in
CREATE POLICY "view_own_escrow_transactions" ON public.escrow_transactions
  FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "create_escrow_transactions" ON public.escrow_transactions
  FOR INSERT WITH CHECK (auth.uid() = buyer_id);

-- Payment methods: Users can manage their own methods
CREATE POLICY "manage_own_payment_methods" ON public.user_payment_methods
  FOR ALL USING (auth.uid() = user_id);

-- Transaction receipts: Users can view receipts for their transactions
CREATE POLICY "view_own_receipts" ON public.transaction_receipts
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.escrow_transactions et 
      WHERE et.id = escrow_transaction_id 
      AND (et.buyer_id = auth.uid() OR et.seller_id = auth.uid())
    )
  );

-- OTP verification: Users can manage their own OTPs
CREATE POLICY "manage_own_otps" ON public.transaction_otps
  FOR ALL USING (auth.uid() = user_id);

-- Wallet transactions: Users can view their own transactions
CREATE POLICY "view_own_wallet_transactions" ON public.wallet_transactions
  FOR SELECT USING (auth.uid() = user_id);

-- User wallets: Users can view their own wallet
CREATE POLICY "manage_own_wallet" ON public.user_wallets
  FOR ALL USING (auth.uid() = user_id);

-- Create triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_escrow_transactions_updated_at
  BEFORE UPDATE ON public.escrow_transactions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_payment_methods_updated_at
  BEFORE UPDATE ON public.user_payment_methods
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_wallets_updated_at
  BEFORE UPDATE ON public.user_wallets
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to generate receipt numbers
CREATE OR REPLACE FUNCTION public.generate_receipt_number()
RETURNS TEXT AS $$
BEGIN
  RETURN 'RCP-' || to_char(now(), 'YYYYMMDD') || '-' || LPAD(floor(random() * 10000)::text, 4, '0');
END;
$$ LANGUAGE plpgsql;

-- Create function to generate transaction references
CREATE OR REPLACE FUNCTION public.generate_transaction_reference()
RETURNS TEXT AS $$
BEGIN
  RETURN 'TXN-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substring(gen_random_uuid()::text, 1, 8));
END;
$$ LANGUAGE plpgsql;

-- Create function to initialize user wallet
CREATE OR REPLACE FUNCTION public.initialize_user_wallet()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_wallets (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to initialize wallet for new users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.initialize_user_wallet();