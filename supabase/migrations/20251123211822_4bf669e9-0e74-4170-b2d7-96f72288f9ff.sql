-- Recalculate available_balance for specific user based on wallet_transactions
UPDATE user_wallets uw
SET available_balance = tx.total_amount,
    updated_at = now()
FROM (
  SELECT wallet_id, COALESCE(SUM(amount), 0) AS total_amount
  FROM wallet_transactions
  WHERE user_id = '810e255e-952b-4968-9f6a-7d89bcf58605'
  GROUP BY wallet_id
) tx
WHERE uw.id = tx.wallet_id
  AND uw.user_id = '810e255e-952b-4968-9f6a-7d89bcf58605';