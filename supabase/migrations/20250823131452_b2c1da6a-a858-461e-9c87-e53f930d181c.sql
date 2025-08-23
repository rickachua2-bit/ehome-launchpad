-- Create inspection fees table (property-specific fees set by agents/developers)
CREATE TABLE public.inspection_fees (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id UUID NOT NULL,
  agent_id UUID NOT NULL,
  fee_amount NUMERIC NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'NGN',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create inspection bookings table
CREATE TABLE public.inspection_bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  property_id UUID NOT NULL,
  user_id UUID NOT NULL,
  agent_id UUID NOT NULL,
  inspection_fee_id UUID NOT NULL,
  scheduled_date DATE NOT NULL,
  scheduled_time TIME NOT NULL,
  fee_amount NUMERIC NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending',
  payment_reference TEXT,
  wallet_transaction_id UUID,
  booking_status TEXT NOT NULL DEFAULT 'scheduled',
  booking_reference TEXT NOT NULL DEFAULT ('INS' || to_char(now(), 'YYYYMMDD') || lpad(floor(random() * 10000)::text, 4, '0')),
  payment_method TEXT,
  platform_commission_rate NUMERIC DEFAULT 0.10,
  platform_commission_amount NUMERIC DEFAULT 0,
  agent_amount NUMERIC DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  cancelled_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Create inspection settings table for admin controls
CREATE TABLE public.inspection_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  setting_key TEXT NOT NULL UNIQUE,
  setting_value TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.inspection_fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inspection_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inspection_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for inspection_fees
CREATE POLICY "Everyone can view active inspection fees" 
ON public.inspection_fees 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Agents can manage their property inspection fees" 
ON public.inspection_fees 
FOR ALL 
USING (auth.uid()::text = agent_id::text);

-- RLS Policies for inspection_bookings
CREATE POLICY "Users can view their own inspection bookings" 
ON public.inspection_bookings 
FOR SELECT 
USING (auth.uid()::text = user_id::text);

CREATE POLICY "Agents can view bookings for their properties" 
ON public.inspection_bookings 
FOR SELECT 
USING (auth.uid()::text = agent_id::text);

CREATE POLICY "Users can create their own inspection bookings" 
ON public.inspection_bookings 
FOR INSERT 
WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users and agents can update their bookings" 
ON public.inspection_bookings 
FOR UPDATE 
USING (auth.uid()::text = user_id::text OR auth.uid()::text = agent_id::text);

-- RLS Policies for inspection_settings (admin only)
CREATE POLICY "Everyone can view active inspection settings" 
ON public.inspection_settings 
FOR SELECT 
USING (is_active = true);

-- Insert default inspection settings
INSERT INTO public.inspection_settings (setting_key, setting_value, description) VALUES
('inspection_fee_enabled', 'true', 'Enable/disable inspection fee feature'),
('platform_commission_rate', '0.10', 'Platform commission rate (10%)'),
('min_inspection_fee', '5000', 'Minimum inspection fee in NGN'),
('max_inspection_fee', '50000', 'Maximum inspection fee in NGN'),
('advance_booking_hours', '24', 'Minimum hours before inspection can be scheduled'),
('reminder_hours', '24', 'Hours before inspection to send reminder');

-- Create triggers for updated_at
CREATE TRIGGER update_inspection_fees_updated_at
BEFORE UPDATE ON public.inspection_fees
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_inspection_bookings_updated_at
BEFORE UPDATE ON public.inspection_bookings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_inspection_settings_updated_at
BEFORE UPDATE ON public.inspection_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Function to calculate platform commission and agent amount
CREATE OR REPLACE FUNCTION public.calculate_inspection_amounts()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Calculate platform commission and agent amount
  NEW.platform_commission_amount = NEW.fee_amount * NEW.platform_commission_rate;
  NEW.agent_amount = NEW.fee_amount - NEW.platform_commission_amount;
  RETURN NEW;
END;
$$;

-- Trigger to calculate amounts before insert/update
CREATE TRIGGER calculate_inspection_amounts_trigger
BEFORE INSERT OR UPDATE ON public.inspection_bookings
FOR EACH ROW
EXECUTE FUNCTION public.calculate_inspection_amounts();