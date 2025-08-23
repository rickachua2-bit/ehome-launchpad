-- Smart reminders, penalties, and default escalation

-- 1) Penalty settings table
CREATE TABLE IF NOT EXISTS public.penalty_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  weekly_penalty_rate NUMERIC NOT NULL DEFAULT 0.02, -- 2% per week late
  day3_fixed_fee NUMERIC NOT NULL DEFAULT 0, -- optional flat fee at day 3
  auto_escalate_days INTEGER NOT NULL DEFAULT 30,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.penalty_settings ENABLE ROW LEVEL SECURITY;

-- Everyone can read settings (public info)
CREATE POLICY IF NOT EXISTS "Penalty settings are readable" ON public.penalty_settings
FOR SELECT USING (true);

-- 2) Payment penalties table (audit log)
CREATE TABLE IF NOT EXISTS public.payment_penalties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  contract_id UUID NOT NULL,
  contract_type TEXT NOT NULL, -- 'rent_to_own' | 'pay_to_own' | 'rent'
  due_date DATE NOT NULL,      -- the due date this penalty is associated with
  amount NUMERIC NOT NULL,
  reason TEXT,
  days_overdue INTEGER NOT NULL DEFAULT 0,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.payment_penalties ENABLE ROW LEVEL SECURITY;

-- Users can view their own penalties
CREATE POLICY IF NOT EXISTS "Users can view their penalties" ON public.payment_penalties
FOR SELECT USING (user_id = auth.uid());

-- System can insert penalties
CREATE POLICY IF NOT EXISTS "System can create penalties" ON public.payment_penalties
FOR INSERT WITH CHECK (true);

-- 3) Update RPC to support 6-hour retries and max 3 attempts per due date
CREATE OR REPLACE FUNCTION public.get_due_payments_for_auto_debit()
RETURNS TABLE(
  contract_id UUID,
  contract_type TEXT,
  user_id UUID,
  amount NUMERIC,
  due_date DATE,
  payment_mode TEXT,
  paystack_authorization_code TEXT,
  auto_debit_enabled BOOLEAN,
  auto_debit_failures INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Rent-to-own
  RETURN QUERY
  SELECT 
    rto.id,
    'rent_to_own'::TEXT,
    rto.user_id,
    rto.monthly_rent,
    rto.next_payment_due::DATE,
    rto.payment_mode,
    rto.paystack_authorization_code,
    rto.auto_debit_enabled,
    COALESCE(rto.auto_debit_failures, 0)
  FROM rent_to_own_contracts rto
  WHERE rto.status = 'active'
    AND rto.auto_debit_enabled = true
    AND rto.next_payment_due <= CURRENT_DATE
    AND (rto.last_auto_debit_attempt IS NULL OR rto.last_auto_debit_attempt < now() - interval '6 hours')
    AND COALESCE(rto.auto_debit_failures, 0) < 3;

  -- Pay-to-own
  RETURN QUERY
  SELECT 
    pto.id,
    'pay_to_own'::TEXT,
    pto.user_id,
    pto.installment_amount,
    pto.next_payment_due::DATE,
    pto.payment_mode,
    pto.paystack_authorization_code,
    pto.auto_debit_enabled,
    COALESCE(pto.auto_debit_failures, 0)
  FROM pay_to_own_contracts pto
  WHERE pto.status = 'active'
    AND pto.auto_debit_enabled = true
    AND pto.next_payment_due <= CURRENT_DATE
    AND (pto.last_auto_debit_attempt IS NULL OR pto.last_auto_debit_attempt < now() - interval '6 hours')
    AND COALESCE(pto.auto_debit_failures, 0) < 3;
END;
$$;

-- 4) Cron schedules (requires pg_cron & pg_net)
-- Process auto-debits every 6 hours
SELECT
  cron.schedule(
    'process-auto-debits-every-6h',
    '0 */6 * * *',
    $$
    select net.http_post(
      url := 'https://nkqqwzehyakeegrockyt.supabase.co/functions/v1/process-auto-debits',
      headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5rcXF3emVoeWFrZWVncm9ja3l0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU4OTA0NzAsImV4cCI6MjA3MTQ2NjQ3MH0.b8tVIgcKCoijgO3FYelJc6XxHdOneehvuoXg5axXR_k"}'::jsonb,
      body := '{}'::jsonb
    );
    $$
  );

-- Send payment reminders daily at 09:00 UTC
SELECT
  cron.schedule(
    'send-payment-reminders-daily',
    '0 9 * * *',
    $$
    select net.http_post(
      url := 'https://nkqqwzehyakeegrockyt.supabase.co/functions/v1/send-payment-reminders',
      headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5rcXF3emVoeWFrZWVncm9ja3l0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU4OTA0NzAsImV4cCI6MjA3MTQ2NjQ3MH0.b8tVIgcKCoijgO3FYelJc6XxHdOneehvuoXg5axXR_k"}'::jsonb,
      body := '{}'::jsonb
    );
    $$
  );

-- Apply penalties & defaults daily at 10:00 UTC
SELECT
  cron.schedule(
    'apply-penalties-defaults-daily',
    '0 10 * * *',
    $$
    select net.http_post(
      url := 'https://nkqqwzehyakeegrockyt.supabase.co/functions/v1/apply-penalties-defaults',
      headers := '{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5rcXF3emVoeWFrZWVncm9ja3l0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU4OTA0NzAsImV4cCI6MjA3MTQ2NjQ3MH0.b8tVIgcKCoijgO3FYelJc6XxHdOneehvuoXg5axXR_k"}'::jsonb,
      body := '{}'::jsonb
    );
    $$
  );