-- Create referral commission escrow settings table
CREATE TABLE IF NOT EXISTS public.referral_commission_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  min_commission_percentage NUMERIC NOT NULL DEFAULT 5.0,
  max_commission_percentage NUMERIC NOT NULL DEFAULT 20.0,
  default_commission_percentage NUMERIC NOT NULL DEFAULT 10.0,
  escrow_hold_days INTEGER NOT NULL DEFAULT 7,
  auto_release_enabled BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create referral commission escrow table
CREATE TABLE IF NOT EXISTS public.referral_commission_escrow (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  referrer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  assignee_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  deal_amount NUMERIC NOT NULL,
  commission_type TEXT NOT NULL DEFAULT 'percentage' CHECK (commission_type IN ('percentage', 'fixed')),
  commission_value NUMERIC NOT NULL,
  commission_amount NUMERIC NOT NULL,
  escrow_status TEXT NOT NULL DEFAULT 'pending' CHECK (escrow_status IN ('pending', 'held', 'released', 'disputed', 'cancelled')),
  deal_confirmed_by_referrer BOOLEAN NOT NULL DEFAULT false,
  deal_confirmed_by_assignee BOOLEAN NOT NULL DEFAULT false,
  escrow_transaction_id UUID,
  wallet_transaction_id UUID,
  release_date TIMESTAMP WITH TIME ZONE,
  dispute_reason TEXT,
  disputed_by UUID REFERENCES auth.users(id),
  resolved_by UUID REFERENCES auth.users(id),
  resolved_at TIMESTAMP WITH TIME ZONE,
  resolution_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create referral commission notifications table
CREATE TABLE IF NOT EXISTS public.referral_commission_notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  commission_escrow_id UUID NOT NULL REFERENCES public.referral_commission_escrow(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL CHECK (notification_type IN ('commission_created', 'deal_confirmed', 'commission_released', 'commission_disputed', 'dispute_resolved')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  metadata JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add commission escrow fields to leads table
ALTER TABLE public.leads 
ADD COLUMN IF NOT EXISTS has_referral_commission BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS commission_escrow_id UUID REFERENCES public.referral_commission_escrow(id),
ADD COLUMN IF NOT EXISTS deal_amount NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS deal_closed_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS commission_status TEXT DEFAULT 'none' CHECK (commission_status IN ('none', 'pending', 'in_escrow', 'paid', 'disputed'));

-- Enable RLS on new tables
ALTER TABLE public.referral_commission_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_commission_escrow ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_commission_notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for referral_commission_settings
CREATE POLICY "Everyone can view commission settings" 
ON public.referral_commission_settings 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Super admins can manage commission settings" 
ON public.referral_commission_settings 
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

-- RLS Policies for referral_commission_escrow
CREATE POLICY "Users can view their own commission escrows" 
ON public.referral_commission_escrow 
FOR SELECT 
USING (auth.uid() = referrer_id OR auth.uid() = assignee_id);

CREATE POLICY "Users can update their own commission escrows" 
ON public.referral_commission_escrow 
FOR UPDATE 
USING (auth.uid() = referrer_id OR auth.uid() = assignee_id);

CREATE POLICY "System can create commission escrows" 
ON public.referral_commission_escrow 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Super admins can manage all commission escrows" 
ON public.referral_commission_escrow 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin'::app_role 
  AND ur.is_active = true
));

-- RLS Policies for referral_commission_notifications
CREATE POLICY "Users can view their own commission notifications" 
ON public.referral_commission_notifications 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own commission notifications" 
ON public.referral_commission_notifications 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "System can create commission notifications" 
ON public.referral_commission_notifications 
FOR INSERT 
WITH CHECK (true);

-- Create function to create commission escrow
CREATE OR REPLACE FUNCTION public.create_commission_escrow(
  p_lead_id UUID,
  p_referrer_id UUID,
  p_assignee_id UUID,
  p_deal_amount NUMERIC,
  p_commission_type TEXT DEFAULT 'percentage',
  p_commission_value NUMERIC DEFAULT 10.0
) RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_commission_amount NUMERIC;
  v_escrow_id UUID;
  v_settings RECORD;
BEGIN
  -- Get commission settings
  SELECT * INTO v_settings FROM public.referral_commission_settings WHERE is_active = true LIMIT 1;
  
  -- Calculate commission amount
  IF p_commission_type = 'percentage' THEN
    -- Validate percentage range
    IF p_commission_value < COALESCE(v_settings.min_commission_percentage, 5.0) OR 
       p_commission_value > COALESCE(v_settings.max_commission_percentage, 20.0) THEN
      RAISE EXCEPTION 'Commission percentage must be between % and %', 
        COALESCE(v_settings.min_commission_percentage, 5.0), 
        COALESCE(v_settings.max_commission_percentage, 20.0);
    END IF;
    v_commission_amount := p_deal_amount * (p_commission_value / 100.0);
  ELSE
    v_commission_amount := p_commission_value;
  END IF;
  
  -- Create commission escrow record
  INSERT INTO public.referral_commission_escrow (
    lead_id, referrer_id, assignee_id, deal_amount,
    commission_type, commission_value, commission_amount,
    escrow_status
  ) VALUES (
    p_lead_id, p_referrer_id, p_assignee_id, p_deal_amount,
    p_commission_type, p_commission_value, v_commission_amount,
    'pending'
  ) RETURNING id INTO v_escrow_id;
  
  -- Update lead with commission info
  UPDATE public.leads 
  SET 
    has_referral_commission = true,
    commission_escrow_id = v_escrow_id,
    deal_amount = p_deal_amount,
    commission_status = 'pending',
    deal_closed_at = now()
  WHERE id = p_lead_id;
  
  -- Create notifications
  INSERT INTO public.referral_commission_notifications (commission_escrow_id, user_id, notification_type, title, message)
  VALUES 
    (v_escrow_id, p_referrer_id, 'commission_created', 'Commission Created', 'A referral commission has been created for your lead.'),
    (v_escrow_id, p_assignee_id, 'commission_created', 'Commission Created', 'A referral commission has been created for the lead you received.');
  
  RETURN v_escrow_id;
END;
$$;

-- Create function to confirm deal and move to escrow
CREATE OR REPLACE FUNCTION public.confirm_commission_deal(
  p_escrow_id UUID,
  p_confirming_user_id UUID
) RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_escrow RECORD;
  v_both_confirmed BOOLEAN := false;
BEGIN
  -- Get escrow record
  SELECT * INTO v_escrow FROM public.referral_commission_escrow WHERE id = p_escrow_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Commission escrow not found';
  END IF;
  
  -- Update confirmation status
  IF p_confirming_user_id = v_escrow.referrer_id THEN
    UPDATE public.referral_commission_escrow 
    SET deal_confirmed_by_referrer = true, updated_at = now()
    WHERE id = p_escrow_id;
  ELSIF p_confirming_user_id = v_escrow.assignee_id THEN
    UPDATE public.referral_commission_escrow 
    SET deal_confirmed_by_assignee = true, updated_at = now()
    WHERE id = p_escrow_id;
  ELSE
    RAISE EXCEPTION 'User not authorized to confirm this deal';
  END IF;
  
  -- Check if both parties confirmed
  SELECT 
    deal_confirmed_by_referrer AND deal_confirmed_by_assignee 
  INTO v_both_confirmed
  FROM public.referral_commission_escrow 
  WHERE id = p_escrow_id;
  
  -- If both confirmed, move to escrow
  IF v_both_confirmed THEN
    UPDATE public.referral_commission_escrow 
    SET escrow_status = 'held', updated_at = now()
    WHERE id = p_escrow_id;
    
    UPDATE public.leads 
    SET commission_status = 'in_escrow'
    WHERE commission_escrow_id = p_escrow_id;
    
    -- Create notifications
    INSERT INTO public.referral_commission_notifications (commission_escrow_id, user_id, notification_type, title, message)
    VALUES 
      (p_escrow_id, v_escrow.referrer_id, 'deal_confirmed', 'Deal Confirmed', 'Commission has been secured in escrow.'),
      (p_escrow_id, v_escrow.assignee_id, 'deal_confirmed', 'Deal Confirmed', 'Commission has been secured in escrow.');
  END IF;
  
  RETURN v_both_confirmed;
END;
$$;

-- Create function to release commission from escrow
CREATE OR REPLACE FUNCTION public.release_commission_escrow(
  p_escrow_id UUID,
  p_released_by UUID DEFAULT NULL
) RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_escrow RECORD;
  v_wallet_transaction_id UUID;
BEGIN
  -- Get escrow record
  SELECT * INTO v_escrow FROM public.referral_commission_escrow WHERE id = p_escrow_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Commission escrow not found';
  END IF;
  
  IF v_escrow.escrow_status != 'held' THEN
    RAISE EXCEPTION 'Commission is not in escrow status';
  END IF;
  
  -- Create wallet transaction for referrer
  INSERT INTO public.wallet_transactions (
    user_id, transaction_type, amount, currency, status, description, metadata
  ) VALUES (
    v_escrow.referrer_id, 'referral_commission', v_escrow.commission_amount, 'NGN', 'completed',
    'Referral commission payment',
    jsonb_build_object('escrow_id', p_escrow_id, 'lead_id', v_escrow.lead_id)
  ) RETURNING id INTO v_wallet_transaction_id;
  
  -- Update wallet balance using existing function
  PERFORM public.update_wallet_balance(v_escrow.referrer_id, v_escrow.commission_amount);
  
  -- Update escrow status
  UPDATE public.referral_commission_escrow 
  SET 
    escrow_status = 'released',
    wallet_transaction_id = v_wallet_transaction_id,
    release_date = now(),
    resolved_by = p_released_by,
    resolved_at = now(),
    updated_at = now()
  WHERE id = p_escrow_id;
  
  -- Update lead commission status
  UPDATE public.leads 
  SET commission_status = 'paid'
  WHERE commission_escrow_id = p_escrow_id;
  
  -- Create notifications
  INSERT INTO public.referral_commission_notifications (commission_escrow_id, user_id, notification_type, title, message)
  VALUES 
    (p_escrow_id, v_escrow.referrer_id, 'commission_released', 'Commission Released', 'Your referral commission has been paid to your wallet.'),
    (p_escrow_id, v_escrow.assignee_id, 'commission_released', 'Commission Released', 'Referral commission has been released to the referrer.');
  
  RETURN true;
END;
$$;

-- Create trigger to auto-release commission after hold period
CREATE OR REPLACE FUNCTION public.auto_release_commission_trigger()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_settings RECORD;
  v_release_date TIMESTAMP WITH TIME ZONE;
BEGIN
  -- Get settings
  SELECT * INTO v_settings FROM public.referral_commission_settings WHERE is_active = true LIMIT 1;
  
  -- Only process if status changed to 'held' and auto-release is enabled
  IF NEW.escrow_status = 'held' AND OLD.escrow_status != 'held' AND COALESCE(v_settings.auto_release_enabled, true) THEN
    v_release_date := NEW.updated_at + INTERVAL '1 day' * COALESCE(v_settings.escrow_hold_days, 7);
    
    -- Schedule auto-release (would typically use a job scheduler, for now just set a field)
    -- In a real implementation, you'd use pg_cron or similar
    UPDATE public.referral_commission_escrow 
    SET release_date = v_release_date
    WHERE id = NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create the trigger
DROP TRIGGER IF EXISTS auto_release_commission_trigger ON public.referral_commission_escrow;
CREATE TRIGGER auto_release_commission_trigger
  AFTER UPDATE ON public.referral_commission_escrow
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_release_commission_trigger();

-- Insert default commission settings
INSERT INTO public.referral_commission_settings (
  min_commission_percentage,
  max_commission_percentage,
  default_commission_percentage,
  escrow_hold_days,
  auto_release_enabled
) VALUES (5.0, 20.0, 10.0, 7, true)
ON CONFLICT DO NOTHING;