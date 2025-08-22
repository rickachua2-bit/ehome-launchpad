-- Fix only the function search path issues

-- Update the function with proper search path
DROP FUNCTION IF EXISTS public.initialize_user_wallet();

CREATE OR REPLACE FUNCTION public.initialize_user_wallet()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.wallets (user_id, balance, currency)
  VALUES (NEW.id, 0.00, 'NGN');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create a function to update equity percentage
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