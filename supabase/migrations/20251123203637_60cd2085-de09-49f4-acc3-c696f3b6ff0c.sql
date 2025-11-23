-- Drop and recreate get_user_wallet function with proper column qualification
DROP FUNCTION IF EXISTS public.get_user_wallet(uuid);

CREATE OR REPLACE FUNCTION public.get_user_wallet(p_user_id uuid)
RETURNS TABLE(
  id uuid,
  user_id uuid,
  available_balance numeric,
  escrow_balance numeric,
  currency text,
  created_at timestamp with time zone,
  updated_at timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_wallet_record RECORD;
BEGIN
  -- First check if wallet exists
  SELECT 
    w.id,
    w.user_id,
    w.available_balance,
    w.escrow_balance,
    w.currency,
    w.created_at,
    w.updated_at
  INTO v_wallet_record
  FROM public.user_wallets w
  WHERE w.user_id = p_user_id;
  
  IF FOUND THEN
    -- Return existing wallet
    RETURN QUERY
    SELECT 
      v_wallet_record.id,
      v_wallet_record.user_id,
      v_wallet_record.available_balance,
      v_wallet_record.escrow_balance,
      v_wallet_record.currency,
      v_wallet_record.created_at,
      v_wallet_record.updated_at;
  ELSE
    -- Create and return new wallet
    INSERT INTO public.user_wallets (user_id, available_balance, escrow_balance, currency)
    VALUES (p_user_id, 0, 0, 'NGN')
    RETURNING 
      user_wallets.id,
      user_wallets.user_id,
      user_wallets.available_balance,
      user_wallets.escrow_balance,
      user_wallets.currency,
      user_wallets.created_at,
      user_wallets.updated_at
    INTO v_wallet_record;
    
    RETURN QUERY
    SELECT 
      v_wallet_record.id,
      v_wallet_record.user_id,
      v_wallet_record.available_balance,
      v_wallet_record.escrow_balance,
      v_wallet_record.currency,
      v_wallet_record.created_at,
      v_wallet_record.updated_at;
  END IF;
END;
$$;