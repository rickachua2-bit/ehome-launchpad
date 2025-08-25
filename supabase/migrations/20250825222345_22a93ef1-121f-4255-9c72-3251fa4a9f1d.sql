-- Add new tables for enhanced vendor dashboard

-- Vendor promotions and marketing campaigns
CREATE TABLE vendor_promotions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  promotion_type TEXT NOT NULL CHECK (promotion_type IN ('discount_coupon', 'flash_sale', 'featured_product')),
  title TEXT NOT NULL,
  description TEXT,
  discount_percentage NUMERIC,
  discount_amount NUMERIC,
  start_date TIMESTAMP WITH TIME ZONE,
  end_date TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  usage_limit INTEGER,
  usage_count INTEGER DEFAULT 0,
  applicable_products UUID[], -- array of product IDs
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Vendor disputes
CREATE TABLE vendor_disputes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES marketplace_orders(id),
  buyer_id UUID NOT NULL,
  vendor_id UUID NOT NULL REFERENCES vendors(id),
  dispute_type TEXT NOT NULL CHECK (dispute_type IN ('product_quality', 'delivery_delay', 'wrong_item', 'damaged_item', 'not_delivered', 'other')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'in_review', 'resolved', 'escalated', 'closed')),
  buyer_evidence JSONB DEFAULT '[]',
  vendor_response TEXT,
  vendor_evidence JSONB DEFAULT '[]',
  admin_notes TEXT,
  resolution TEXT,
  resolved_by UUID,
  resolved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Vendor customer relationships (CRM)
CREATE TABLE vendor_customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL,
  customer_name TEXT,
  customer_email TEXT,
  customer_phone TEXT,
  customer_type TEXT DEFAULT 'new' CHECK (customer_type IN ('vip', 'returning', 'new')),
  total_orders INTEGER DEFAULT 0,
  total_spent NUMERIC DEFAULT 0,
  last_order_date TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(vendor_id, customer_id)
);

-- Vendor stock alerts
CREATE TABLE vendor_stock_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  alert_threshold INTEGER NOT NULL DEFAULT 5,
  is_active BOOLEAN DEFAULT true,
  last_alerted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(vendor_id, product_id)
);

-- Enhanced wallet transactions
ALTER TABLE wallet_transactions 
ADD COLUMN IF NOT EXISTS commission_amount NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS tax_amount NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS invoice_number TEXT,
ADD COLUMN IF NOT EXISTS payment_method TEXT;

-- Add indexes for performance
CREATE INDEX idx_vendor_promotions_vendor_id ON vendor_promotions(vendor_id);
CREATE INDEX idx_vendor_promotions_active ON vendor_promotions(is_active, start_date, end_date);
CREATE INDEX idx_vendor_disputes_vendor_id ON vendor_disputes(vendor_id);
CREATE INDEX idx_vendor_disputes_status ON vendor_disputes(status);
CREATE INDEX idx_vendor_customers_vendor_id ON vendor_customers(vendor_id);
CREATE INDEX idx_vendor_customers_type ON vendor_customers(customer_type);
CREATE INDEX idx_vendor_stock_alerts_vendor_id ON vendor_stock_alerts(vendor_id);

-- Enable RLS
ALTER TABLE vendor_promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_stock_alerts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for vendor promotions
CREATE POLICY "Vendors can manage their own promotions" ON vendor_promotions
  FOR ALL USING (vendor_id IN (SELECT id FROM vendors WHERE user_id = auth.uid()));

-- RLS Policies for vendor disputes  
CREATE POLICY "Vendors can view their own disputes" ON vendor_disputes
  FOR SELECT USING (vendor_id IN (SELECT id FROM vendors WHERE user_id = auth.uid()));

CREATE POLICY "Vendors can update their own disputes" ON vendor_disputes
  FOR UPDATE USING (vendor_id IN (SELECT id FROM vendors WHERE user_id = auth.uid()));

-- RLS Policies for vendor customers
CREATE POLICY "Vendors can manage their own customers" ON vendor_customers
  FOR ALL USING (vendor_id IN (SELECT id FROM vendors WHERE user_id = auth.uid()));

-- RLS Policies for stock alerts
CREATE POLICY "Vendors can manage their own stock alerts" ON vendor_stock_alerts
  FOR ALL USING (vendor_id IN (SELECT id FROM vendors WHERE user_id = auth.uid()));