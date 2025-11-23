-- Transfer the ₦200 payment (te7x0pgk31) from super admin to agent wallet

-- Update the transaction to belong to the agent
UPDATE wallet_transactions
SET 
  user_id = '810e255e-952b-4968-9f6a-7d89bcf58605',
  wallet_id = '06e79ac5-3864-4719-a00f-b68a5fcd8eaf',
  description = 'Wallet funding via Paystack (bank_transfer) - Transferred from admin',
  updated_at = NOW()
WHERE reference = 'te7x0pgk31';

-- Deduct ₦200 from super admin wallet
UPDATE user_wallets
SET 
  available_balance = available_balance - 200,
  updated_at = NOW()
WHERE id = 'fb056f23-a7dc-42fe-bdbe-2569bd69a05c';

-- Add ₦200 to agent wallet
UPDATE user_wallets
SET 
  available_balance = available_balance + 200,
  updated_at = NOW()
WHERE id = '06e79ac5-3864-4719-a00f-b68a5fcd8eaf';