-- Create vendors table for both product sellers and service providers
CREATE TABLE public.vendors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  business_name TEXT NOT NULL,
  business_type TEXT NOT NULL CHECK (business_type IN ('product_seller', 'service_provider', 'both')),
  contact_person TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  description TEXT,
  logo_url TEXT,
  business_registration TEXT,
  is_verified BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  rating NUMERIC DEFAULT 0.0,
  total_reviews INTEGER DEFAULT 0,
  total_sales INTEGER DEFAULT 0,
  commission_rate NUMERIC DEFAULT 0.05,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create product categories
CREATE TABLE public.product_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create service categories
CREATE TABLE public.service_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  hourly_rate_range TEXT, -- e.g., "₦5,000 - ₦15,000"
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create products table
CREATE TABLE public.products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id UUID NOT NULL,
  category_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC NOT NULL,
  discount_price NUMERIC,
  images TEXT[] DEFAULT '{}',
  specifications JSONB DEFAULT '{}',
  stock_quantity INTEGER DEFAULT 0,
  min_order_quantity INTEGER DEFAULT 1,
  weight_kg NUMERIC,
  dimensions_cm TEXT, -- e.g., "100x50x30"
  color_options TEXT[] DEFAULT '{}',
  material TEXT,
  brand TEXT,
  warranty_period TEXT,
  is_available BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  rating NUMERIC DEFAULT 0.0,
  total_reviews INTEGER DEFAULT 0,
  total_sold INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create services table
CREATE TABLE public.services (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id UUID NOT NULL,
  category_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  base_price NUMERIC NOT NULL,
  hourly_rate NUMERIC,
  daily_rate NUMERIC,
  service_areas TEXT[] DEFAULT '{}',
  duration_hours INTEGER,
  images TEXT[] DEFAULT '{}',
  qualifications TEXT[] DEFAULT '{}',
  experience_years INTEGER,
  is_available BOOLEAN DEFAULT true,
  rating NUMERIC DEFAULT 0.0,
  total_reviews INTEGER DEFAULT 0,
  total_bookings INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create cart items table
CREATE TABLE public.cart_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  product_id UUID NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  selected_color TEXT,
  special_instructions TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, product_id, selected_color)
);

-- Create orders table
CREATE TABLE public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  order_number TEXT NOT NULL,
  total_amount NUMERIC NOT NULL,
  discount_amount NUMERIC DEFAULT 0.00,
  delivery_fee NUMERIC DEFAULT 0.00,
  tax_amount NUMERIC DEFAULT 0.00,
  final_amount NUMERIC NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  payment_method TEXT,
  payment_reference TEXT,
  order_status TEXT NOT NULL DEFAULT 'pending' CHECK (order_status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  delivery_address JSONB NOT NULL,
  delivery_date DATE,
  delivery_time_slot TEXT,
  special_instructions TEXT,
  tracking_number TEXT,
  logistics_booking_id UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create order items table
CREATE TABLE public.order_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL,
  product_id UUID NOT NULL,
  vendor_id UUID NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price NUMERIC NOT NULL,
  total_price NUMERIC NOT NULL,
  selected_color TEXT,
  product_snapshot JSONB, -- Store product details at time of order
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create service bookings table
CREATE TABLE public.service_bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  service_id UUID NOT NULL,
  vendor_id UUID NOT NULL,
  booking_reference TEXT NOT NULL,
  service_date DATE NOT NULL,
  service_time TIME NOT NULL,
  duration_hours INTEGER NOT NULL,
  total_amount NUMERIC NOT NULL,
  deposit_amount NUMERIC DEFAULT 0.00,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'deposit_paid', 'fully_paid', 'refunded')),
  payment_method TEXT,
  payment_reference TEXT,
  booking_status TEXT NOT NULL DEFAULT 'pending' CHECK (booking_status IN ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')),
  service_address JSONB NOT NULL,
  special_requirements TEXT,
  customer_phone TEXT NOT NULL,
  vendor_notes TEXT,
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create product reviews table
CREATE TABLE public.product_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL,
  vendor_id UUID NOT NULL,
  user_id UUID NOT NULL,
  order_item_id UUID NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  images TEXT[] DEFAULT '{}',
  quality_rating INTEGER CHECK (quality_rating >= 1 AND quality_rating <= 5),
  value_rating INTEGER CHECK (value_rating >= 1 AND value_rating <= 5),
  delivery_rating INTEGER CHECK (delivery_rating >= 1 AND delivery_rating <= 5),
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, order_item_id)
);

-- Create service reviews table
CREATE TABLE public.service_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  service_id UUID NOT NULL,
  vendor_id UUID NOT NULL,
  user_id UUID NOT NULL,
  booking_id UUID NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  images TEXT[] DEFAULT '{}',
  punctuality_rating INTEGER CHECK (punctuality_rating >= 1 AND punctuality_rating <= 5),
  quality_rating INTEGER CHECK (quality_rating >= 1 AND quality_rating <= 5),
  professionalism_rating INTEGER CHECK (professionalism_rating >= 1 AND professionalism_rating <= 5),
  value_rating INTEGER CHECK (value_rating >= 1 AND value_rating <= 5),
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, booking_id)
);

