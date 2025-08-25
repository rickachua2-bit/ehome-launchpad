-- Create OTP events logging table for admin tracking
CREATE TABLE IF NOT EXISTS public.otp_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  email TEXT NOT NULL,
  event_type TEXT NOT NULL, -- 'generated', 'sent', 'verified', 'failed', 'expired', 'resent'
  otp_purpose TEXT NOT NULL, -- 'signup', 'login', 'password_reset', 'transaction'
  success BOOLEAN NOT NULL DEFAULT true,
  error_message TEXT,
  provider_used TEXT DEFAULT 'smtp', -- 'smtp', 'resend', etc.
  user_agent TEXT,
  ip_address INET,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.otp_events ENABLE ROW LEVEL SECURITY;

-- Allow system to create events
CREATE POLICY "System can create OTP events"
ON public.otp_events
FOR INSERT
WITH CHECK (true);

-- Super admins can view all OTP events
CREATE POLICY "Super admins can view all OTP events"
ON public.otp_events
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
    AND ur.role = 'super_admin'
    AND ur.is_active = true
  )
);

-- Users can view their own OTP events
CREATE POLICY "Users can view their own OTP events"
ON public.otp_events
FOR SELECT
USING (
  user_id = auth.uid() OR 
  (user_id IS NULL AND email = (
    SELECT email FROM public.users WHERE id = auth.uid()
  ))
);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_otp_events_email ON public.otp_events(email);
CREATE INDEX IF NOT EXISTS idx_otp_events_user_id ON public.otp_events(user_id);
CREATE INDEX IF NOT EXISTS idx_otp_events_created_at ON public.otp_events(created_at);
CREATE INDEX IF NOT EXISTS idx_otp_events_event_type ON public.otp_events(event_type);