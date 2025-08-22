-- Create services table for handyman and interior design services
CREATE TABLE public.services (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL, -- 'interior_design', 'plumbing', 'electrical', 'carpentry', 'painting', 'cleaning'
  service_type TEXT NOT NULL DEFAULT 'hourly', -- 'hourly', 'fixed_price', 'project_based'
  base_price NUMERIC NOT NULL DEFAULT 0, -- hourly rate or fixed price in NGN
  max_price NUMERIC, -- for project-based pricing
  duration_hours INTEGER, -- estimated duration for fixed services
  service_areas TEXT[] DEFAULT '{}', -- Nigerian states/cities served
  images TEXT[] DEFAULT '{}',
  is_available BOOLEAN DEFAULT true,
  is_active BOOLEAN DEFAULT true,
  rating NUMERIC DEFAULT 0.0,
  total_reviews INTEGER DEFAULT 0,
  total_bookings INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create service_bookings table
CREATE TABLE public.service_bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_reference TEXT NOT NULL DEFAULT ('SB' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0')),
  customer_id UUID NOT NULL,
  service_id UUID NOT NULL,
  vendor_id UUID NOT NULL,
  booking_date DATE NOT NULL,
  booking_time TIME NOT NULL,
  service_address TEXT NOT NULL,
  service_location_lat NUMERIC,
  service_location_lng NUMERIC,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  special_instructions TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'confirmed', 'in_progress', 'completed', 'cancelled'
  payment_status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'deposit_paid', 'fully_paid', 'refunded'
  payment_method TEXT,
  total_amount NUMERIC NOT NULL,
  deposit_amount NUMERIC, -- for services requiring upfront payment
  remaining_amount NUMERIC,
  estimated_duration_hours INTEGER,
  actual_start_time TIMESTAMPTZ,
  actual_end_time TIMESTAMPTZ,
  completion_notes TEXT,
  payment_reference TEXT,
  confirmed_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  cancellation_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create service_categories table
CREATE TABLE public.service_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  icon_name TEXT, -- lucide icon name
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Insert default service categories
INSERT INTO public.service_categories (name, description, icon_name, display_order) VALUES
('Interior Design', 'Professional interior design and decoration services', 'Palette', 1),
('Plumbing', 'Plumbing installation, repair, and maintenance services', 'Wrench', 2),
('Electrical', 'Electrical installation, repair, and maintenance services', 'Zap', 3),
('Carpentry', 'Furniture making, repair, and carpentry services', 'Hammer', 4),
('Painting', 'Interior and exterior painting services', 'PaintBucket', 5),
('Cleaning', 'House cleaning and maintenance services', 'Sparkles', 6);

-- Add indexes for performance
CREATE INDEX idx_services_vendor_id ON public.services(vendor_id);
CREATE INDEX idx_services_category ON public.services(category);
CREATE INDEX idx_services_is_active_available ON public.services(is_active, is_available);
CREATE INDEX idx_service_bookings_customer_id ON public.service_bookings(customer_id);
CREATE INDEX idx_service_bookings_vendor_id ON public.service_bookings(vendor_id);
CREATE INDEX idx_service_bookings_status ON public.service_bookings(status);
CREATE INDEX idx_service_bookings_booking_date ON public.service_bookings(booking_date);

-- Enable RLS
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;

-- RLS Policies for services
CREATE POLICY "Services are viewable by everyone" 
ON public.services 
FOR SELECT 
USING (is_active = true AND is_available = true);

CREATE POLICY "Vendors can manage their own services" 
ON public.services 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM vendors v 
  WHERE v.id = services.vendor_id 
  AND v.user_id::text = auth.uid()::text
));

-- RLS Policies for service_bookings
CREATE POLICY "Users can create bookings" 
ON public.service_bookings 
FOR INSERT 
WITH CHECK (auth.uid()::text = customer_id::text);

CREATE POLICY "Users can view their own bookings" 
ON public.service_bookings 
FOR SELECT 
USING (auth.uid()::text = customer_id::text);

CREATE POLICY "Vendors can view bookings for their services" 
ON public.service_bookings 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM vendors v 
  WHERE v.id = service_bookings.vendor_id 
  AND v.user_id::text = auth.uid()::text
));

CREATE POLICY "Vendors can update their service bookings" 
ON public.service_bookings 
FOR UPDATE 
USING (EXISTS (
  SELECT 1 FROM vendors v 
  WHERE v.id = service_bookings.vendor_id 
  AND v.user_id::text = auth.uid()::text
));

-- RLS Policies for service_categories
CREATE POLICY "Service categories are viewable by everyone" 
ON public.service_categories 
FOR SELECT 
USING (is_active = true);

-- Create triggers for updated_at
CREATE TRIGGER update_services_updated_at
BEFORE UPDATE ON public.services
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_service_bookings_updated_at
BEFORE UPDATE ON public.service_bookings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();