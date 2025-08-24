-- Create logistics_api_providers table for 3rd party integrations
CREATE TABLE IF NOT EXISTS public.logistics_api_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_name TEXT NOT NULL,
  provider_code TEXT UNIQUE NOT NULL,
  api_endpoint TEXT,
  api_key_encrypted TEXT,
  is_active BOOLEAN DEFAULT true,
  commission_rate NUMERIC DEFAULT 5.0,
  supported_services TEXT[],
  service_areas TEXT[],
  logo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Update logistics_providers table to distinguish provider types
ALTER TABLE public.logistics_providers 
ADD COLUMN IF NOT EXISTS provider_type TEXT DEFAULT 'local';

ALTER TABLE public.logistics_providers 
ADD COLUMN IF NOT EXISTS api_provider_id UUID REFERENCES public.logistics_api_providers(id);

-- Create logistics_bookings table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.logistics_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_reference TEXT UNIQUE NOT NULL DEFAULT 'LB' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0'),
  customer_id UUID REFERENCES auth.users(id),
  provider_id UUID REFERENCES public.logistics_providers(id),
  provider_type TEXT NOT NULL DEFAULT 'local',
  api_booking_id TEXT,
  
  pickup_address TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  pickup_coordinates JSONB,
  delivery_coordinates JSONB,
  
  pickup_date DATE NOT NULL,
  pickup_time TIME,
  pickup_contact_name TEXT,
  pickup_contact_phone TEXT,
  
  delivery_contact_name TEXT,
  delivery_contact_phone TEXT,
  
  vehicle_type TEXT NOT NULL,
  load_description TEXT,
  estimated_weight_kg NUMERIC,
  estimated_volume_cbm NUMERIC,
  
  distance_km NUMERIC,
  estimated_duration_minutes INTEGER,
  
  base_amount NUMERIC NOT NULL,
  distance_amount NUMERIC DEFAULT 0,
  fuel_surcharge NUMERIC DEFAULT 0,
  platform_commission NUMERIC DEFAULT 0,
  total_amount NUMERIC NOT NULL,
  
  status TEXT DEFAULT 'pending',
  payment_status TEXT DEFAULT 'pending',
  
  escrow_transaction_id UUID REFERENCES public.escrow_transactions(id),
  paystack_reference TEXT,
  
  special_instructions TEXT,
  tracking_number TEXT,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create vehicles table if it doesn't exist  
CREATE TABLE IF NOT EXISTS public.vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID NOT NULL REFERENCES public.logistics_providers(id) ON DELETE CASCADE,
  vehicle_type TEXT NOT NULL,
  make_model TEXT,
  license_plate TEXT,
  capacity_weight_kg NUMERIC NOT NULL,
  capacity_volume_cbm NUMERIC,
  
  base_price NUMERIC NOT NULL DEFAULT 0,
  price_per_km NUMERIC NOT NULL DEFAULT 0,
  fuel_surcharge NUMERIC DEFAULT 0,
  
  is_available BOOLEAN DEFAULT true,
  last_maintenance_date DATE,
  insurance_expiry_date DATE,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.logistics_api_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logistics_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for logistics_api_providers
CREATE POLICY "Super admins can manage API providers" ON public.logistics_api_providers
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin'::app_role 
    AND ur.is_active = true
  )
);

CREATE POLICY "Everyone can view active API providers" ON public.logistics_api_providers
FOR SELECT USING (is_active = true);

-- RLS Policies for logistics_bookings
CREATE POLICY "Users can view their own bookings" ON public.logistics_bookings
FOR SELECT USING (customer_id = auth.uid());

CREATE POLICY "Users can create bookings" ON public.logistics_bookings
FOR INSERT WITH CHECK (customer_id = auth.uid());

CREATE POLICY "Users can update their pending bookings" ON public.logistics_bookings
FOR UPDATE USING (
  customer_id = auth.uid() AND status IN ('pending', 'confirmed')
);

CREATE POLICY "Providers can view their bookings" ON public.logistics_bookings
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.logistics_providers lp 
    WHERE lp.id = logistics_bookings.provider_id 
    AND lp.user_id = auth.uid()
  )
);

CREATE POLICY "Providers can update their bookings" ON public.logistics_bookings
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM public.logistics_providers lp 
    WHERE lp.id = logistics_bookings.provider_id 
    AND lp.user_id = auth.uid()
  )
);

-- RLS Policies for vehicles
CREATE POLICY "Providers can manage their vehicles" ON public.vehicles
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.logistics_providers lp 
    WHERE lp.id = vehicles.provider_id 
    AND lp.user_id = auth.uid()
  )
);

CREATE POLICY "Everyone can view available vehicles" ON public.vehicles
FOR SELECT USING (is_available = true);

-- Insert sample API providers
INSERT INTO public.logistics_api_providers (provider_name, provider_code, supported_services, service_areas, commission_rate) VALUES
('GIG Logistics', 'gig', ARRAY['same_day', 'next_day', 'scheduled'], ARRAY['Lagos', 'Abuja', 'Port Harcourt'], 8.0),
('Kwik Delivery', 'kwik', ARRAY['express', 'same_day'], ARRAY['Lagos', 'Ibadan'], 10.0),
('Sendbox', 'sendbox', ARRAY['ecommerce', 'bulk'], ARRAY['Lagos', 'Abuja'], 7.0),
('Topship', 'topship', ARRAY['nationwide', 'bulk'], ARRAY['All States'], 6.0),
('Kobo360', 'kobo360', ARRAY['heavy_cargo', 'interstate'], ARRAY['All States'], 5.0)
ON CONFLICT (provider_code) DO NOTHING;