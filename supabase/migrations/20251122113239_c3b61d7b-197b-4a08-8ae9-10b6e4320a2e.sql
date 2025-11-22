-- Insert super admin into users table
-- This fixes the "Verification succeeded but user account could not be loaded" error

INSERT INTO public.users (
  id,
  name,
  email,
  password_hash,
  role,
  is_verified,
  is_active,
  phone,
  kyc_tier,
  verification_status,
  created_at,
  updated_at
)
SELECT
  p.user_id,
  p.full_name,
  au.email,
  '$2a$12$LKepO7x8fGQGuPl5KmYTb.dummy', -- Placeholder hash
  'super_admin',
  true,
  true,
  p.phone,
  'tier_4_enterprise',
  'approved',
  p.created_at,
  p.updated_at
FROM profiles p
JOIN auth.users au ON au.id = p.user_id
WHERE p.primary_role = 'super_admin'
  AND NOT EXISTS (
    SELECT 1 FROM public.users u WHERE u.id = p.user_id
  )
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  email = EXCLUDED.email,
  role = 'super_admin',
  is_verified = true,
  is_active = true,
  phone = EXCLUDED.phone,
  kyc_tier = 'tier_4_enterprise',
  verification_status = 'approved',
  updated_at = now();