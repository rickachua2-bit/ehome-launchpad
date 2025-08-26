-- Create vendor tier upgrade requests table
CREATE TABLE public.vendor_tier_upgrade_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  current_tier vendor_tier NOT NULL,
  requested_tier vendor_tier NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'processing')),
  documents_uploaded JSONB DEFAULT '{}',
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed')),
  payment_amount NUMERIC DEFAULT 0,
  payment_reference TEXT,
  admin_notes TEXT,
  rejection_reason TEXT,
  processed_by UUID REFERENCES auth.users(id),
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.vendor_tier_upgrade_requests ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Vendors can view their own upgrade requests" 
ON public.vendor_tier_upgrade_requests 
FOR SELECT 
USING (
  vendor_id IN (
    SELECT id FROM public.vendors WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Vendors can create upgrade requests" 
ON public.vendor_tier_upgrade_requests 
FOR INSERT 
WITH CHECK (
  vendor_id IN (
    SELECT id FROM public.vendors WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Vendors can update their pending requests" 
ON public.vendor_tier_upgrade_requests 
FOR UPDATE 
USING (
  vendor_id IN (
    SELECT id FROM public.vendors WHERE user_id = auth.uid()
  )
  AND status = 'pending'
);

CREATE POLICY "Super admins can manage all upgrade requests" 
ON public.vendor_tier_upgrade_requests 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin' 
    AND ur.is_active = true
  )
);

-- Create upgrade tracking function
CREATE OR REPLACE FUNCTION public.process_vendor_tier_upgrade(
  request_id UUID,
  approved BOOLEAN,
  admin_notes TEXT DEFAULT NULL,
  processed_by_id UUID DEFAULT NULL
) RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  upgrade_request RECORD;
  vendor_record RECORD;
BEGIN
  -- Get upgrade request
  SELECT * INTO upgrade_request
  FROM public.vendor_tier_upgrade_requests
  WHERE id = request_id AND status = 'pending';
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Upgrade request not found or already processed';
  END IF;
  
  -- Get vendor record
  SELECT * INTO vendor_record
  FROM public.vendors
  WHERE id = upgrade_request.vendor_id;
  
  IF approved THEN
    -- Update vendor tier
    UPDATE public.vendors
    SET 
      tier = upgrade_request.requested_tier,
      updated_at = now()
    WHERE id = upgrade_request.vendor_id;
    
    -- Update request status
    UPDATE public.vendor_tier_upgrade_requests
    SET 
      status = 'approved',
      admin_notes = COALESCE(process_vendor_tier_upgrade.admin_notes, admin_notes),
      processed_by = COALESCE(processed_by_id, auth.uid()),
      processed_at = now(),
      updated_at = now()
    WHERE id = request_id;
    
  ELSE
    -- Update request status as rejected
    UPDATE public.vendor_tier_upgrade_requests
    SET 
      status = 'rejected',
      admin_notes = COALESCE(process_vendor_tier_upgrade.admin_notes, admin_notes),
      processed_by = COALESCE(processed_by_id, auth.uid()),
      processed_at = now(),
      updated_at = now()
    WHERE id = request_id;
  END IF;
  
  RETURN true;
END;
$$;

-- Create tier upgrade notification logs table
CREATE TABLE public.vendor_tier_upgrade_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  upgrade_request_id UUID NOT NULL REFERENCES public.vendor_tier_upgrade_requests(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL CHECK (notification_type IN ('submitted', 'approved', 'rejected', 'processing')),
  message TEXT NOT NULL,
  email_sent BOOLEAN DEFAULT false,
  sms_sent BOOLEAN DEFAULT false,
  push_sent BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.vendor_tier_upgrade_notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for notifications
CREATE POLICY "Vendors can view their own upgrade notifications" 
ON public.vendor_tier_upgrade_notifications 
FOR SELECT 
USING (
  vendor_id IN (
    SELECT id FROM public.vendors WHERE user_id = auth.uid()
  )
);

CREATE POLICY "System can create upgrade notifications" 
ON public.vendor_tier_upgrade_notifications 
FOR INSERT 
WITH CHECK (true);

-- Create trigger for automatic notifications
CREATE OR REPLACE FUNCTION public.trigger_vendor_upgrade_notification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  vendor_record RECORD;
  message TEXT;
BEGIN
  -- Get vendor info
  SELECT v.*, u.email, u.phone 
  INTO vendor_record
  FROM public.vendors v
  JOIN auth.users u ON u.id = v.user_id
  WHERE v.id = NEW.vendor_id;
  
  -- Create appropriate message
  CASE NEW.status
    WHEN 'pending' THEN
      message := 'Your tier upgrade request has been submitted and is under review.';
    WHEN 'processing' THEN
      message := 'Your tier upgrade request is being processed.';
    WHEN 'approved' THEN
      message := 'Congratulations! Your tier upgrade has been approved. Welcome to ' || 
                CASE NEW.requested_tier
                  WHEN 'tier_2_verified' THEN 'Verified Vendor (Tier 2)'
                  WHEN 'tier_3_trusted' THEN 'Trusted Vendor (Tier 3)'
                  ELSE 'your new tier'
                END || '!';
    WHEN 'rejected' THEN
      message := 'Your tier upgrade request has been declined. Please review the feedback and try again.';
    ELSE
      message := 'Your tier upgrade status has been updated.';
  END CASE;
  
  -- Insert notification
  INSERT INTO public.vendor_tier_upgrade_notifications (
    vendor_id, 
    upgrade_request_id, 
    notification_type, 
    message
  ) VALUES (
    NEW.vendor_id,
    NEW.id,
    NEW.status,
    message
  );
  
  RETURN NEW;
END;
$$;

-- Create trigger for INSERT only (no OLD values)
CREATE TRIGGER vendor_upgrade_status_notification_insert
  AFTER INSERT ON public.vendor_tier_upgrade_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_vendor_upgrade_notification();

-- Create trigger for UPDATE only  
CREATE TRIGGER vendor_upgrade_status_notification_update
  AFTER UPDATE OF status ON public.vendor_tier_upgrade_requests
  FOR EACH ROW
  WHEN (NEW.status IS DISTINCT FROM OLD.status)
  EXECUTE FUNCTION public.trigger_vendor_upgrade_notification();