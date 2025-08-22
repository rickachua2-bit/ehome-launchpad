-- Create security vendors table
CREATE TABLE public.security_vendors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  company_name TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  address TEXT NOT NULL,
  business_registration TEXT,
  description TEXT,
  logo_url TEXT,
  rating NUMERIC DEFAULT 0.0,
  total_reviews INTEGER DEFAULT 0,
  total_products INTEGER DEFAULT 0,
  is_verified BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create security product categories table
CREATE TABLE public.security_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  icon_name TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create security products table
CREATE TABLE public.security_products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id UUID NOT NULL,
  category_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC NOT NULL,
  discount_price NUMERIC,
  currency TEXT DEFAULT 'NGN',
  images TEXT[] DEFAULT '{}',
  specifications JSONB DEFAULT '{}',
  warranty_period TEXT,
  installation_required BOOLEAN DEFAULT false,
  installation_fee NUMERIC DEFAULT 0,
  stock_quantity INTEGER DEFAULT 0,
  min_order_quantity INTEGER DEFAULT 1,
  rating NUMERIC DEFAULT 0.0,
  total_reviews INTEGER DEFAULT 0,
  total_sold INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT false,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create security product reviews table
CREATE TABLE public.security_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  product_id UUID NOT NULL,
  vendor_id UUID NOT NULL,
  order_id UUID,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  quality_rating INTEGER CHECK (quality_rating >= 1 AND quality_rating <= 5),
  installation_rating INTEGER CHECK (installation_rating >= 1 AND installation_rating <= 5),
  value_rating INTEGER CHECK (value_rating >= 1 AND value_rating <= 5),
  review_text TEXT,
  images TEXT[] DEFAULT '{}',
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create insurance admin settings table
CREATE TABLE public.insurance_admin_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  setting_key TEXT NOT NULL UNIQUE,
  setting_value JSONB NOT NULL,
  description TEXT,
  updated_by UUID,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.security_vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insurance_admin_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for security_vendors
CREATE POLICY "Everyone can view verified active vendors" 
ON public.security_vendors 
FOR SELECT 
USING (is_verified = true AND is_active = true);

CREATE POLICY "Vendors can manage their own profile" 
ON public.security_vendors 
FOR ALL 
USING (auth.uid()::text = user_id::text);

-- RLS Policies for security_categories
CREATE POLICY "Categories are viewable by everyone" 
ON public.security_categories 
FOR SELECT 
USING (is_active = true);

-- RLS Policies for security_products
CREATE POLICY "Products are viewable by everyone" 
ON public.security_products 
FOR SELECT 
USING (is_available = true);

CREATE POLICY "Vendors can manage their own products" 
ON public.security_products 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM security_vendors sv 
  WHERE sv.id = security_products.vendor_id 
  AND sv.user_id::text = auth.uid()::text
));

-- RLS Policies for security_reviews
CREATE POLICY "Everyone can view security reviews" 
ON public.security_reviews 
FOR SELECT 
USING (true);

CREATE POLICY "Users can create reviews for purchased products" 
ON public.security_reviews 
FOR INSERT 
WITH CHECK (auth.uid()::text = user_id::text);

-- RLS Policies for insurance_admin_settings
CREATE POLICY "Admin settings are viewable by authenticated users" 
ON public.insurance_admin_settings 
FOR SELECT 
USING (true);

-- Insert security categories
INSERT INTO public.security_categories (name, description, icon_name) VALUES
('CCTV Systems', 'Surveillance cameras and monitoring systems', 'Camera'),
('Smart Locks', 'Digital and smart door locking systems', 'Lock'),
('Alarm Systems', 'Burglar and intrusion alarm systems', 'ShieldAlert'),
('Motion Detectors', 'Movement and presence detection sensors', 'Radar'),
('Access Control', 'Gate and entry access control systems', 'Key'),
('Fire Safety', 'Fire detection and suppression systems', 'Flame'),
('Smart Lighting', 'Security lighting and automated systems', 'Lightbulb'),
('Intercom Systems', 'Communication and visitor management', 'Phone');

-- Insert default insurance admin settings
INSERT INTO public.insurance_admin_settings (setting_key, setting_value, description) VALUES
('commission_rates', '{"homeowners": 5.0, "renters": 3.0, "security": 2.5}', 'Commission rates by insurance type (percentage)'),
('supported_providers', '["Leadway Assurance", "AIICO Insurance", "AXA Mansard", "Sovereign Trust", "Consolidated Hallmark"]', 'List of supported Nigerian insurance providers'),
('claim_auto_approval_limit', '50000', 'Maximum claim amount for auto-approval (NGN)'),
('security_vendor_approval', 'true', 'Require admin approval for new security vendors');

-- Create indexes for better performance
CREATE INDEX idx_security_vendors_user_id ON public.security_vendors(user_id);
CREATE INDEX idx_security_vendors_verified ON public.security_vendors(is_verified, is_active);
CREATE INDEX idx_security_products_vendor_id ON public.security_products(vendor_id);
CREATE INDEX idx_security_products_category_id ON public.security_products(category_id);
CREATE INDEX idx_security_products_available ON public.security_products(is_available, is_featured);
CREATE INDEX idx_security_reviews_product_id ON public.security_reviews(product_id);
CREATE INDEX idx_security_reviews_vendor_id ON public.security_reviews(vendor_id);

-- Create triggers for updated_at columns
CREATE TRIGGER update_security_vendors_updated_at
    BEFORE UPDATE ON public.security_vendors
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_security_products_updated_at
    BEFORE UPDATE ON public.security_products
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to update security product ratings
CREATE OR REPLACE FUNCTION public.update_security_product_rating()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
BEGIN
  UPDATE public.security_products 
  SET 
    rating = (
      SELECT ROUND(AVG(rating)::numeric, 1) 
      FROM public.security_reviews 
      WHERE product_id = NEW.product_id
    ),
    total_reviews = (
      SELECT COUNT(*) 
      FROM public.security_reviews 
      WHERE product_id = NEW.product_id
    ),
    updated_at = now()
  WHERE id = NEW.product_id;
  
  -- Also update vendor rating
  UPDATE public.security_vendors 
  SET 
    rating = (
      SELECT ROUND(AVG(rating)::numeric, 1) 
      FROM public.security_reviews 
      WHERE vendor_id = NEW.vendor_id
    ),
    total_reviews = (
      SELECT COUNT(*) 
      FROM public.security_reviews 
      WHERE vendor_id = NEW.vendor_id
    ),
    updated_at = now()
  WHERE id = NEW.vendor_id;
  
  RETURN NEW;
END;
$function$;

-- Create trigger for security product rating updates
CREATE TRIGGER update_security_rating_trigger
    AFTER INSERT ON public.security_reviews
    FOR EACH ROW
    EXECUTE FUNCTION public.update_security_product_rating();