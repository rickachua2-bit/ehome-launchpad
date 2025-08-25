-- Enhanced Vendor Marketplace Schema

-- First, let's ensure we have proper vendor tiers and categories
DO $$
BEGIN
  -- Create vendor tier enum if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'vendor_tier') THEN
    CREATE TYPE vendor_tier AS ENUM ('tier_1_basic', 'tier_2_verified', 'tier_3_trusted');
  END IF;
END$$;

-- Update vendors table to include tier and marketplace fields
ALTER TABLE public.vendors 
ADD COLUMN IF NOT EXISTS tier vendor_tier DEFAULT 'tier_1_basic',
ADD COLUMN IF NOT EXISTS tier_updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
ADD COLUMN IF NOT EXISTS product_limit INTEGER DEFAULT 20,
ADD COLUMN IF NOT EXISTS featured_until TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS storefront_banner TEXT,
ADD COLUMN IF NOT EXISTS about_vendor TEXT,
ADD COLUMN IF NOT EXISTS contact_phone TEXT,
ADD COLUMN IF NOT EXISTS business_address TEXT,
ADD COLUMN IF NOT EXISTS verification_documents JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS total_orders INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS fulfillment_rate DECIMAL(5,2) DEFAULT 100.0;

-- Create product categories table
CREATE TABLE IF NOT EXISTS public.product_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  icon_name TEXT,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  parent_category_id UUID REFERENCES public.product_categories(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Insert home-related categories
INSERT INTO public.product_categories (name, description, icon_name, display_order) VALUES
('Furniture', 'Sofas, beds, tables, chairs, and storage solutions', 'Armchair', 1),
('Electronics & Appliances', 'TVs, refrigerators, washing machines, microwaves', 'Tv', 2),
('Kitchen & Dining', 'Cookware, dinnerware, kitchen gadgets', 'ChefHat', 3),
('Lighting & Electricals', 'Light fixtures, bulbs, electrical fittings', 'Lightbulb', 4),
('Bathroom & Plumbing', 'Fixtures, accessories, plumbing supplies', 'Droplets', 5),
('Security & Safety', 'CCTV, alarms, locks, safety equipment', 'Shield', 6),
('Tools & DIY', 'Power tools, hand tools, hardware', 'Wrench', 7),
('Interior Décor', 'Wall art, rugs, curtains, decorative items', 'Palette', 8),
('Garden & Outdoor', 'Plants, garden furniture, outdoor equipment', 'Trees', 9),
('Cleaning & Maintenance', 'Cleaning supplies, maintenance tools', 'Brush', 10)
ON CONFLICT (name) DO NOTHING;

-- Update products table to include vendor marketplace fields
ALTER TABLE public.products 
ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES public.product_categories(id),
ADD COLUMN IF NOT EXISTS vendor_id UUID REFERENCES public.vendors(id),
ADD COLUMN IF NOT EXISTS sku TEXT,
ADD COLUMN IF NOT EXISTS stock_quantity INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS min_order_quantity INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS max_order_quantity INTEGER,
ADD COLUMN IF NOT EXISTS weight_kg DECIMAL(8,2),
ADD COLUMN IF NOT EXISTS dimensions_cm TEXT, -- format: "L x W x H"
ADD COLUMN IF NOT EXISTS warranty_months INTEGER,
ADD COLUMN IF NOT EXISTS return_policy TEXT,
ADD COLUMN IF NOT EXISTS shipping_cost DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS free_shipping_threshold DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS average_rating DECIMAL(3,2) DEFAULT 0.0,
ADD COLUMN IF NOT EXISTS total_reviews INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS view_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS featured_until TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS is_bestseller BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS seo_title TEXT,
ADD COLUMN IF NOT EXISTS seo_description TEXT,
ADD COLUMN IF NOT EXISTS tags TEXT[];

-- Create product reviews table
CREATE TABLE IF NOT EXISTS public.product_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  vendor_id UUID NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL,
  order_id UUID, -- Reference to order for verified purchases
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_title TEXT,
  review_text TEXT,
  pros TEXT[],
  cons TEXT[],
  is_verified_purchase BOOLEAN DEFAULT false,
  is_approved BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  helpful_votes INTEGER DEFAULT 0,
  photos TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create vendor reviews table (separate from product reviews)
CREATE TABLE IF NOT EXISTS public.vendor_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL,
  order_id UUID, -- Reference to order for verified purchases
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_title TEXT,
  review_text TEXT,
  service_quality_rating INTEGER CHECK (service_quality_rating >= 1 AND service_quality_rating <= 5),
  delivery_rating INTEGER CHECK (delivery_rating >= 1 AND delivery_rating <= 5),
  communication_rating INTEGER CHECK (communication_rating >= 1 AND communication_rating <= 5),
  is_verified_purchase BOOLEAN DEFAULT false,
  is_approved BOOLEAN DEFAULT true,
  helpful_votes INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create orders table for marketplace purchases
CREATE TABLE IF NOT EXISTS public.marketplace_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL DEFAULT 'ORD' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0'),
  customer_id UUID NOT NULL,
  vendor_id UUID NOT NULL REFERENCES public.vendors(id),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  payment_method TEXT NOT NULL DEFAULT 'wallet' CHECK (payment_method IN ('wallet', 'paystack', 'flutterwave')),
  payment_reference TEXT,
  escrow_transaction_id UUID,
  
  -- Amounts
  subtotal DECIMAL(12,2) NOT NULL,
  shipping_cost DECIMAL(12,2) DEFAULT 0,
  tax_amount DECIMAL(12,2) DEFAULT 0,
  discount_amount DECIMAL(12,2) DEFAULT 0,
  total_amount DECIMAL(12,2) NOT NULL,
  
  -- Customer info
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  
  -- Shipping address
  shipping_address TEXT NOT NULL,
  shipping_city TEXT NOT NULL,
  shipping_state TEXT NOT NULL,
  shipping_postal_code TEXT,
  
  -- Delivery info
  estimated_delivery_date DATE,
  actual_delivery_date DATE,
  tracking_number TEXT,
  delivery_notes TEXT,
  
  -- Metadata
  order_notes TEXT,
  admin_notes TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create order items table
CREATE TABLE IF NOT EXISTS public.marketplace_order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.marketplace_orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(12,2) NOT NULL,
  total_price DECIMAL(12,2) NOT NULL,
  product_name TEXT NOT NULL, -- Snapshot of product name at time of order
  product_sku TEXT,
  special_instructions TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Update cart_items table
ALTER TABLE public.cart_items 
ADD COLUMN IF NOT EXISTS special_instructions TEXT,
ADD COLUMN IF NOT EXISTS selected_color TEXT,
ADD COLUMN IF NOT EXISTS selected_size TEXT;

-- Enable RLS on new tables
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_order_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for product_categories (public read)
CREATE POLICY "Everyone can view active categories" ON public.product_categories
  FOR SELECT USING (is_active = true);

CREATE POLICY "Super admins can manage categories" ON public.product_categories
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'super_admin' 
      AND ur.is_active = true
    )
  );

