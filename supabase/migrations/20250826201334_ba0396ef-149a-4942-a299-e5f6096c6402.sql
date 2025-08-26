-- Create function to automatically create logistics profile
CREATE OR REPLACE FUNCTION public.create_logistics_profile_on_login()
RETURNS TRIGGER AS $$
BEGIN
  -- Only create profile for logistics_provider role
  IF NEW.role = 'logistics_provider' THEN
    -- Insert logistics profile with default Tier 1 settings
    INSERT INTO public.logistics_users (
      user_id,
      tier,
      status,
      wallet_balance,
      vehicles_allowed
    ) VALUES (
      NEW.id,
      1,
      'active',
      0,
      2
    ) ON CONFLICT (user_id) DO NOTHING; -- Prevent duplicate if profile already exists
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to auto-create logistics profiles
DROP TRIGGER IF EXISTS auto_create_logistics_profile ON public.users;
CREATE TRIGGER auto_create_logistics_profile
  AFTER INSERT OR UPDATE OF role ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.create_logistics_profile_on_login();