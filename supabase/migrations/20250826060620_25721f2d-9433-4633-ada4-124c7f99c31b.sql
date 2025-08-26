-- Create vendor email logs table for tracking welcome emails and other vendor communications
CREATE TABLE IF NOT EXISTS public.vendor_email_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_user_id UUID NOT NULL,
  email_type TEXT NOT NULL,
  recipient_email TEXT NOT NULL,
  email_status TEXT NOT NULL DEFAULT 'pending',
  provider_response JSONB DEFAULT '{}',
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.vendor_email_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Vendors can view their own email logs"
  ON public.vendor_email_logs
  FOR SELECT
  USING (vendor_user_id = auth.uid());

CREATE POLICY "System can insert email logs"
  ON public.vendor_email_logs
  FOR INSERT
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_vendor_email_logs_user_id ON public.vendor_email_logs(vendor_user_id);
CREATE INDEX IF NOT EXISTS idx_vendor_email_logs_email_type ON public.vendor_email_logs(email_type);
CREATE INDEX IF NOT EXISTS idx_vendor_email_logs_sent_at ON public.vendor_email_logs(sent_at);

-- Add auto-updated timestamp trigger
CREATE TRIGGER update_vendor_email_logs_updated_at
  BEFORE UPDATE ON public.vendor_email_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();