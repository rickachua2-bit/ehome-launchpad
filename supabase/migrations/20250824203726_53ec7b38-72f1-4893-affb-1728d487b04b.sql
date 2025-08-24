-- Add role-specific fields to users table
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS phone text,
ADD COLUMN IF NOT EXISTS preferred_location text,
ADD COLUMN IF NOT EXISTS company_name text,
ADD COLUMN IF NOT EXISTS registration_number text,
ADD COLUMN IF NOT EXISTS business_type text,
ADD COLUMN IF NOT EXISTS fleet_size integer,
ADD COLUMN IF NOT EXISTS vehicle_types text[],
ADD COLUMN IF NOT EXISTS invite_code text,
ADD COLUMN IF NOT EXISTS is_company_verified boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS additional_info jsonb DEFAULT '{}';

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_users_phone ON public.users(phone);
CREATE INDEX IF NOT EXISTS idx_users_company_name ON public.users(company_name);
CREATE INDEX IF NOT EXISTS idx_users_preferred_location ON public.users(preferred_location);
CREATE INDEX IF NOT EXISTS idx_users_invite_code ON public.users(invite_code);

-- Create function to validate role-specific data
CREATE OR REPLACE FUNCTION validate_user_role_data()
RETURNS TRIGGER AS $$
BEGIN
  -- Validate end_user fields
  IF NEW.role = 'end_user' THEN
    IF NEW.phone IS NULL OR NEW.preferred_location IS NULL THEN
      RAISE EXCEPTION 'Phone and preferred location are required for end users';
    END IF;
  END IF;
  
  -- Validate agent/developer fields  
  IF NEW.role = 'agent' OR NEW.role = 'developer' THEN
    IF NEW.company_name IS NULL OR NEW.phone IS NULL THEN
      RAISE EXCEPTION 'Company name and phone are required for agents/developers';
    END IF;
  END IF;
  
  -- Validate vendor fields
  IF NEW.role = 'vendor' THEN
    IF NEW.company_name IS NULL OR NEW.business_type IS NULL OR NEW.phone IS NULL THEN
      RAISE EXCEPTION 'Company name, business type and phone are required for vendors';
    END IF;
  END IF;
  
  -- Validate logistics provider fields
  IF NEW.role = 'logistics_provider' THEN
    IF NEW.company_name IS NULL OR NEW.phone IS NULL OR NEW.fleet_size IS NULL OR NEW.vehicle_types IS NULL THEN
      RAISE EXCEPTION 'Company name, phone, fleet size and vehicle types are required for logistics providers';
    END IF;
  END IF;
  
  -- Validate admin fields  
  IF NEW.role = 'admin' OR NEW.role = 'super_admin' THEN
    -- Admin validation can be added here if needed
    NULL;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for role data validation
DROP TRIGGER IF EXISTS validate_user_role_data_trigger ON public.users;
CREATE TRIGGER validate_user_role_data_trigger
  BEFORE INSERT OR UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION validate_user_role_data();

-- Update existing test users with sample role-specific data
UPDATE public.users 
SET 
  phone = '+234 800 000 0001',
  preferred_location = 'Lagos, Nigeria'
WHERE email = 'user@ehomes.ng' AND role = 'end_user';

UPDATE public.users 
SET 
  phone = '+234 800 000 0002', 
  company_name = 'Prime Properties Agency',
  registration_number = 'RC123456'
WHERE email = 'agent@ehomes.ng' AND role = 'agent';

UPDATE public.users 
SET 
  phone = '+234 800 000 0003',
  company_name = 'HomeStyle Furniture',
  business_type = 'Furniture'
WHERE email = 'vendor@ehomes.ng' AND role = 'vendor';

UPDATE public.users 
SET 
  phone = '+234 800 000 0004',
  company_name = 'Swift Logistics',
  fleet_size = 5,
  vehicle_types = ARRAY['Van', 'Truck']
WHERE email = 'logistics@ehomes.ng' AND role = 'logistics_provider';