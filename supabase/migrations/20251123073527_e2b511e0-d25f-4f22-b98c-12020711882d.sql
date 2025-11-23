-- Ensure unique relationship between auth.users and profiles
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_user_id_unique
  ON public.profiles (user_id);

-- Ensure a user cannot have duplicate entries for the same role
CREATE UNIQUE INDEX IF NOT EXISTS idx_user_roles_user_id_role_unique
  ON public.user_roles (user_id, role);

-- Automatically create / update profile and role when a new auth user is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_full_name text;
  v_phone text;
  v_role_text text;
  v_role public.app_role;
BEGIN
  -- Extract metadata safely
  v_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', '');
  v_phone := NEW.raw_user_meta_data->>'phone';
  v_role_text := COALESCE(NEW.raw_user_meta_data->>'role', 'end_user');

  -- Fallback to end_user if role is missing or invalid
  IF v_role_text NOT IN (
    'super_admin','sub_admin','admin','finance_admin','property_admin',
    'support_admin','content_admin','agent','developer','vendor',
    'logistics_provider','end_user'
  ) THEN
    v_role_text := 'end_user';
  END IF;

  v_role := v_role_text::public.app_role;

  -- Upsert profile for this auth user
  INSERT INTO public.profiles (
    user_id,
    full_name,
    phone,
    primary_role,
    role,
    is_verified,
    is_active
  )
  VALUES (
    NEW.id,
    v_full_name,
    v_phone,
    v_role,
    v_role_text,
    COALESCE(NEW.email_confirmed_at IS NOT NULL, FALSE),
    TRUE
  )
  ON CONFLICT (user_id) DO UPDATE SET
    full_name    = EXCLUDED.full_name,
    phone        = EXCLUDED.phone,
    primary_role = EXCLUDED.primary_role,
    role         = EXCLUDED.role,
    updated_at   = NOW();

  -- Ensure there is at least one active user_roles record
  INSERT INTO public.user_roles (user_id, role, is_active)
  VALUES (NEW.id, v_role, TRUE)
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Attach trigger to auth.users so it runs on every new signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE PROCEDURE public.handle_new_user();