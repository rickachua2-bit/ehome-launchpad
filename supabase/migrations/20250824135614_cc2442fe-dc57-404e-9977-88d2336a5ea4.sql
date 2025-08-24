-- Create marketplace-specific tables for eHomes Super App

-- Product categories for home-related items only
CREATE TABLE IF NOT EXISTS public.product_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  parent_category_id UUID REFERENCES public.product_categories(id),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Service categories  
CREATE TABLE IF NOT EXISTS public.service_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  hourly_rate_range TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enhanced vendors table for marketplace
CREATE TABLE IF NOT EXISTS public.vendors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  business_type TEXT DEFAULT 'individual',
  email TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  business_registration TEXT,
  tax_id TEXT,
  logo_url TEXT,
  cover_image_url TEXT,
  description TEXT,
  website_url TEXT,
  social_media JSONB DEFAULT '{}',
  rating NUMERIC DEFAULT 0.0,
  total_reviews INTEGER DEFAULT 0,
  total_sales INTEGER DEFAULT 0,
  trust_score NUMERIC DEFAULT 100.0,
  performance_score NUMERIC DEFAULT 0.0,
  subscription_tier TEXT DEFAULT 'basic',
  is_verified BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  kyc_status TEXT DEFAULT 'pending',
  kyc_documents JSONB DEFAULT '[]',
  bank_details JSONB DEFAULT '{}',
  current_upload_count INTEGER DEFAULT 0,
  last_upload_reset TIMESTAMPTZ DEFAULT now(),
  completed_transactions INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Products table for home-related items
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID REFERENCES public.vendors(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.product_categories(id),
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC NOT NULL CHECK (price > 0),
  discount_price NUMERIC CHECK (discount_price > 0),
  images TEXT[] DEFAULT '{}',
  specifications JSONB DEFAULT '{}',
  stock_quantity INTEGER DEFAULT 0,
  min_order_quantity INTEGER DEFAULT 1,
  max_order_quantity INTEGER,
  weight_kg NUMERIC,
  dimensions_cm TEXT,
  color_options TEXT[] DEFAULT '{}',
  size_options TEXT[] DEFAULT '{}',
  material TEXT,
  brand TEXT,
  model TEXT,
  warranty_period TEXT,
  care_instructions TEXT,
  delivery_info TEXT,
  is_available BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  featured_expires_at TIMESTAMPTZ,
  rating NUMERIC DEFAULT 0.0,
  total_reviews INTEGER DEFAULT 0,
  total_sold INTEGER DEFAULT 0,
  seo_title TEXT,
  seo_description TEXT,
  tags TEXT[] DEFAULT '{}',
  admin_approved BOOLEAN DEFAULT false,
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Services table for home services
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID REFERENCES public.vendors(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.service_categories(id),
  name TEXT NOT NULL,
  description TEXT,
  base_price NUMERIC NOT NULL,
  hourly_rate NUMERIC,
  daily_rate NUMERIC,
  service_areas TEXT[] DEFAULT '{}',
  duration_hours INTEGER,
  images TEXT[] DEFAULT '{}',
  qualifications TEXT[] DEFAULT '{}',
  certifications TEXT[] DEFAULT '{}',
  experience_years INTEGER,
  tools_included BOOLEAN DEFAULT false,
  materials_included BOOLEAN DEFAULT false,
  is_available BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  rating NUMERIC DEFAULT 0.0,
  total_reviews INTEGER DEFAULT 0,
  total_bookings INTEGER DEFAULT 0,
  availability_schedule JSONB DEFAULT '{}',
  advance_booking_days INTEGER DEFAULT 1,
  cancellation_policy TEXT,
  admin_approved BOOLEAN DEFAULT false,
  trust_score NUMERIC DEFAULT 100.0,
  performance_score NUMERIC DEFAULT 0.0,
  subscription_tier TEXT DEFAULT 'basic',
  is_verified BOOLEAN DEFAULT false,
  service_provider_name TEXT,
  provider_email TEXT,
  provider_phone TEXT,
  provider_logo TEXT,
  user_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Orders table for product purchases
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE DEFAULT ('ORD' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0')),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  vendor_id UUID REFERENCES public.vendors(id),
  total_amount NUMERIC NOT NULL,
  discount_amount NUMERIC DEFAULT 0,
  tax_amount NUMERIC DEFAULT 0,
  shipping_fee NUMERIC DEFAULT 0,
  grand_total NUMERIC NOT NULL,
  currency TEXT DEFAULT 'NGN',
  payment_status TEXT DEFAULT 'pending',
  payment_method TEXT,
  payment_reference TEXT,
  escrow_transaction_id UUID,
  order_status TEXT DEFAULT 'pending',
  shipping_address JSONB,
  billing_address JSONB,
  delivery_method TEXT DEFAULT 'standard',
  estimated_delivery_date DATE,
  actual_delivery_date DATE,
  tracking_number TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Order items table
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price NUMERIC NOT NULL,
  discount_amount NUMERIC DEFAULT 0,
  total_price NUMERIC NOT NULL,
  selected_color TEXT,
  selected_size TEXT,
  special_instructions TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Service bookings table
CREATE TABLE IF NOT EXISTS public.service_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_reference TEXT NOT NULL UNIQUE DEFAULT ('SB' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0')),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  service_id UUID REFERENCES public.services(id),
  vendor_id UUID REFERENCES public.vendors(id),
  service_date DATE,
  service_time TIME,
  duration_hours INTEGER,
  total_amount NUMERIC NOT NULL,
  payment_status TEXT DEFAULT 'pending',
  booking_status TEXT DEFAULT 'pending',
  service_address JSONB,
  special_requirements TEXT,
  escrow_transaction_id UUID,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Product reviews table
CREATE TABLE IF NOT EXISTS public.product_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  vendor_id UUID REFERENCES public.vendors(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  order_id UUID REFERENCES public.orders(id),
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  comment TEXT,
  pros TEXT[] DEFAULT '{}',
  cons TEXT[] DEFAULT '{}',
  images TEXT[] DEFAULT '{}',
  is_verified_purchase BOOLEAN DEFAULT false,
  helpful_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Service reviews table
CREATE TABLE IF NOT EXISTS public.service_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID REFERENCES public.services(id) ON DELETE CASCADE,
  vendor_id UUID REFERENCES public.vendors(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES public.service_bookings(id),
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  comment TEXT,
  images TEXT[] DEFAULT '{}',
  is_verified_booking BOOLEAN DEFAULT false,
  helpful_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Cart items table (already exists, but ensure it's properly defined)
CREATE TABLE IF NOT EXISTS public.cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1,
  selected_color TEXT,
  selected_size TEXT,
  special_instructions TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, product_id, selected_color, selected_size)
);

-- Wishlist/Favorites table
CREATE TABLE IF NOT EXISTS public.user_favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, product_id)
);

-- Insert default home-related product categories
INSERT INTO public.product_categories (name, description) VALUES
('Furniture', 'Beds, Sofas, Tables, Chairs, Wardrobes and other furniture items'),
('Electronics & Appliances', 'Fridges, TVs, Fans, ACs, Kitchen appliances and home electronics'),
('Kitchen & Dining', 'Cookers, Utensils, Cabinets and kitchen essentials'),
('Lighting & Electricals', 'Lamps, Bulbs, Switches and electrical fixtures'),
('Bathroom & Plumbing', 'Fixtures, Faucets, Toilets and bathroom essentials'),
('Security & Safety', 'CCTV, Alarms, Locks and security systems'),
('Tools & DIY', 'Hand tools, Power tools and DIY equipment'),
('Interior Décor', 'Curtains, Rugs, Wall Art and decorative items')
ON CONFLICT (name) DO NOTHING;

-- Insert service categories
INSERT INTO public.service_categories (name, description, hourly_rate_range) VALUES
('Home Cleaning', 'Professional cleaning services', '₦2,000 - ₦5,000/hour'),
('Plumbing Services', 'Pipe repairs, installations and maintenance', '₦3,000 - ₦8,000/hour'),
('Electrical Services', 'Wiring, installations and electrical repairs', '₦3,500 - ₦10,000/hour'),
('HVAC Services', 'Air conditioning and ventilation services', '₦4,000 - ₦12,000/hour'),
('Painting & Decoration', 'Interior and exterior painting services', '₦2,500 - ₦6,000/hour'),
('Carpentry & Furniture', 'Custom furniture and carpentry work', '₦3,000 - ₦9,000/hour'),
('Security Installation', 'CCTV and security system installation', '₦4,000 - ₦15,000/hour'),
('Landscaping & Gardening', 'Garden design and maintenance', '₦2,000 - ₦5,000/hour')
ON CONFLICT (name) DO NOTHING;

-- Enable RLS on all tables
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_favorites ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Categories (Public read access)
CREATE POLICY "Everyone can view active categories" ON public.product_categories FOR SELECT USING (is_active = true);
CREATE POLICY "Everyone can view active service categories" ON public.service_categories FOR SELECT USING (is_active = true);

-- RLS Policies for Vendors
CREATE POLICY "Everyone can view active vendors" ON public.vendors FOR SELECT USING (is_active = true AND is_verified = true);
CREATE POLICY "Vendors can manage their own profile" ON public.vendors FOR ALL USING (user_id = auth.uid());

-- RLS Policies for Products  
CREATE POLICY "Everyone can view approved products" ON public.products FOR SELECT USING (is_available = true AND admin_approved = true);
CREATE POLICY "Vendors can manage their own products" ON public.products FOR ALL USING (vendor_id IN (SELECT id FROM public.vendors WHERE user_id = auth.uid()));

-- RLS Policies for Services
CREATE POLICY "Everyone can view approved services" ON public.services FOR SELECT USING (is_available = true AND admin_approved = true);
CREATE POLICY "Service providers can manage their own services" ON public.services FOR ALL USING (user_id = auth.uid() OR vendor_id IN (SELECT id FROM public.vendors WHERE user_id = auth.uid()));

-- RLS Policies for Orders
CREATE POLICY "Users can view their own orders" ON public.orders FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can create orders" ON public.orders FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Vendors can view orders for their products" ON public.orders FOR SELECT USING (vendor_id IN (SELECT id FROM public.vendors WHERE user_id = auth.uid()));

-- RLS Policies for Order Items
CREATE POLICY "Users can view order items for their orders" ON public.order_items FOR SELECT USING (order_id IN (SELECT id FROM public.orders WHERE user_id = auth.uid()));
CREATE POLICY "Users can create order items for their orders" ON public.order_items FOR INSERT WITH CHECK (order_id IN (SELECT id FROM public.orders WHERE user_id = auth.uid()));

-- RLS Policies for Service Bookings
CREATE POLICY "Users can manage their own bookings" ON public.service_bookings FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Service providers can view their bookings" ON public.service_bookings FOR SELECT USING (vendor_id IN (SELECT id FROM public.vendors WHERE user_id = auth.uid()) OR service_id IN (SELECT id FROM public.services WHERE user_id = auth.uid()));

-- RLS Policies for Reviews
CREATE POLICY "Everyone can view reviews" ON public.product_reviews FOR SELECT USING (true);
CREATE POLICY "Users can create reviews for their purchases" ON public.product_reviews FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update their own reviews" ON public.product_reviews FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Everyone can view service reviews" ON public.service_reviews FOR SELECT USING (true);
CREATE POLICY "Users can create service reviews for their bookings" ON public.service_reviews FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update their own service reviews" ON public.service_reviews FOR UPDATE USING (user_id = auth.uid());

-- RLS Policies for Cart
CREATE POLICY "Users can manage their own cart" ON public.cart_items FOR ALL USING (user_id = auth.uid());

-- RLS Policies for Favorites
CREATE POLICY "Users can manage their own favorites" ON public.user_favorites FOR ALL USING (user_id = auth.uid());

-- Create indexes for performance
CREATE INDEX idx_products_category ON public.products(category_id);
CREATE INDEX idx_products_vendor ON public.products(vendor_id);
CREATE INDEX idx_products_featured ON public.products(is_featured, created_at);
CREATE INDEX idx_products_approved ON public.products(admin_approved, is_available);
CREATE INDEX idx_orders_user ON public.orders(user_id, created_at);
CREATE INDEX idx_orders_vendor ON public.orders(vendor_id, created_at);
CREATE INDEX idx_reviews_product ON public.product_reviews(product_id, created_at);
CREATE INDEX idx_services_category ON public.services(category_id);
CREATE INDEX idx_services_location ON public.services USING GIN(service_areas);

-- Triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_vendors_updated_at BEFORE UPDATE ON public.vendors FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_services_updated_at BEFORE UPDATE ON public.services FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_orders_updated_at BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_cart_updated_at BEFORE UPDATE ON public.cart_items FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Functions for automatic order number generation
CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS TEXT AS $$
BEGIN
  RETURN 'ORD' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0');
END;
$$ LANGUAGE plpgsql;