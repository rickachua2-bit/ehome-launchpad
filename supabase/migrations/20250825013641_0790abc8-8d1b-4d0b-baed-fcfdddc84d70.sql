-- Create trusted_devices table for device recognition
CREATE TABLE IF NOT EXISTS public.trusted_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  device_id TEXT NOT NULL,
  device_name TEXT NOT NULL,
  user_agent TEXT,
  ip_address INET,
  location TEXT,
  browser_info JSONB DEFAULT '{}'::jsonb,
  is_trusted BOOLEAN DEFAULT FALSE,
  first_login_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  login_count INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, device_id)
);

-- Add RLS policies
ALTER TABLE public.trusted_devices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own devices"
ON public.trusted_devices
FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Users can manage their own devices"
ON public.trusted_devices
FOR ALL
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Super admins can manage all trusted devices"
ON public.trusted_devices
FOR ALL
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin'::app_role 
  AND ur.is_active = true
))
WITH CHECK (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin'::app_role 
  AND ur.is_active = true
));

-- Create device_notifications table for device-related alerts
CREATE TABLE IF NOT EXISTS public.device_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  device_id TEXT NOT NULL,
  notification_type TEXT NOT NULL, -- 'new_device_added', 'device_removed', 'suspicious_login'
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  device_info JSONB DEFAULT '{}'::jsonb,
  location_info JSONB DEFAULT '{}'::jsonb,
  is_read BOOLEAN DEFAULT FALSE,
  is_sent_email BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add RLS policies for device notifications
ALTER TABLE public.device_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own device notifications"
ON public.device_notifications
FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Users can update their own device notifications"
ON public.device_notifications
FOR UPDATE
USING (user_id = auth.uid());

CREATE POLICY "System can create device notifications"
ON public.device_notifications
FOR INSERT
WITH CHECK (true);

-- Add device tracking fields to custom_auth_settings
ALTER TABLE public.custom_auth_settings 
ADD COLUMN IF NOT EXISTS device_recognition_enabled BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS max_trusted_devices_per_user INTEGER DEFAULT 10,
ADD COLUMN IF NOT EXISTS device_trust_duration_days INTEGER DEFAULT 30,
ADD COLUMN IF NOT EXISTS notify_new_device_login BOOLEAN DEFAULT TRUE;

-- Create function to generate device fingerprint
CREATE OR REPLACE FUNCTION public.generate_device_fingerprint(
  user_agent_param TEXT,
  ip_address_param INET DEFAULT NULL,
  additional_info JSONB DEFAULT '{}'::jsonb
) RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  fingerprint TEXT;
BEGIN
  -- Create a hash-based fingerprint from device characteristics
  fingerprint := encode(
    digest(
      COALESCE(user_agent_param, '') || 
      COALESCE(ip_address_param::TEXT, '') ||
      COALESCE(additional_info::TEXT, '{}'),
      'sha256'
    ),
    'hex'
  );
  
  RETURN substring(fingerprint, 1, 32); -- Return first 32 characters
END;
$$;

-- Create function to check if device is trusted for user
CREATE OR REPLACE FUNCTION public.is_device_trusted(
  user_id_param UUID,
  device_id_param TEXT
) RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  is_trusted_result BOOLEAN := FALSE;
  device_exists BOOLEAN := FALSE;
BEGIN
  SELECT EXISTS(
    SELECT 1 FROM public.trusted_devices 
    WHERE user_id = user_id_param 
    AND device_id = device_id_param 
    AND is_active = true
  ) INTO device_exists;
  
  IF device_exists THEN
    SELECT is_trusted INTO is_trusted_result
    FROM public.trusted_devices 
    WHERE user_id = user_id_param 
    AND device_id = device_id_param 
    AND is_active = true;
  END IF;
  
  RETURN COALESCE(is_trusted_result, FALSE);
END;
$$;

-- Create function to register new device
CREATE OR REPLACE FUNCTION public.register_device_login(
  user_id_param UUID,
  device_id_param TEXT,
  device_name_param TEXT,
  user_agent_param TEXT DEFAULT NULL,
  ip_address_param INET DEFAULT NULL,
  location_param TEXT DEFAULT NULL,
  browser_info_param JSONB DEFAULT '{}'::jsonb
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  device_record RECORD;
  is_new_device BOOLEAN := FALSE;
  result JSONB;
BEGIN
  -- Check if device already exists
  SELECT * INTO device_record
  FROM public.trusted_devices 
  WHERE user_id = user_id_param 
  AND device_id = device_id_param;
  
  IF device_record IS NULL THEN
    -- New device - insert record
    INSERT INTO public.trusted_devices (
      user_id, device_id, device_name, user_agent, 
      ip_address, location, browser_info, is_trusted
    ) VALUES (
      user_id_param, device_id_param, device_name_param, user_agent_param,
      ip_address_param, location_param, browser_info_param, FALSE
    );
    
    is_new_device := TRUE;
    
    -- Create notification for new device
    INSERT INTO public.device_notifications (
      user_id, device_id, notification_type, title, message, device_info, location_info
    ) VALUES (
      user_id_param, device_id_param, 'new_device_login',
      'New Device Login Detected',
      'You logged in from a new device: ' || device_name_param || 
      CASE WHEN location_param IS NOT NULL THEN ' from ' || location_param ELSE '' END,
      jsonb_build_object('device_name', device_name_param, 'user_agent', user_agent_param),
      jsonb_build_object('location', location_param, 'ip', ip_address_param::TEXT)
    );
  ELSE
    -- Existing device - update last login
    UPDATE public.trusted_devices 
    SET 
      last_login_at = NOW(),
      login_count = login_count + 1,
      ip_address = COALESCE(ip_address_param, ip_address),
      location = COALESCE(location_param, location),
      updated_at = NOW()
    WHERE user_id = user_id_param AND device_id = device_id_param;
  END IF;
  
  -- Return result
  result := jsonb_build_object(
    'is_new_device', is_new_device,
    'is_trusted', COALESCE(device_record.is_trusted, FALSE),
    'requires_otp', is_new_device OR NOT COALESCE(device_record.is_trusted, FALSE)
  );
  
  RETURN result;
END;
$$;