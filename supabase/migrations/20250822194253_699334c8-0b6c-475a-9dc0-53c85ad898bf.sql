-- Fix function search path by recreating with proper search path

-- Drop the trigger first, then the function
DROP TRIGGER IF EXISTS on_auth_user_created_wallet ON auth.users;
DROP FUNCTION IF EXISTS public.initialize_user_wallet();

-- Recreate the function with proper search path
CREATE OR REPLACE FUNCTION public.initialize_user_wallet()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.wallets (user_id, balance, currency)
  VALUES (NEW.id, 0.00, 'NGN');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Recreate the trigger
CREATE TRIGGER on_auth_user_created_wallet
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.initialize_user_wallet();

-- Create equity percentage calculation function with proper search path
CREATE OR REPLACE FUNCTION public.update_equity_percentage()
RETURNS TRIGGER AS $$
BEGIN
  NEW.equity_percentage = (NEW.total_paid_toward_equity / NEW.total_property_value) * 100;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Add trigger to automatically calculate equity percentage
CREATE TRIGGER update_equity_percentage_trigger
    BEFORE UPDATE ON public.pay_to_own_tracking
    FOR EACH ROW
    WHEN (OLD.total_paid_toward_equity IS DISTINCT FROM NEW.total_paid_toward_equity)
    EXECUTE FUNCTION public.update_equity_percentage();