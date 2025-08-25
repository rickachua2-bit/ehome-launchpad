-- Create dispute management tables
CREATE TYPE public.dispute_status AS ENUM (
  'open',
  'under_review', 
  'resolved_buyer_favor',
  'resolved_vendor_favor',
  'escalated',
  'closed'
);

CREATE TYPE public.dispute_category AS ENUM (
  'product_quality',
  'delivery_issue',
  'wrong_item',
  'damaged_goods',
  'service_issue',
  'payment_issue',
  'other'
);

CREATE TYPE public.dispute_resolution_type AS ENUM (
  'full_refund',
  'partial_refund',
  'replacement',
  'store_credit',
  'no_action'
);

-- Main disputes table
CREATE TABLE public.dispute_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dispute_id TEXT UNIQUE NOT NULL DEFAULT 'DISP-' || UPPER(SUBSTRING(gen_random_uuid()::text FROM 1 FOR 8)),
  order_id UUID NOT NULL,
  buyer_id UUID NOT NULL,
  vendor_id UUID NOT NULL,
  category dispute_category NOT NULL,
  status dispute_status NOT NULL DEFAULT 'open',
  buyer_complaint TEXT NOT NULL,
  vendor_response TEXT,
  admin_notes TEXT,
  resolution_type dispute_resolution_type,
  refund_amount DECIMAL(10,2),
  escrow_released BOOLEAN DEFAULT FALSE,
  priority_level TEXT DEFAULT 'medium' CHECK (priority_level IN ('low', 'medium', 'high', 'urgent')),
  assigned_admin_id UUID,
  resolved_at TIMESTAMP WITH TIME ZONE,
  resolved_by_admin_id UUID,
  escalated_at TIMESTAMP WITH TIME ZONE,
  escalated_by_admin_id UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Dispute timeline for tracking all events
CREATE TABLE public.dispute_timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dispute_id UUID NOT NULL REFERENCES public.dispute_cases(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  event_description TEXT NOT NULL,
  created_by_type TEXT NOT NULL CHECK (created_by_type IN ('buyer', 'vendor', 'admin', 'system')),
  created_by_id UUID,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Dispute attachments for file uploads
CREATE TABLE public.dispute_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dispute_id UUID NOT NULL REFERENCES public.dispute_cases(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER,
  file_type TEXT,
  uploaded_by_type TEXT NOT NULL CHECK (uploaded_by_type IN ('buyer', 'vendor', 'admin')),
  uploaded_by_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Admin actions audit log
CREATE TABLE public.dispute_admin_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dispute_id UUID NOT NULL REFERENCES public.dispute_cases(id) ON DELETE CASCADE,
  admin_id UUID NOT NULL,
  action_type TEXT NOT NULL,
  action_description TEXT NOT NULL,
  previous_status dispute_status,
  new_status dispute_status,
  amount_involved DECIMAL(10,2),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Dispute analytics summary (for dashboard metrics)
CREATE TABLE public.dispute_analytics_summary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  total_disputes INTEGER DEFAULT 0,
  resolved_disputes INTEGER DEFAULT 0,
  escalated_disputes INTEGER DEFAULT 0,
  average_resolution_time_hours DECIMAL(8,2),
  buyer_favor_resolutions INTEGER DEFAULT 0,
  vendor_favor_resolutions INTEGER DEFAULT 0,
  total_refund_amount DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(period_start, period_end)
);

-- Add indexes for better performance
CREATE INDEX idx_dispute_cases_status ON public.dispute_cases(status);
CREATE INDEX idx_dispute_cases_buyer_id ON public.dispute_cases(buyer_id);
CREATE INDEX idx_dispute_cases_vendor_id ON public.dispute_cases(vendor_id);
CREATE INDEX idx_dispute_cases_order_id ON public.dispute_cases(order_id);
CREATE INDEX idx_dispute_cases_created_at ON public.dispute_cases(created_at);
CREATE INDEX idx_dispute_timeline_dispute_id ON public.dispute_timeline(dispute_id);
CREATE INDEX idx_dispute_admin_actions_dispute_id ON public.dispute_admin_actions(dispute_id);
CREATE INDEX idx_dispute_admin_actions_admin_id ON public.dispute_admin_actions(admin_id);

-- Enable RLS
ALTER TABLE public.dispute_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dispute_timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dispute_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dispute_admin_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dispute_analytics_summary ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Super Admins
CREATE POLICY "Super admins can manage all disputes" ON public.dispute_cases
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'super_admin' 
      AND ur.is_active = true
    )
  );

