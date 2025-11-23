-- Backfill profiles for all existing auth users that are missing
WITH auth_with_meta AS (
  SELECT
    u.id              AS user_id,
    u.email,
    u.raw_user_meta_data,
    u.email_confirmed_at,
    u.last_sign_in_at,
    COALESCE(u.raw_user_meta_data->>'role', 'end_user') AS requested_role
  FROM auth.users u
)
INSERT INTO public.profiles (
  user_id,
  full_name,
  phone,
  primary_role,
  role,
  is_verified,
  is_active,
  last_login_at
)
SELECT
  a.user_id,
  COALESCE(
    a.raw_user_meta_data->>'full_name',
    split_part(a.email, '@', 1),
    a.email
  ) AS full_name,
  a.raw_user_meta_data->>'phone' AS phone,
  CASE
    WHEN a.requested_role IN (
      'super_admin','sub_admin','admin','finance_admin','property_admin',
      'support_admin','content_admin','agent','developer','vendor',
      'logistics_provider','end_user'
    ) THEN a.requested_role::public.app_role
    ELSE 'end_user'::public.app_role
  END AS primary_role,
  CASE
    WHEN a.requested_role IN (
      'super_admin','sub_admin','admin','finance_admin','property_admin',
      'support_admin','content_admin','agent','developer','vendor',
      'logistics_provider','end_user'
    ) THEN a.requested_role
    ELSE 'end_user'
  END AS role,
  (a.email_confirmed_at IS NOT NULL) AS is_verified,
  TRUE AS is_active,
  a.last_sign_in_at
FROM auth_with_meta a
LEFT JOIN public.profiles p ON p.user_id = a.user_id
WHERE p.user_id IS NULL;

-- Backfill at least one active role per user in user_roles
WITH auth_with_meta AS (
  SELECT
    u.id              AS user_id,
    COALESCE(u.raw_user_meta_data->>'role', 'end_user') AS requested_role
  FROM auth.users u
)
INSERT INTO public.user_roles (user_id, role, is_active)
SELECT
  a.user_id,
  CASE
    WHEN a.requested_role IN (
      'super_admin','sub_admin','admin','finance_admin','property_admin',
      'support_admin','content_admin','agent','developer','vendor',
      'logistics_provider','end_user'
    ) THEN a.requested_role::public.app_role
    ELSE 'end_user'::public.app_role
  END AS role,
  TRUE AS is_active
FROM auth_with_meta a
LEFT JOIN public.user_roles r ON r.user_id = a.user_id
WHERE r.user_id IS NULL;