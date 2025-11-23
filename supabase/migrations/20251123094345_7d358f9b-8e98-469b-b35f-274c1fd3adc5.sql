-- Create function to recalculate wallet balance from transactions
CREATE OR REPLACE FUNCTION recalculate_wallet_balance(p_wallet_id UUID)
RETURNS VOID AS $$
DECLARE
  v_new_balance NUMERIC;
BEGIN
  -- Calculate balance from all completed transactions
  SELECT COALESCE(SUM(amount), 0)
  INTO v_new_balance
  FROM wallet_transactions
  WHERE wallet_id = p_wallet_id
  AND status IN ('completed', 'approved', 'processed');
  
  -- Update wallet with new balance
  UPDATE wallets
  SET 
    balance = v_new_balance,
    available_balance = v_new_balance,
    updated_at = now()
  WHERE id = p_wallet_id;
  
  RAISE NOTICE 'Wallet % balance updated to %', p_wallet_id, v_new_balance;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger function to auto-update wallet balance when transactions change
CREATE OR REPLACE FUNCTION update_wallet_balance_on_transaction()
RETURNS TRIGGER AS $$
BEGIN
  -- Only update if transaction status is completed/approved/processed
  IF (TG_OP = 'INSERT' AND NEW.status IN ('completed', 'approved', 'processed')) OR
     (TG_OP = 'UPDATE' AND NEW.status IN ('completed', 'approved', 'processed') AND 
      (OLD.status IS NULL OR OLD.status != NEW.status OR OLD.amount != NEW.amount)) THEN
    
    PERFORM recalculate_wallet_balance(NEW.wallet_id);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS trigger_update_wallet_balance ON wallet_transactions;

-- Create trigger on wallet_transactions
CREATE TRIGGER trigger_update_wallet_balance
AFTER INSERT OR UPDATE ON wallet_transactions
FOR EACH ROW
EXECUTE FUNCTION update_wallet_balance_on_transaction();

-- Recalculate all existing wallet balances
DO $$
DECLARE
  wallet_record RECORD;
BEGIN
  FOR wallet_record IN SELECT id FROM wallets
  LOOP
    PERFORM recalculate_wallet_balance(wallet_record.id);
  END LOOP;
END $$;