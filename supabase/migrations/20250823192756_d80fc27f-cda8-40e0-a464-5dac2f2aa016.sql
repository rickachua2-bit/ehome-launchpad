-- Promote abrahamsemovo@gmail.com to Super Admin role

DO $$
DECLARE
    target_user_id UUID;
BEGIN
    -- Get the user ID from auth.users
    SELECT id INTO target_user_id 
    FROM auth.users 
    WHERE email = 'abrahamsemovo@gmail.com';
    
    -- Check if user exists
    IF target_user_id IS NULL THEN
        RAISE NOTICE 'User with email abrahamsemovo@gmail.com not found in auth.users';
        RETURN;
    END IF;
    
    RAISE NOTICE 'Found user ID: %', target_user_id;
    
    -- Update or insert profile with super_admin role
    INSERT INTO public.profiles (
        user_id, 
        role, 
        primary_role,
        is_verified,
        is_active,
        full_name,
        email
    ) VALUES (
        target_user_id,
        'super_admin',
        'super_admin', 
        true,
        true,
        'Super Administrator',
        'abrahamsemovo@gmail.com'
    )
    ON CONFLICT (user_id) 
    DO UPDATE SET 
        role = 'super_admin',
        primary_role = 'super_admin',
        is_verified = true,
        is_active = true,
        full_name = COALESCE(profiles.full_name, 'Super Administrator'),
        email = COALESCE(profiles.email, 'abrahamsemovo@gmail.com'),
        updated_at = now();
    
    RAISE NOTICE 'Updated profile for user %', target_user_id;
    
    -- Insert or update user_roles table
    INSERT INTO public.user_roles (
        user_id,
        role,
        is_active
    ) VALUES (
        target_user_id,
        'super_admin',
        true
    )
    ON CONFLICT (user_id, role) 
    DO UPDATE SET 
        is_active = true,
        updated_at = now();
    
    RAISE NOTICE 'Updated user_roles for user %', target_user_id;
    
    -- Create super admin settings if they don't exist
    INSERT INTO public.super_admin_settings (
        user_id,
        session_timeout_minutes,
        require_2fa,
        password_reset_required
    ) VALUES (
        target_user_id,
        30,
        false,
        false
    )
    ON CONFLICT (user_id) 
    DO UPDATE SET
        session_timeout_minutes = 30,
        require_2fa = false,
        password_reset_required = false,
        updated_at = now();
    
    RAISE NOTICE 'Created/updated super_admin_settings for user %', target_user_id;
    
END $$;