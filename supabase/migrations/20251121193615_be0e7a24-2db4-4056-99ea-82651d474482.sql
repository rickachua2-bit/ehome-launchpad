-- Add property value fields to legal services requests
ALTER TABLE legal_services_requests
ADD COLUMN IF NOT EXISTS property_value NUMERIC,
ADD COLUMN IF NOT EXISTS property_value_source TEXT DEFAULT 'user_provided' CHECK (property_value_source IN ('user_provided', 'ai_extracted', 'admin_set')),
ADD COLUMN IF NOT EXISTS property_details JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS document_count INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS calculated_percentage_fee NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS calculated_fixed_fee NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_calculated_fee NUMERIC DEFAULT 0;

-- Create legal service pricing configuration table
CREATE TABLE IF NOT EXISTS legal_service_pricing_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_type TEXT NOT NULL CHECK (service_type IN ('document_preparation', 'document_verification')),
  document_count_category TEXT NOT NULL CHECK (document_count_category IN ('single', 'multiple', 'bulk')),
  percentage_rate NUMERIC NOT NULL DEFAULT 3.0,
  fixed_fee NUMERIC NOT NULL DEFAULT 0,
  min_fee NUMERIC DEFAULT 100000,
  max_fee NUMERIC,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(service_type, document_count_category)
);

-- Insert default pricing for document preparation (Option A)
INSERT INTO legal_service_pricing_config (service_type, document_count_category, percentage_rate, fixed_fee, min_fee)
VALUES 
  ('document_preparation', 'single', 3.0, 25000, 100000),
  ('document_preparation', 'multiple', 3.0, 50000, 150000),
  ('document_preparation', 'bulk', 3.0, 100000, 200000)
ON CONFLICT (service_type, document_count_category) DO UPDATE SET
  percentage_rate = EXCLUDED.percentage_rate,
  fixed_fee = EXCLUDED.fixed_fee,
  min_fee = EXCLUDED.min_fee,
  updated_at = now();

-- Insert default pricing for document verification (keep existing)
INSERT INTO legal_service_pricing_config (service_type, document_count_category, percentage_rate, fixed_fee, min_fee)
VALUES 
  ('document_verification', 'single', 0, 25000, 25000),
  ('document_verification', 'multiple', 0, 50000, 50000),
  ('document_verification', 'bulk', 0, 0, 0)
ON CONFLICT (service_type, document_count_category) DO NOTHING;