-- RLS Policies for product_reviews
CREATE POLICY "Everyone can view approved reviews" ON public.product_reviews
  FOR SELECT USING (is_approved = true);

CREATE POLICY "Users can create reviews for their purchases" ON public.product_reviews
  FOR INSERT WITH CHECK (reviewer_id = auth.uid());

CREATE POLICY "Users can update their own reviews" ON public.product_reviews
  FOR UPDATE USING (reviewer_id = auth.uid());

-- RLS Policies for vendor_reviews
CREATE POLICY "Everyone can view approved vendor reviews" ON public.vendor_reviews
  FOR SELECT USING (is_approved = true);

CREATE POLICY "Users can create vendor reviews" ON public.vendor_reviews
  FOR INSERT WITH CHECK (reviewer_id = auth.uid());

CREATE POLICY "Users can update their own vendor reviews" ON public.vendor_reviews
  FOR UPDATE USING (reviewer_id = auth.uid());

-- RLS Policies for marketplace_orders
CREATE POLICY "Users can view their own orders" ON public.marketplace_orders
  FOR SELECT USING (customer_id = auth.uid());

CREATE POLICY "Vendors can view orders for their products" ON public.marketplace_orders
  FOR SELECT USING (
    vendor_id IN (
      SELECT id FROM public.vendors WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create orders" ON public.marketplace_orders
  FOR INSERT WITH CHECK (customer_id = auth.uid());

CREATE POLICY "Vendors can update their orders" ON public.marketplace_orders
  FOR UPDATE USING (
    vendor_id IN (
      SELECT id FROM public.vendors WHERE user_id = auth.uid()
    )
  );

-- RLS Policies for marketplace_order_items
CREATE POLICY "Users can view their order items" ON public.marketplace_order_items
  FOR SELECT USING (
    order_id IN (
      SELECT id FROM public.marketplace_orders WHERE customer_id = auth.uid()
    )
  );

CREATE POLICY "Vendors can view their order items" ON public.marketplace_order_items
  FOR SELECT USING (
    order_id IN (
      SELECT mo.id FROM public.marketplace_orders mo
      JOIN public.vendors v ON v.id = mo.vendor_id
      WHERE v.user_id = auth.uid()
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_vendors_tier ON public.vendors(tier);
CREATE INDEX IF NOT EXISTS idx_vendors_featured ON public.vendors(featured_until) WHERE featured_until IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_products_vendor ON public.products(vendor_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_featured ON public.products(featured_until) WHERE featured_until IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_products_rating ON public.products(average_rating DESC);
CREATE INDEX IF NOT EXISTS idx_product_reviews_product ON public.product_reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_vendor_reviews_vendor ON public.vendor_reviews(vendor_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON public.marketplace_orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_vendor ON public.marketplace_orders(vendor_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.marketplace_orders(status);

-- Create function to update vendor product limits based on tier
CREATE OR REPLACE FUNCTION update_vendor_product_limits()
RETURNS TRIGGER AS $$
BEGIN
  -- Update product limit based on tier
  CASE NEW.tier
    WHEN 'tier_1_basic' THEN
      NEW.product_limit = 20;
    WHEN 'tier_2_verified' THEN  
      NEW.product_limit = 50;
    WHEN 'tier_3_trusted' THEN
      NEW.product_limit = NULL; -- Unlimited
  END CASE;
  
  -- Update tier timestamp
  NEW.tier_updated_at = now();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for vendor tier updates
DROP TRIGGER IF EXISTS trigger_update_vendor_limits ON public.vendors;
CREATE TRIGGER trigger_update_vendor_limits
  BEFORE UPDATE OF tier ON public.vendors
  FOR EACH ROW
  EXECUTE FUNCTION update_vendor_product_limits();

-- Create function to update product ratings when reviews are added/updated
CREATE OR REPLACE FUNCTION update_product_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.products
  SET 
    average_rating = (
      SELECT ROUND(AVG(rating::numeric), 2)
      FROM public.product_reviews
      WHERE product_id = COALESCE(NEW.product_id, OLD.product_id)
      AND is_approved = true
    ),
    total_reviews = (
      SELECT COUNT(*)
      FROM public.product_reviews
      WHERE product_id = COALESCE(NEW.product_id, OLD.product_id)
      AND is_approved = true
    )
  WHERE id = COALESCE(NEW.product_id, OLD.product_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create triggers for product rating updates
DROP TRIGGER IF EXISTS trigger_update_product_rating_insert ON public.product_reviews;
CREATE TRIGGER trigger_update_product_rating_insert
  AFTER INSERT ON public.product_reviews
  FOR EACH ROW
  EXECUTE FUNCTION update_product_rating();

DROP TRIGGER IF EXISTS trigger_update_product_rating_update ON public.product_reviews;  
CREATE TRIGGER trigger_update_product_rating_update
  AFTER UPDATE ON public.product_reviews
  FOR EACH ROW
  EXECUTE FUNCTION update_product_rating();

DROP TRIGGER IF EXISTS trigger_update_product_rating_delete ON public.product_reviews;
CREATE TRIGGER trigger_update_product_rating_delete
  AFTER DELETE ON public.product_reviews
  FOR EACH ROW
  EXECUTE FUNCTION update_product_rating();