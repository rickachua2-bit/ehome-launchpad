-- Update KYC tier limits with proper wallet and transaction limits
UPDATE public.kyc_tier_limits SET 
  wallet_balance_cap = 100000,
  daily_transaction_limit = 50000,
  can_use_escrow = false,
  can_use_rent_to_own = false,
  can_run_featured_ads = false
WHERE tier = 'tier_1_basic';

UPDATE public.kyc_tier_limits SET 
  wallet_balance_cap = 500000,
  daily_transaction_limit = 200000,
  can_use_escrow = true,
  can_use_rent_to_own = false,
  can_run_featured_ads = false
WHERE tier = 'tier_2_business_lite';

UPDATE public.kyc_tier_limits SET 
  wallet_balance_cap = 5000000,
  daily_transaction_limit = 2000000,
  can_use_escrow = true,
  can_use_rent_to_own = true,
  can_run_featured_ads = true
WHERE tier = 'tier_3_verified_business';

UPDATE public.kyc_tier_limits SET 
  wallet_balance_cap = 50000000,
  daily_transaction_limit = 10000000,
  can_use_escrow = true,
  can_use_rent_to_own = true,
  can_run_featured_ads = true
WHERE tier = 'tier_4_enterprise';

-- Add wallet transaction tracking table for daily limits
CREATE TABLE IF NOT EXISTS public.wallet_daily_usage (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  total_debited_today NUMERIC NOT NULL DEFAULT 0,
  total_credited_today NUMERIC NOT NULL DEFAULT 0,
  transaction_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  UNIQUE(user_id, transaction_date)
);

-- Enable RLS
ALTER TABLE public.wallet_daily_usage ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own daily usage" 
ON public.wallet_daily_usage 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "System can manage daily usage" 
ON public.wallet_daily_usage 
FOR ALL 
USING (true)
WITH CHECK (true);

-- Add wallet transaction limits enforcement function
CREATE OR REPLACE FUNCTION public.check_wallet_transaction_limits(
  p_user_id UUID,
  p_amount NUMERIC,
  p_transaction_type TEXT
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
  v_user_tier TEXT;
  v_tier_limits RECORD;
  v_current_balance NUMERIC;
  v_daily_usage RECORD;
  v_new_balance NUMERIC;
  v_daily_total NUMERIC;
BEGIN
  -- Get user's KYC tier
  SELECT kyc_tier INTO v_user_tier
  FROM public.users
  WHERE id = p_user_id;
  
  IF v_user_tier IS NULL THEN
    v_user_tier := 'tier_1_basic';
  END IF;
  
  -- Get tier limits
  SELECT * INTO v_tier_limits
  FROM public.kyc_tier_limits
  WHERE tier = v_user_tier::kyc_tier;
  
  -- Get current wallet balance
  SELECT balance INTO v_current_balance
  FROM public.wallets
  WHERE user_id = p_user_id;
  
  IF v_current_balance IS NULL THEN
    v_current_balance := 0;
  END IF;
  
  -- Get today's usage
  SELECT * INTO v_daily_usage
  FROM public.wallet_daily_usage
  WHERE user_id = p_user_id 
    AND transaction_date = CURRENT_DATE;
  
  IF v_daily_usage IS NULL THEN
    v_daily_usage.total_debited_today := 0;
    v_daily_usage.total_credited_today := 0;
    v_daily_usage.transaction_count := 0;
  END IF;
  
  -- Check transaction amount limit
  IF p_amount > v_tier_limits.daily_transaction_limit THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'reason', 'transaction_limit_exceeded',
      'message', 'Transaction amount exceeds your tier limit of ₦' || v_tier_limits.daily_transaction_limit::text,
      'current_limit', v_tier_limits.daily_transaction_limit,
      'user_tier', v_user_tier
    );
  END IF;
  
  -- Check daily transaction limit for debits
  IF p_transaction_type = 'debit' THEN
    v_daily_total := v_daily_usage.total_debited_today + p_amount;
    
    IF v_daily_total > v_tier_limits.daily_transaction_limit THEN
      RETURN jsonb_build_object(
        'allowed', false,
        'reason', 'daily_limit_exceeded',
        'message', 'Daily transaction limit exceeded for your tier',
        'current_limit', v_tier_limits.daily_transaction_limit,
        'used_today', v_daily_usage.total_debited_today,
        'user_tier', v_user_tier
      );
    END IF;
  END IF;
  
  -- Check wallet balance cap for credits
  IF p_transaction_type = 'credit' THEN
    v_new_balance := v_current_balance + p_amount;
    
    IF v_new_balance > v_tier_limits.wallet_balance_cap THEN
      RETURN jsonb_build_object(
        'allowed', false,
        'reason', 'wallet_cap_exceeded',
        'message', 'Wallet balance would exceed your tier limit of ₦' || v_tier_limits.wallet_balance_cap::text,
        'current_balance', v_current_balance,
        'wallet_cap', v_tier_limits.wallet_balance_cap,
        'user_tier', v_user_tier
      );
    END IF;
  END IF;
  
  -- Check insufficient funds for debits
  IF p_transaction_type = 'debit' AND p_amount > v_current_balance THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'reason', 'insufficient_funds',
      'message', 'Insufficient wallet balance',
      'current_balance', v_current_balance,
      'user_tier', v_user_tier
    );
  END IF;
  
  -- Transaction is allowed
  RETURN jsonb_build_object(
    'allowed', true,
    'user_tier', v_user_tier,
    'tier_limits', row_to_json(v_tier_limits),
    'current_balance', v_current_balance,
    'daily_usage', row_to_json(v_daily_usage)
  );
END;
$function$;

-- Function to update daily usage tracking
CREATE OR REPLACE FUNCTION public.update_wallet_daily_usage()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
BEGIN
  -- Only track completed transactions
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    INSERT INTO public.wallet_daily_usage (
      user_id,
      transaction_date,
      total_debited_today,
      total_credited_today,
      transaction_count
    )
    VALUES (
      NEW.user_id,
      CURRENT_DATE,
      CASE WHEN NEW.transaction_type = 'debit' THEN NEW.amount ELSE 0 END,
      CASE WHEN NEW.transaction_type = 'credit' THEN NEW.amount ELSE 0 END,
      1
    )
    ON CONFLICT (user_id, transaction_date) DO UPDATE SET
      total_debited_today = wallet_daily_usage.total_debited_today + 
        CASE WHEN NEW.transaction_type = 'debit' THEN NEW.amount ELSE 0 END,
      total_credited_today = wallet_daily_usage.total_credited_today + 
        CASE WHEN NEW.transaction_type = 'credit' THEN NEW.amount ELSE 0 END,
      transaction_count = wallet_daily_usage.transaction_count + 1,
      updated_at = now();
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Create trigger for daily usage tracking
DROP TRIGGER IF EXISTS update_wallet_usage_trigger ON public.wallet_transactions;
CREATE TRIGGER update_wallet_usage_trigger
  AFTER UPDATE ON public.wallet_transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_wallet_daily_usage();