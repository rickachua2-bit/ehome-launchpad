-- Add service apartment fields to properties table
ALTER TABLE public.properties 
ADD COLUMN service_apartment_details jsonb DEFAULT NULL;

-- Add service apartment bookings table
CREATE TABLE public.service_apartment_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  agent_id UUID NOT NULL,
  booking_reference TEXT NOT NULL DEFAULT ('SA' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0')),
  
  -- Booking details
  check_in_date DATE NOT NULL,
  check_out_date DATE NOT NULL,
  duration_days INTEGER NOT NULL,
  duration_type TEXT NOT NULL CHECK (duration_type IN ('daily', 'weekly', 'monthly')),
  
  -- Pricing breakdown
  daily_rate NUMERIC DEFAULT 0,
  weekly_rate NUMERIC DEFAULT 0,
  monthly_rate NUMERIC DEFAULT 0,
  rent_amount NUMERIC NOT NULL,
  caution_fee NUMERIC NOT NULL DEFAULT 0,
  inspection_fee NUMERIC NOT NULL DEFAULT 0,
  total_amount NUMERIC NOT NULL,
  
  -- Payment and escrow
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  payment_method TEXT,
  payment_reference TEXT,
  escrow_transaction_id UUID REFERENCES public.escrow_transactions(id),
  caution_fee_escrow_id UUID REFERENCES public.escrow_transactions(id),
  
  -- Status tracking
  booking_status TEXT NOT NULL DEFAULT 'confirmed' CHECK (booking_status IN ('confirmed', 'checked_in', 'checked_out', 'cancelled', 'completed')),
  caution_fee_status TEXT NOT NULL DEFAULT 'held' CHECK (caution_fee_status IN ('held', 'refunded', 'forfeited', 'partial_refund')),
  
  -- Admin controls
  damage_reported BOOLEAN DEFAULT FALSE,
  damage_description TEXT,
  damage_evidence_urls TEXT[],
  caution_refund_amount NUMERIC DEFAULT 0,
  admin_notes TEXT,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on service apartment bookings
ALTER TABLE public.service_apartment_bookings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for service apartment bookings
CREATE POLICY "Users can view their own service apartment bookings"
  ON public.service_apartment_bookings FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can create their own service apartment bookings"
  ON public.service_apartment_bookings FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Agents can view bookings for their properties"
  ON public.service_apartment_bookings FOR SELECT
  USING (agent_id = auth.uid());

CREATE POLICY "Agents and users can update their bookings"
  ON public.service_apartment_bookings FOR UPDATE
  USING (agent_id = auth.uid() OR user_id = auth.uid());

CREATE POLICY "System can manage all service apartment bookings"
  ON public.service_apartment_bookings FOR ALL
  USING (true)
  WITH CHECK (true);

-- Add service apartment notifications table
CREATE TABLE public.service_apartment_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.service_apartment_bookings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  notification_type TEXT NOT NULL CHECK (notification_type IN ('booking_confirmed', 'payment_received', 'check_in_reminder', 'check_out_reminder', 'caution_refunded', 'damage_reported')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on service apartment notifications
ALTER TABLE public.service_apartment_notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for service apartment notifications
CREATE POLICY "Users can view their own service apartment notifications"
  ON public.service_apartment_notifications FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can update their own service apartment notifications"
  ON public.service_apartment_notifications FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "System can create service apartment notifications"
  ON public.service_apartment_notifications FOR INSERT
  WITH CHECK (true);

-- Create trigger for updated_at
CREATE TRIGGER update_service_apartment_bookings_updated_at
  BEFORE UPDATE ON public.service_apartment_bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to calculate service apartment booking totals
CREATE OR REPLACE FUNCTION public.calculate_service_apartment_totals(
  daily_rate_param NUMERIC,
  weekly_rate_param NUMERIC,
  monthly_rate_param NUMERIC,
  duration_days_param INTEGER,
  caution_fee_param NUMERIC,
  inspection_fee_param NUMERIC
)
RETURNS TABLE(
  rent_amount NUMERIC,
  total_amount NUMERIC,
  duration_type TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  calculated_rent NUMERIC := 0;
  calculated_duration_type TEXT := 'daily';
BEGIN
  -- Determine best pricing tier and calculate rent
  IF duration_days_param >= 30 AND monthly_rate_param > 0 THEN
    calculated_rent := CEIL(duration_days_param / 30.0) * monthly_rate_param;
    calculated_duration_type := 'monthly';
  ELSIF duration_days_param >= 7 AND weekly_rate_param > 0 THEN
    calculated_rent := CEIL(duration_days_param / 7.0) * weekly_rate_param;
    calculated_duration_type := 'weekly';
  ELSE
    calculated_rent := duration_days_param * daily_rate_param;
    calculated_duration_type := 'daily';
  END IF;
  
  rent_amount := calculated_rent;
  total_amount := calculated_rent + caution_fee_param + inspection_fee_param;
  duration_type := calculated_duration_type;
  
  RETURN NEXT;
END;
$$;