-- Create vendor earnings table
CREATE TABLE public.vendor_earnings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id UUID NOT NULL,
  order_id UUID,
  booking_id UUID,
  gross_amount NUMERIC NOT NULL,
  commission_rate NUMERIC NOT NULL,
  commission_amount NUMERIC NOT NULL,
  net_amount NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'available', 'withdrawn')),
  available_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  withdrawn_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_earnings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for vendors
CREATE POLICY "Vendors can view and edit their own profile" ON public.vendors
  FOR ALL USING (auth.uid()::text = user_id::text);

CREATE POLICY "Everyone can view verified active vendors" ON public.vendors
  FOR SELECT USING (is_verified = true AND is_active = true);

-- RLS Policies for categories
CREATE POLICY "Categories are viewable by everyone" ON public.product_categories
  FOR SELECT USING (is_active = true);

CREATE POLICY "Service categories are viewable by everyone" ON public.service_categories
  FOR SELECT USING (is_active = true);

-- RLS Policies for products
CREATE POLICY "Products are viewable by everyone" ON public.products
  FOR SELECT USING (is_available = true);

CREATE POLICY "Vendors can manage their own products" ON public.products
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.vendors v 
    WHERE v.id = products.vendor_id AND v.user_id::text = auth.uid()::text
  ));

-- RLS Policies for services
CREATE POLICY "Services are viewable by everyone" ON public.services
  FOR SELECT USING (is_available = true);

CREATE POLICY "Vendors can manage their own services" ON public.services
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.vendors v 
    WHERE v.id = services.vendor_id AND v.user_id::text = auth.uid()::text
  ));

-- RLS Policies for cart items
CREATE POLICY "Users can manage their own cart" ON public.cart_items
  FOR ALL USING (auth.uid()::text = user_id::text);

-- RLS Policies for orders
CREATE POLICY "Users can view their own orders" ON public.orders
  FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can create their own orders" ON public.orders
  FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Vendors can view orders containing their products" ON public.orders
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.order_items oi
    JOIN public.vendors v ON v.id = oi.vendor_id
    WHERE oi.order_id = orders.id AND v.user_id::text = auth.uid()::text
  ));

-- RLS Policies for order items
CREATE POLICY "Users can view order items for their orders" ON public.order_items
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.orders o 
    WHERE o.id = order_items.order_id AND o.user_id::text = auth.uid()::text
  ));

CREATE POLICY "Vendors can view their order items" ON public.order_items
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.vendors v 
    WHERE v.id = order_items.vendor_id AND v.user_id::text = auth.uid()::text
  ));

CREATE POLICY "System can create order items" ON public.order_items
  FOR INSERT WITH CHECK (true);

-- RLS Policies for service bookings
CREATE POLICY "Users can view their own bookings" ON public.service_bookings
  FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can create their own bookings" ON public.service_bookings
  FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Vendors can view bookings for their services" ON public.service_bookings
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.vendors v 
    WHERE v.id = service_bookings.vendor_id AND v.user_id::text = auth.uid()::text
  ));

CREATE POLICY "Vendors can update their service bookings" ON public.service_bookings
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM public.vendors v 
    WHERE v.id = service_bookings.vendor_id AND v.user_id::text = auth.uid()::text
  ));

-- RLS Policies for reviews
CREATE POLICY "Everyone can view product reviews" ON public.product_reviews
  FOR SELECT USING (true);

CREATE POLICY "Users can create product reviews for their orders" ON public.product_reviews
  FOR INSERT WITH CHECK (
    auth.uid()::text = user_id::text AND
    EXISTS (
      SELECT 1 FROM public.order_items oi
      JOIN public.orders o ON o.id = oi.order_id
      WHERE oi.id = product_reviews.order_item_id 
      AND o.user_id::text = auth.uid()::text
      AND o.order_status = 'delivered'
    )
  );

CREATE POLICY "Everyone can view service reviews" ON public.service_reviews
  FOR SELECT USING (true);

CREATE POLICY "Users can create service reviews for their bookings" ON public.service_reviews
  FOR INSERT WITH CHECK (
    auth.uid()::text = user_id::text AND
    EXISTS (
      SELECT 1 FROM public.service_bookings sb
      WHERE sb.id = service_reviews.booking_id 
      AND sb.user_id::text = auth.uid()::text
      AND sb.booking_status = 'completed'
    )
  );

-- RLS Policies for vendor earnings
CREATE POLICY "Vendors can view their own earnings" ON public.vendor_earnings
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.vendors v 
    WHERE v.id = vendor_earnings.vendor_id AND v.user_id::text = auth.uid()::text
  ));

