-- Add betting service support and Payscribe integration
-- Update service types to include betting
ALTER TABLE utility_providers 
ADD COLUMN IF NOT EXISTS service_category TEXT DEFAULT 'utilities' CHECK (service_category IN ('utilities', 'betting', 'education', 'entertainment'));

-- Add betting providers table
CREATE TABLE IF NOT EXISTS betting_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_name TEXT NOT NULL,
  provider_code TEXT UNIQUE NOT NULL, -- For Payscribe API
  logo_url TEXT,
  min_deposit_amount NUMERIC DEFAULT 100,
  max_deposit_amount NUMERIC DEFAULT 1000000,
  is_active BOOLEAN DEFAULT true,
  commission_rate NUMERIC DEFAULT 2.0,
  api_status TEXT DEFAULT 'active' CHECK (api_status IN ('active', 'inactive', 'maintenance')),
  service_areas TEXT[] DEFAULT '{"Nationwide"}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Insert popular betting providers
INSERT INTO betting_providers (provider_name, provider_code, min_deposit_amount, max_deposit_amount, commission_rate) VALUES
('Bet9ja', 'bet9ja', 100, 500000, 1.5),
('SportyBet', 'sportybet', 100, 500000, 1.5),
('NairaBet', 'nairabet', 100, 300000, 1.8),
('1xBet', '1xbet', 100, 1000000, 2.0),
('BetKing', 'betking', 100, 300000, 1.5),
('22Bet', '22bet', 100, 500000, 2.0),
('Merrybet', 'merrybet', 100, 200000, 1.8);

-- Update wallet_transactions to include service_category
ALTER TABLE wallet_transactions 
ADD COLUMN IF NOT EXISTS service_category TEXT DEFAULT 'utilities';

-- Add payscribe_settings table for admin configuration
CREATE TABLE IF NOT EXISTS payscribe_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT UNIQUE NOT NULL,
  setting_value TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  updated_by UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Insert default Payscribe settings
INSERT INTO payscribe_settings (setting_key, setting_value, description) VALUES
('betting_enabled', 'true', 'Enable/disable betting services'),
('utilities_enabled', 'true', 'Enable/disable utility payments'),
('commission_rate_betting', '1.5', 'Default commission rate for betting services'),
('commission_rate_utilities', '2.0', 'Default commission rate for utility services'),
('max_daily_betting_amount', '1000000', 'Maximum daily betting deposit amount per user'),
('min_betting_amount', '100', 'Minimum betting deposit amount');

-- Add utility_service_categories for better organization
CREATE TABLE IF NOT EXISTS utility_service_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_name TEXT UNIQUE NOT NULL,
  category_code TEXT UNIQUE NOT NULL,
  icon_name TEXT,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Insert service categories
INSERT INTO utility_service_categories (category_name, category_code, icon_name, description, sort_order) VALUES
('Airtime & Data', 'airtime_data', 'Smartphone', 'Mobile airtime and data bundle purchases', 1),
('Electricity Bills', 'electricity', 'Zap', 'Electricity bill payments for all DISCOs', 2),
('Cable TV', 'cable_tv', 'Tv', 'Cable TV and streaming service subscriptions', 3),
('Internet Services', 'internet', 'Wifi', 'Internet and broadband service payments', 4),
('Betting Top-Up', 'betting', 'TrendingUp', 'Fund betting accounts and sports wallets', 5),
('Educational Payments', 'education', 'GraduationCap', 'WAEC, JAMB and other educational payments', 6);

-- Add RLS policies for betting_providers
ALTER TABLE betting_providers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Everyone can view active betting providers" 
ON betting_providers FOR SELECT 
USING (is_active = true);

CREATE POLICY "Super admins can manage betting providers" 
ON betting_providers FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin' 
  AND ur.is_active = true
));

-- Add RLS policies for payscribe_settings
ALTER TABLE payscribe_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Super admins can view payscribe settings" 
ON payscribe_settings FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin' 
  AND ur.is_active = true
));

CREATE POLICY "Super admins can manage payscribe settings" 
ON payscribe_settings FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin' 
  AND ur.is_active = true
));

-- Add RLS policies for utility_service_categories
ALTER TABLE utility_service_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Everyone can view active service categories" 
ON utility_service_categories FOR SELECT 
USING (is_active = true);

CREATE POLICY "Super admins can manage service categories" 
ON utility_service_categories FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin' 
  AND ur.is_active = true
));

-- Update updated_at trigger for new tables
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_betting_providers_updated_at 
    BEFORE UPDATE ON betting_providers 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payscribe_settings_updated_at 
    BEFORE UPDATE ON payscribe_settings 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_utility_service_categories_updated_at 
    BEFORE UPDATE ON utility_service_categories 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();