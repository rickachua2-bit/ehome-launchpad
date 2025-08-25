-- Create KYC validation logs table for tracking tier validations
CREATE TABLE IF NOT EXISTS public.kyc_validation_logs (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  validation_type text NOT NULL,
  current_tier text NOT NULL,
  amount numeric,
  current_count integer,
  validation_result boolean NOT NULL,
  limits_applied jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.kyc_validation_logs ENABLE ROW LEVEL SECURITY;

-- RLS policies for validation logs
CREATE POLICY "Users can view their own validation logs"
ON public.kyc_validation_logs
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "System can create validation logs"
ON public.kyc_validation_logs
FOR INSERT
WITH CHECK (true);

-- Super admins can view all validation logs
CREATE POLICY "Super admins can view all validation logs"
ON public.kyc_validation_logs
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM user_roles ur
    WHERE ur.user_id = auth.uid()
    AND ur.role = 'super_admin'::app_role
    AND ur.is_active = true
  )
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_kyc_validation_logs_user_id ON public.kyc_validation_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_kyc_validation_logs_validation_type ON public.kyc_validation_logs(validation_type);
CREATE INDEX IF NOT EXISTS idx_kyc_validation_logs_created_at ON public.kyc_validation_logs(created_at DESC);