-- Create triggers for updated_at columns
CREATE TRIGGER update_vendors_updated_at
  BEFORE UPDATE ON public.vendors
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cart_items_updated_at
  BEFORE UPDATE ON public.cart_items
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_service_bookings_updated_at
  BEFORE UPDATE ON public.service_bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to generate order numbers
CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS TEXT AS $$
BEGIN
  RETURN 'ORD' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to generate booking references
CREATE OR REPLACE FUNCTION public.generate_service_booking_reference()
RETURNS TEXT AS $$
BEGIN
  RETURN 'SB' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers to auto-generate order numbers and booking references
CREATE OR REPLACE FUNCTION public.set_order_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
    NEW.order_number = public.generate_order_number();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.set_booking_reference()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.booking_reference IS NULL OR NEW.booking_reference = '' THEN
    NEW.booking_reference = public.generate_service_booking_reference();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER set_order_number_trigger
  BEFORE INSERT ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.set_order_number();

CREATE TRIGGER set_service_booking_reference_trigger
  BEFORE INSERT ON public.service_bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_booking_reference();

-- Create function to update product ratings
CREATE OR REPLACE FUNCTION public.update_product_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.products 
  SET 
    rating = (
      SELECT ROUND(AVG(rating)::numeric, 1) 
      FROM public.product_reviews 
      WHERE product_id = NEW.product_id
    ),
    total_reviews = (
      SELECT COUNT(*) 
      FROM public.product_reviews 
      WHERE product_id = NEW.product_id
    ),
    updated_at = now()
  WHERE id = NEW.product_id;
  
  -- Also update vendor rating
  UPDATE public.vendors 
  SET 
    rating = (
      SELECT ROUND(AVG(rating)::numeric, 1) 
      FROM public.product_reviews 
      WHERE vendor_id = NEW.vendor_id
    ),
    total_reviews = (
      SELECT COUNT(*) 
      FROM public.product_reviews 
      WHERE vendor_id = NEW.vendor_id
    ) + (
      SELECT COUNT(*) 
      FROM public.service_reviews 
      WHERE vendor_id = NEW.vendor_id
    ),
    updated_at = now()
  WHERE id = NEW.vendor_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to update service ratings
CREATE OR REPLACE FUNCTION public.update_service_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.services 
  SET 
    rating = (
      SELECT ROUND(AVG(rating)::numeric, 1) 
      FROM public.service_reviews 
      WHERE service_id = NEW.service_id
    ),
    total_reviews = (
      SELECT COUNT(*) 
      FROM public.service_reviews 
      WHERE service_id = NEW.service_id
    ),
    updated_at = now()
  WHERE id = NEW.service_id;
  
  -- Also update vendor rating
  UPDATE public.vendors 
  SET 
    rating = (
      SELECT ROUND(AVG(rating)::numeric, 1) 
      FROM public.service_reviews 
      WHERE vendor_id = NEW.vendor_id
    ),
    total_reviews = (
      SELECT COUNT(*) 
      FROM public.product_reviews 
      WHERE vendor_id = NEW.vendor_id
    ) + (
      SELECT COUNT(*) 
      FROM public.service_reviews 
      WHERE vendor_id = NEW.vendor_id
    ),
    updated_at = now()
  WHERE id = NEW.vendor_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers for rating updates
CREATE TRIGGER update_product_rating_trigger
  AFTER INSERT ON public.product_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.update_product_rating();

CREATE TRIGGER update_service_rating_trigger
  AFTER INSERT ON public.service_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.update_service_rating();

-- Insert initial categories
INSERT INTO public.product_categories (name, description) VALUES
  ('Furniture', 'Sofas, chairs, tables, beds, and storage solutions'),
  ('Electronics', 'TVs, sound systems, gaming consoles, and smart devices'),
  ('Kitchen & Dining', 'Appliances, cookware, dinnerware, and kitchen furniture'),
  ('Lighting', 'Ceiling lights, lamps, outdoor lighting, and smart lighting'),
  ('Home Decor', 'Wall art, mirrors, plants, and decorative accessories'),
  ('Bedroom', 'Beds, mattresses, wardrobes, and bedroom accessories'),
  ('Bathroom', 'Fixtures, accessories, storage, and bathroom furniture');

INSERT INTO public.service_categories (name, description, hourly_rate_range) VALUES
  ('Interior Design', 'Professional interior design and space planning', '₦8,000 - ₦25,000'),
  ('Plumbing', 'Installation, repair, and maintenance of plumbing systems', '₦3,000 - ₦8,000'),
  ('Electrical', 'Wiring, installation, and electrical repairs', '₦3,500 - ₦10,000'),
  ('Carpentry', 'Custom furniture, built-ins, and woodwork', '₦4,000 - ₦12,000'),
  ('Painting', 'Interior and exterior painting services', '₦2,500 - ₦6,000'),
  ('Cleaning', 'Regular cleaning, deep cleaning, and move-in/out cleaning', '₦2,000 - ₦5,000'),
  ('HVAC', 'Air conditioning installation, repair, and maintenance', '₦5,000 - ₦15,000');