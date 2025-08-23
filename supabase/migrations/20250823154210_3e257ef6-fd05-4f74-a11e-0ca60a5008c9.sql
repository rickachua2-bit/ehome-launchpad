-- Add auto-debit functionality to existing tables

-- Add payment_mode and paystack_authorization to contract tables
ALTER TABLE rent_to_own_contracts 
ADD COLUMN payment_mode TEXT DEFAULT 'manual',
ADD COLUMN paystack_authorization_code TEXT,
ADD COLUMN auto_debit_enabled BOOLEAN DEFAULT false,
ADD COLUMN last_auto_debit_attempt TIMESTAMP WITH TIME ZONE,
ADD COLUMN auto_debit_failures INTEGER DEFAULT 0;

ALTER TABLE pay_to_own_contracts 
ADD COLUMN payment_mode TEXT DEFAULT 'manual',
ADD COLUMN paystack_authorization_code TEXT,
ADD COLUMN auto_debit_enabled BOOLEAN DEFAULT false,
ADD COLUMN last_auto_debit_attempt TIMESTAMP WITH TIME ZONE,
ADD COLUMN auto_debit_failures INTEGER DEFAULT 0;

-- Add payment_mode to contract_payments
ALTER TABLE contract_payments 
ADD COLUMN is_auto_debit BOOLEAN DEFAULT false,
ADD COLUMN auto_debit_attempt_count INTEGER DEFAULT 0,
ADD COLUMN auto_debit_failure_reason TEXT;

-- Create auto_debit_settings table for user preferences
CREATE TABLE public.auto_debit_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  preferred_method TEXT DEFAULT 'wallet', -- 'wallet' or 'card'
  paystack_authorization_code TEXT,
  is_active BOOLEAN DEFAULT true,
  max_retry_attempts INTEGER DEFAULT 3,
  notification_preferences JSONB DEFAULT '{"3_days_before": true, "1_day_before": true, "on_success": true, "on_failure": true}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on auto_debit_settings
ALTER TABLE public.auto_debit_settings ENABLE ROW LEVEL SECURITY;

-- Create policies for auto_debit_settings
CREATE POLICY "Users can manage their own auto-debit settings" 
ON public.auto_debit_settings 
FOR ALL 
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Create payment_notifications table for tracking notifications
CREATE TABLE public.payment_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  contract_id UUID,
  contract_type TEXT,
  notification_type TEXT NOT NULL, -- 'reminder_3_days', 'reminder_1_day', 'success', 'failure'
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  scheduled_for TIMESTAMP WITH TIME ZONE,
  sent_at TIMESTAMP WITH TIME ZONE,
  is_read BOOLEAN DEFAULT false,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on payment_notifications
ALTER TABLE public.payment_notifications ENABLE ROW LEVEL SECURITY;

-- Create policies for payment_notifications
CREATE POLICY "Users can view their own payment notifications" 
ON public.payment_notifications 
FOR SELECT 
USING (user_id = auth.uid());

CREATE POLICY "System can create payment notifications" 
ON public.payment_notifications 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Users can update their own notifications" 
ON public.payment_notifications 
FOR UPDATE 
USING (user_id = auth.uid());

-- Add triggers for updated_at
CREATE TRIGGER update_auto_debit_settings_updated_at
  BEFORE UPDATE ON public.auto_debit_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to check if payment is due for auto-debit
CREATE OR REPLACE FUNCTION public.get_due_payments_for_auto_debit()
RETURNS TABLE(
  contract_id UUID,
  contract_type TEXT,
  user_id UUID,
  amount NUMERIC,
  due_date DATE,
  payment_mode TEXT,
  paystack_authorization_code TEXT,
  auto_debit_enabled BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Get rent-to-own contracts due for payment
  RETURN QUERY
  SELECT 
    rto.id as contract_id,
    'rent_to_own'::TEXT as contract_type,
    rto.user_id,
    rto.monthly_rent as amount,
    rto.next_payment_due::DATE as due_date,
    rto.payment_mode,
    rto.paystack_authorization_code,
    rto.auto_debit_enabled
  FROM rent_to_own_contracts rto
  WHERE rto.status = 'active'
    AND rto.auto_debit_enabled = true
    AND rto.next_payment_due <= CURRENT_DATE
    AND (rto.last_auto_debit_attempt IS NULL 
         OR rto.last_auto_debit_attempt < CURRENT_DATE);

  -- Get pay-to-own contracts due for payment
  RETURN QUERY
  SELECT 
    pto.id as contract_id,
    'pay_to_own'::TEXT as contract_type,
    pto.user_id,
    pto.installment_amount as amount,
    pto.next_payment_due::DATE as due_date,
    pto.payment_mode,
    pto.paystack_authorization_code,
    pto.auto_debit_enabled
  FROM pay_to_own_contracts pto
  WHERE pto.status = 'active'
    AND pto.auto_debit_enabled = true
    AND pto.next_payment_due <= CURRENT_DATE
    AND (pto.last_auto_debit_attempt IS NULL 
         OR pto.last_auto_debit_attempt < CURRENT_DATE);
END;
$$;