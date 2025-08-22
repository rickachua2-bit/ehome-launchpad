-- Fix security issues from the linter

-- Add missing RLS policies for payment_reminders table
CREATE POLICY "Users can view payment reminders for their rent payments" 
ON public.payment_reminders 
FOR SELECT 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.rent_payments rp 
    WHERE rp.id = payment_reminders.rent_payment_id 
    AND (rp.tenant_id::text = auth.uid()::text OR rp.landlord_id::text = auth.uid()::text)
  )
);

CREATE POLICY "System can create payment reminders" 
ON public.payment_reminders 
FOR INSERT 
TO authenticated
WITH CHECK (true);

CREATE POLICY "System can update payment reminders" 
ON public.payment_reminders 
FOR UPDATE 
TO authenticated
USING (true);

-- Fix function search path issue by updating the function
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