CREATE POLICY "Super admins can manage dispute timeline" ON public.dispute_timeline
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'super_admin' 
      AND ur.is_active = true
    )
  );

CREATE POLICY "Super admins can manage dispute attachments" ON public.dispute_attachments
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'super_admin' 
      AND ur.is_active = true
    )
  );

CREATE POLICY "Super admins can manage admin actions" ON public.dispute_admin_actions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'super_admin' 
      AND ur.is_active = true
    )
  );

CREATE POLICY "Super admins can view analytics" ON public.dispute_analytics_summary
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'super_admin' 
      AND ur.is_active = true
    )
  );

-- Buyers and vendors can view their own disputes
CREATE POLICY "Buyers can view their disputes" ON public.dispute_cases
  FOR SELECT USING (buyer_id = auth.uid());

CREATE POLICY "Vendors can view their disputes" ON public.dispute_cases
  FOR SELECT USING (vendor_id = auth.uid());

-- Function to log dispute events
CREATE OR REPLACE FUNCTION public.log_dispute_event(
  p_dispute_id UUID,
  p_event_type TEXT,
  p_event_description TEXT,
  p_created_by_type TEXT,
  p_created_by_id UUID DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'
)
RETURNS UUID AS $$
DECLARE
  event_id UUID;
BEGIN
  INSERT INTO public.dispute_timeline (
    dispute_id,
    event_type,
    event_description,
    created_by_type,
    created_by_id,
    metadata
  ) VALUES (
    p_dispute_id,
    p_event_type,
    p_event_description,
    p_created_by_type,
    p_created_by_id,
    p_metadata
  ) RETURNING id INTO event_id;
  
  RETURN event_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to update dispute status with logging
CREATE OR REPLACE FUNCTION public.update_dispute_status(
  p_dispute_id UUID,
  p_new_status dispute_status,
  p_admin_id UUID,
  p_admin_notes TEXT DEFAULT NULL,
  p_resolution_type dispute_resolution_type DEFAULT NULL,
  p_refund_amount DECIMAL DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
  old_status dispute_status;
  dispute_record RECORD;
BEGIN
  -- Get current status
  SELECT status INTO old_status 
  FROM public.dispute_cases 
  WHERE id = p_dispute_id;
  
  IF old_status IS NULL THEN
    RAISE EXCEPTION 'Dispute not found';
  END IF;
  
  -- Update dispute
  UPDATE public.dispute_cases 
  SET 
    status = p_new_status,
    admin_notes = COALESCE(p_admin_notes, admin_notes),
    resolution_type = COALESCE(p_resolution_type, resolution_type),
    refund_amount = COALESCE(p_refund_amount, refund_amount),
    resolved_at = CASE WHEN p_new_status IN ('resolved_buyer_favor', 'resolved_vendor_favor', 'closed') THEN now() ELSE resolved_at END,
    resolved_by_admin_id = CASE WHEN p_new_status IN ('resolved_buyer_favor', 'resolved_vendor_favor', 'closed') THEN p_admin_id ELSE resolved_by_admin_id END,
    escalated_at = CASE WHEN p_new_status = 'escalated' THEN now() ELSE escalated_at END,
    escalated_by_admin_id = CASE WHEN p_new_status = 'escalated' THEN p_admin_id ELSE escalated_by_admin_id END,
    updated_at = now()
  WHERE id = p_dispute_id;
  
  -- Log admin action
  INSERT INTO public.dispute_admin_actions (
    dispute_id,
    admin_id,
    action_type,
    action_description,
    previous_status,
    new_status,
    amount_involved
  ) VALUES (
    p_dispute_id,
    p_admin_id,
    'status_change',
    'Dispute status changed from ' || old_status || ' to ' || p_new_status,
    old_status,
    p_new_status,
    p_refund_amount
  );
  
  -- Log timeline event
  PERFORM public.log_dispute_event(
    p_dispute_id,
    'status_change',
    'Status changed to ' || p_new_status || 
    CASE WHEN p_admin_notes IS NOT NULL THEN '. Admin notes: ' || p_admin_notes ELSE '' END,
    'admin',
    p_admin_id,
    jsonb_build_object(
      'old_status', old_status,
      'new_status', p_new_status,
      'resolution_type', p_resolution_type,
      'refund_amount', p_refund_amount
    )
  );
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically update updated_at
CREATE OR REPLACE FUNCTION public.update_dispute_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_dispute_cases_updated_at
  BEFORE UPDATE ON public.dispute_cases
  FOR EACH ROW
  EXECUTE FUNCTION public.update_dispute_updated_at();