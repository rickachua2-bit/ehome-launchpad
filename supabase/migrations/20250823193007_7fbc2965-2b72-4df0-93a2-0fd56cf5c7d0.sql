-- Fix Super Admin login issue for abrahamsemovo@gmail.com

DO $$
DECLARE
    target_user_id UUID;
BEGIN
    -- Get the user ID from auth.users by email
    SELECT id INTO target_user_id 
    FROM auth.users 
    WHERE email = 'abrahamsemovo@gmail.com';
    
    -- Log the user ID for debugging
    RAISE NOTICE 'Target user ID: %', target_user_id;
    
    -- If user not found, exit
    IF target_user_id IS NULL THEN
        RAISE NOTICE 'User abrahamsemovo@gmail.com not found in auth.users';
        RETURN;
    END IF;
    
    -- Update the profile role to admin (since super_admin is not in the enum)
    UPDATE public.profiles 
    SET 
        role = 'admin',
        primary_role = 'super_admin',
        is_verified = true,
        is_active = true,
        updated_at = now()
    WHERE user_id = target_user_id;
    
    RAISE NOTICE 'Updated profile role to admin for user %', target_user_id;
    
    -- Delete any existing user_roles for this user to clean up
    DELETE FROM public.user_roles 
    WHERE user_id = target_user_id;
    
    -- Insert super_admin role in user_roles table
    INSERT INTO public.user_roles (
        user_id,
        role,
        is_active
    ) VALUES (
        target_user_id,
        'super_admin',
        true
    );
    
    -- Also insert admin role for compatibility
    INSERT INTO public.user_roles (
        user_id,
        role,
        is_active
    ) VALUES (
        target_user_id,
        'admin',
        true
    );
    
    RAISE NOTICE 'Inserted super_admin and admin roles for user %', target_user_id;
    
    -- Update auth.users metadata to include super_admin role
    UPDATE auth.users 
    SET raw_user_meta_data = COALESCE(raw_user_meta_data, '{}'::jsonb) || '{"role": "super_admin"}'::jsonb
    WHERE id = target_user_id;
    
    RAISE NOTICE 'Updated auth.users metadata for user %', target_user_id;
    
END $$;