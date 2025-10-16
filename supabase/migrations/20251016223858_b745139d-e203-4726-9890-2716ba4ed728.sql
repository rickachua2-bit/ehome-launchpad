-- Create a security definer function to get wallet by user_id (bypasses RLS)
CREATE OR REPLACE FUNCTION public.get_user_wallet(p_user_id uuid)
RETURNS TABLE (
  id uuid,
  user_id uuid,
  balance numeric,
  currency text,
  created_at timestamp with time zone,
  updated_at timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT w.id, w.user_id, w.balance, w.currency, w.created_at, w.updated_at
  FROM public.wallets w
  WHERE w.user_id = p_user_id;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.get_user_wallet(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_wallet(uuid) TO anon;