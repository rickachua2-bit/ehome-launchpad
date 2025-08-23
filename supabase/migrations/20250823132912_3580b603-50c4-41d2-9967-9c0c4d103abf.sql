-- Update inspection_bookings table to support escrow system
ALTER TABLE public.inspection_bookings 
ADD COLUMN IF NOT EXISTS escrow_transaction_id UUID,
ADD COLUMN IF NOT EXISTS escrow_status TEXT DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS completion_confirmed_by_user BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS completion_confirmed_by_agent BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS auto_release_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS dispute_raised BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS dispute_reason TEXT,
ADD COLUMN IF NOT EXISTS refund_amount NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS refund_reason TEXT,
ADD COLUMN IF NOT EXISTS refund_processed_at TIMESTAMP WITH TIME ZONE;

-- Create escrow_releases table to track release events
CREATE TABLE IF NOT EXISTS public.escrow_releases (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  inspection_booking_id UUID NOT NULL,
  escrow_transaction_id UUID NOT NULL,
  release_type TEXT NOT NULL, -- 'completion', 'auto_release', 'dispute_resolution', 'cancellation_refund'
  released_to TEXT NOT NULL, -- 'agent', 'user', 'platform'
  amount NUMERIC NOT NULL,
  platform_commission NUMERIC DEFAULT 0,
  net_amount NUMERIC NOT NULL,
  processed_by UUID, -- admin user for manual releases
  reason TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create inspection_disputes table for dispute management
CREATE TABLE IF NOT EXISTS public.inspection_disputes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  inspection_booking_id UUID NOT NULL,
  raised_by UUID NOT NULL, -- user who raised the dispute
  dispute_type TEXT NOT NULL, -- 'no_show', 'incomplete_inspection', 'quality_issue', 'other'
  description TEXT NOT NULL,
  evidence_urls TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'open', -- 'open', 'in_review', 'resolved', 'closed'
  assigned_admin UUID,
  admin_notes TEXT,
  resolution TEXT,
  resolved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add inspection settings for escrow system
INSERT INTO public.inspection_settings (setting_key, setting_value, description) VALUES
('escrow_auto_release_hours', '24', 'Hours after inspection time to auto-release escrow'),
('refund_cancellation_hours', '24', 'Hours before inspection for full refund on cancellation'),
('partial_refund_percentage', '0.50', 'Percentage refunded for late cancellations'),
('dispute_resolution_enabled', 'true', 'Enable dispute resolution system')
ON CONFLICT (setting_key) DO NOTHING;

-- Enable RLS on new tables
ALTER TABLE public.escrow_releases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inspection_disputes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for escrow_releases
CREATE POLICY "Users can view their escrow releases" 
ON public.escrow_releases 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.inspection_bookings ib
    WHERE ib.id = escrow_releases.inspection_booking_id 
    AND (ib.user_id = auth.uid() OR ib.agent_id = auth.uid())
  )
);

CREATE POLICY "System can create escrow releases" 
ON public.escrow_releases 
FOR INSERT 
WITH CHECK (true);

-- RLS Policies for inspection_disputes  
CREATE POLICY "Users can view disputes for their bookings" 
ON public.inspection_disputes 
FOR SELECT 
USING (
  raised_by = auth.uid() OR 
  EXISTS (
    SELECT 1 FROM public.inspection_bookings ib
    WHERE ib.id = inspection_disputes.inspection_booking_id 
    AND (ib.user_id = auth.uid() OR ib.agent_id = auth.uid())
  )
);

CREATE POLICY "Users can create disputes for their bookings" 
ON public.inspection_disputes 
FOR INSERT 
WITH CHECK (
  raised_by = auth.uid() AND
  EXISTS (
    SELECT 1 FROM public.inspection_bookings ib
    WHERE ib.id = inspection_disputes.inspection_booking_id 
    AND (ib.user_id = auth.uid() OR ib.agent_id = auth.uid())
  )
);

-- Function to calculate auto-release time
CREATE OR REPLACE FUNCTION public.calculate_auto_release_time(scheduled_date DATE, scheduled_time TIME)
RETURNS TIMESTAMP WITH TIME ZONE
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  release_hours INTEGER;
  inspection_datetime TIMESTAMP WITH TIME ZONE;
BEGIN
  -- Get auto-release hours setting
  SELECT COALESCE(setting_value::INTEGER, 24) INTO release_hours
  FROM public.inspection_settings 
  WHERE setting_key = 'escrow_auto_release_hours';
  
  -- Calculate inspection datetime and add release hours
  inspection_datetime := (scheduled_date::TEXT || ' ' || scheduled_time::TEXT)::TIMESTAMP WITH TIME ZONE;
  
  RETURN inspection_datetime + INTERVAL '1 hour' * release_hours;
END;
$$;

-- Trigger to set auto_release_at when booking is created/updated
CREATE OR REPLACE FUNCTION public.set_auto_release_time()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Set auto-release time when payment is confirmed
  IF NEW.payment_status = 'paid' AND OLD.payment_status != 'paid' THEN
    NEW.auto_release_at := public.calculate_auto_release_time(NEW.scheduled_date, NEW.scheduled_time);
  END IF;
  
  -- Update auto-release time if schedule changes
  IF (NEW.scheduled_date != OLD.scheduled_date OR NEW.scheduled_time != OLD.scheduled_time) 
     AND NEW.payment_status = 'paid' THEN
    NEW.auto_release_at := public.calculate_auto_release_time(NEW.scheduled_date, NEW.scheduled_time);
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for auto-release time calculation
DROP TRIGGER IF EXISTS set_auto_release_time_trigger ON public.inspection_bookings;
CREATE TRIGGER set_auto_release_time_trigger
BEFORE INSERT OR UPDATE ON public.inspection_bookings
FOR EACH ROW
EXECUTE FUNCTION public.set_auto_release_time();

-- Add triggers for updated_at on new tables
CREATE TRIGGER update_inspection_disputes_updated_at
BEFORE UPDATE ON public.inspection_disputes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();