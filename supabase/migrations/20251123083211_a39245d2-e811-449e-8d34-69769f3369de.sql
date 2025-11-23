-- Add missing columns to wallet_transactions
ALTER TABLE wallet_transactions 
ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now(),
ADD COLUMN IF NOT EXISTS source_type TEXT DEFAULT 'paystack';

-- Add available_balance to wallets and migrate data
ALTER TABLE wallets 
ADD COLUMN IF NOT EXISTS available_balance DECIMAL(15,2) DEFAULT 0;

-- Migrate existing balance data to available_balance
UPDATE wallets 
SET available_balance = COALESCE(balance, 0) 
WHERE available_balance = 0;

-- Enable RLS on wallets if not already enabled
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;

-- Enable RLS on wallet_transactions if not already enabled
ALTER TABLE wallet_transactions ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own wallet" ON wallets;
DROP POLICY IF EXISTS "Service role can insert wallets" ON wallets;
DROP POLICY IF EXISTS "Service role can update wallets" ON wallets;
DROP POLICY IF EXISTS "Super admins can view all wallets" ON wallets;

DROP POLICY IF EXISTS "Users can view their own transactions" ON wallet_transactions;
DROP POLICY IF EXISTS "Service role can insert transactions" ON wallet_transactions;
DROP POLICY IF EXISTS "Service role can update transactions" ON wallet_transactions;
DROP POLICY IF EXISTS "Super admins can view all transactions" ON wallet_transactions;

-- Create RLS policies for wallets
CREATE POLICY "Users can view their own wallet"
ON wallets FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Service role can insert wallets"
ON wallets FOR INSERT
WITH CHECK (true);

CREATE POLICY "Service role can update wallets"
ON wallets FOR UPDATE
USING (true);

CREATE POLICY "Super admins can view all wallets"
ON wallets FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'super_admin'
  )
);

-- Create RLS policies for wallet_transactions
CREATE POLICY "Users can view their own transactions"
ON wallet_transactions FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Service role can insert transactions"
ON wallet_transactions FOR INSERT
WITH CHECK (true);

CREATE POLICY "Service role can update transactions"
ON wallet_transactions FOR UPDATE
USING (true);

CREATE POLICY "Super admins can view all transactions"
ON wallet_transactions FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'super_admin'
  )
);

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS update_wallet_transactions_updated_at ON wallet_transactions;
DROP FUNCTION IF EXISTS update_wallet_transactions_timestamp();

-- Create trigger function for wallet_transactions
CREATE OR REPLACE FUNCTION update_wallet_transactions_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for wallet_transactions
CREATE TRIGGER update_wallet_transactions_updated_at
BEFORE UPDATE ON wallet_transactions
FOR EACH ROW
EXECUTE FUNCTION update_wallet_transactions_timestamp();

-- Drop existing trigger if it exists for wallets
DROP TRIGGER IF EXISTS update_wallets_updated_at ON wallets;
DROP FUNCTION IF EXISTS update_wallets_timestamp();

-- Create trigger function for wallets
CREATE OR REPLACE FUNCTION update_wallets_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for wallets
CREATE TRIGGER update_wallets_updated_at
BEFORE UPDATE ON wallets
FOR EACH ROW
EXECUTE FUNCTION update_wallets_timestamp();