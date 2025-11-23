-- Drop the old get_user_wallet function
DROP FUNCTION IF EXISTS public.get_user_wallet(uuid);

-- Create updated get_user_wallet function that queries user_wallets table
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
BEGIN
  -- First check if wallet exists
  IF EXISTS (SELECT 1 FROM public.user_wallets WHERE user_id = p_user_id) THEN
    RETURN QUERY
    SELECT 
      w.id,
      w.user_id,
      w.available_balance,
      w.escrow_balance,
      w.currency,
      w.created_at,
      w.updated_at
    FROM public.user_wallets w
    WHERE w.user_id = p_user_id;
  ELSE
    -- Create wallet if it doesn't exist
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
    INTO 
      id,
      user_id,
      available_balance,
      escrow_balance,
      currency,
      created_at,
      updated_at;
    
    RETURN NEXT;
  END IF;
END;
$$;