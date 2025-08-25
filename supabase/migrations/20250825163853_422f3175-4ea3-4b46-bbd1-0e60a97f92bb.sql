-- Create payment methods table (if it doesn't exist)
CREATE TABLE IF NOT EXISTS public.user_payment_methods (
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

-- Create transaction receipts table (if it doesn't exist)
CREATE TABLE IF NOT EXISTS public.transaction_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  escrow_transaction_id UUID REFERENCES public.escrow_transactions(id),
  receipt_number TEXT UNIQUE NOT NULL,
  receipt_data JSONB NOT NULL,
  pdf_url TEXT,
  email_sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create OTP verification table for sensitive transactions (if it doesn't exist)
CREATE TABLE IF NOT EXISTS public.transaction_otps (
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

-- Create user wallets table (if it doesn't exist)
CREATE TABLE IF NOT EXISTS public.user_wallets (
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

-- Create indexes for performance (if they don't exist)
CREATE INDEX IF NOT EXISTS idx_payment_methods_user ON public.user_payment_methods(user_id);
CREATE INDEX IF NOT EXISTS idx_payment_methods_default ON public.user_payment_methods(user_id, is_default) WHERE is_default = true;
CREATE INDEX IF NOT EXISTS idx_transaction_otps_user ON public.transaction_otps(user_id);
CREATE INDEX IF NOT EXISTS idx_transaction_otps_escrow ON public.transaction_otps(escrow_transaction_id);

-- Enable Row Level Security
ALTER TABLE public.user_payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transaction_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transaction_otps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_wallets ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Payment methods: Users can manage their own methods
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_payment_methods' AND policyname = 'manage_own_payment_methods') THEN
    CREATE POLICY "manage_own_payment_methods" ON public.user_payment_methods
      FOR ALL USING (auth.uid() = user_id);
  END IF;
END $$;

-- Transaction receipts: Users can view receipts for their transactions
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'transaction_receipts' AND policyname = 'view_own_receipts') THEN
    CREATE POLICY "view_own_receipts" ON public.transaction_receipts
      FOR SELECT USING (
        EXISTS (
          SELECT 1 FROM public.escrow_transactions et 
          WHERE et.id = escrow_transaction_id 
          AND (et.buyer_id = auth.uid() OR et.seller_id = auth.uid())
        )
      );
  END IF;
END $$;

-- OTP verification: Users can manage their own OTPs
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'transaction_otps' AND policyname = 'manage_own_otps') THEN
    CREATE POLICY "manage_own_otps" ON public.transaction_otps
      FOR ALL USING (auth.uid() = user_id);
  END IF;
END $$;

-- User wallets: Users can view their own wallet
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_wallets' AND policyname = 'manage_own_wallet') THEN
    CREATE POLICY "manage_own_wallet" ON public.user_wallets
      FOR ALL USING (auth.uid() = user_id);
  END IF;
END $$;

-- Create triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for payment methods
DROP TRIGGER IF EXISTS update_payment_methods_updated_at ON public.user_payment_methods;
CREATE TRIGGER update_payment_methods_updated_at
  BEFORE UPDATE ON public.user_payment_methods
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create trigger for user wallets
DROP TRIGGER IF EXISTS update_user_wallets_updated_at ON public.user_wallets;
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

-- Create trigger to initialize wallet for new users (if it doesn't exist)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.initialize_user_wallet();