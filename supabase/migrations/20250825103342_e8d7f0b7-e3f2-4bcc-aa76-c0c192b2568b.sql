-- Create recommendation email logs table
CREATE TABLE IF NOT EXISTS public.recommendation_email_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  email TEXT NOT NULL,
  properties_count INTEGER NOT NULL DEFAULT 0,
  properties_sent UUID[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending',
  error_message TEXT,
  opened_at TIMESTAMP WITH TIME ZONE,
  clicked_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.recommendation_email_logs ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own email logs"
ON public.recommendation_email_logs
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "System can manage email logs"
ON public.recommendation_email_logs
FOR ALL
USING (true)
WITH CHECK (true);

-- Create indexes
CREATE INDEX idx_recommendation_email_logs_user_id ON public.recommendation_email_logs(user_id);
CREATE INDEX idx_recommendation_email_logs_created_at ON public.recommendation_email_logs(created_at);
CREATE INDEX idx_recommendation_email_logs_status ON public.recommendation_email_logs(status);

-- Create updated_at trigger
CREATE TRIGGER update_recommendation_email_logs_updated_at
  BEFORE UPDATE ON public.recommendation_email_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add email tracking columns to property_recommendations table
ALTER TABLE public.property_recommendations 
ADD COLUMN IF NOT EXISTS email_sent BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS email_opened BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS email_clicked BOOLEAN DEFAULT false;

-- Create indexes for email tracking
CREATE INDEX IF NOT EXISTS idx_property_recommendations_email_sent ON public.property_recommendations(email_sent);
CREATE INDEX IF NOT EXISTS idx_property_recommendations_email_opened ON public.property_recommendations(email_opened);