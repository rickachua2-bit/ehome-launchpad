-- Fix the foreign key to point to user_wallets instead of wallets

-- Step 1: Drop all existing foreign key constraints on wallet_id
DO $$ 
DECLARE
    constraint_record RECORD;
BEGIN
    FOR constraint_record IN 
        SELECT conname 
        FROM pg_constraint 
        WHERE conrelid = 'wallet_transactions'::regclass 
        AND contype = 'f'
        AND conname LIKE '%wallet_id%'
    LOOP
        EXECUTE format('ALTER TABLE wallet_transactions DROP CONSTRAINT IF EXISTS %I', constraint_record.conname);
    END LOOP;
END $$;

-- Step 2: Update orphaned transactions to use correct wallet IDs
UPDATE wallet_transactions wt
SET wallet_id = uw.id
FROM user_wallets uw
WHERE wt.user_id = uw.user_id
  AND NOT EXISTS (
    SELECT 1 FROM user_wallets WHERE id = wt.wallet_id
  );

-- Step 3: Delete any remaining orphaned transactions
DELETE FROM wallet_transactions
WHERE wallet_id NOT IN (SELECT id FROM user_wallets);

-- Step 4: Add the correct foreign key constraint to user_wallets
ALTER TABLE wallet_transactions
ADD CONSTRAINT wallet_transactions_wallet_id_fkey 
FOREIGN KEY (wallet_id) 
REFERENCES user_wallets(id) 
ON DELETE CASCADE;

-- Step 5: Create index for performance
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_wallet_id 
ON wallet_transactions(wallet_id);