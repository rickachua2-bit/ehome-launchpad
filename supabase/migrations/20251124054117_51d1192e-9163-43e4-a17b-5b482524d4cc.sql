-- Phase 2: Payment Flexibility - Additional Tables (without duplicate policies)

-- Insurance Payment Reminders Table
CREATE TABLE IF NOT EXISTS public.insurance_payment_reminders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  policy_id UUID NOT NULL REFERENCES public.user_insurance_policies(id) ON DELETE CASCADE,
  reminder_type TEXT NOT NULL CHECK (reminder_type IN ('7_days_before', '3_days_before', '1_day_before', 'overdue')),
  channel TEXT DEFAULT 'sms,email',
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payment_reminders_policy ON public.insurance_payment_reminders(policy_id);
CREATE INDEX IF NOT EXISTS idx_payment_reminders_sent ON public.insurance_payment_reminders(sent_at);

-- Enable RLS
ALTER TABLE public.insurance_payment_reminders ENABLE ROW LEVEL SECURITY;

-- RLS Policies for payment reminders
DROP POLICY IF EXISTS "Users can view their policy reminders" ON public.insurance_payment_reminders;
CREATE POLICY "Users can view their policy reminders"
ON public.insurance_payment_reminders FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.user_insurance_policies
    WHERE id = policy_id AND user_id = auth.uid()
  )
);