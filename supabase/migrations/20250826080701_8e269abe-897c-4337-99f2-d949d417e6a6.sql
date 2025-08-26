-- Add unique constraint on user_id if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'vendors_user_id_key'
    ) THEN
        ALTER TABLE public.vendors ADD CONSTRAINT vendors_user_id_key UNIQUE (user_id);
    END IF;
END $$;

-- Create trigger to auto-create vendor profile on user signup
CREATE OR REPLACE FUNCTION public.create_vendor_profile_on_signup()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only create vendor profile for users with vendor role
  IF EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_id = NEW.id AND role = 'vendor' AND is_active = true
  ) THEN
    INSERT INTO public.vendors (
      user_id,
      business_name,
      tier,
      business_type,
      contact_person,
      email,
      is_active,
      rating,
      total_reviews,
      total_sales
    ) VALUES (
      NEW.id,
      COALESCE(NEW.raw_user_meta_data->>'business_name', 'My Store'),
      'tier_1_basic',
      'general',
      COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
      NEW.email,
      true,
      0.0,
      0,
      0
    )
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger on auth.users table
DROP TRIGGER IF EXISTS create_vendor_profile_trigger ON auth.users;
CREATE TRIGGER create_vendor_profile_trigger
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.create_vendor_profile_on_signup();

-- Ensure all existing users with vendor role have profiles
INSERT INTO public.vendors (
  user_id,
  business_name,
  tier,
  business_type,
  contact_person,
  email,
  is_active,
  rating,
  total_reviews,
  total_sales
)
SELECT 
  ur.user_id,
  'My Store',
  'tier_1_basic',
  'general',
  COALESCE(au.email, 'Vendor'),
  COALESCE(au.email, ''),
  true,
  0.0,
  0,
  0
FROM public.user_roles ur
LEFT JOIN auth.users au ON au.id = ur.user_id
WHERE ur.role = 'vendor' 
  AND ur.is_active = true
  AND NOT EXISTS (
    SELECT 1 FROM public.vendors v WHERE v.user_id = ur.user_id
  )
ON CONFLICT (user_id) DO NOTHING;