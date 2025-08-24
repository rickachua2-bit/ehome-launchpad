-- Create a test super admin user for testing the new authentication system
DO $$
DECLARE
    admin_user_id UUID;
    session_token TEXT;
    expires_at TIMESTAMP WITH TIME ZONE;
BEGIN
    -- Only create if no super admin exists
    IF NOT EXISTS (SELECT 1 FROM public.users WHERE role = 'super_admin' LIMIT 1) THEN
        -- Insert test super admin user with bcrypt hash for password "admin123456"
        INSERT INTO public.users (
            id,
            name,
            email,
            password_hash,
            role,
            is_verified,
            is_active
        ) VALUES (
            gen_random_uuid(),
            'System Administrator',
            'admin@ehomes.ng',
            '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LEb5XpvpW8Q8z8.MG', -- bcrypt hash for "admin123456"
            'super_admin',
            true,
            true
        ) RETURNING id INTO admin_user_id;

        RAISE NOTICE 'Created test super admin user: admin@ehomes.ng with password: admin123456';
        RAISE NOTICE 'User ID: %', admin_user_id;
    ELSE
        RAISE NOTICE 'Super admin user already exists - skipping creation';
    END IF;
END $$;