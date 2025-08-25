-- Co-Broking Deals Table
CREATE TABLE public.co_broking_deals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lead_id UUID REFERENCES public.leads(id) ON DELETE CASCADE,
  property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
  initiating_agent_id UUID NOT NULL,
  deal_title TEXT NOT NULL,
  deal_description TEXT,
  total_commission_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  deal_value NUMERIC(15,2),
  deal_status TEXT NOT NULL DEFAULT 'draft' CHECK (deal_status IN ('draft', 'active', 'pending_closure', 'partially_closed', 'closed', 'cancelled', 'disputed')),
  escrow_status TEXT NOT NULL DEFAULT 'pending' CHECK (escrow_status IN ('pending', 'funded', 'partially_released', 'fully_released', 'disputed', 'cancelled')),
  escrow_transaction_id UUID,
  deal_closed_at TIMESTAMP WITH TIME ZONE,
  commission_collected_at TIMESTAMP WITH TIME ZONE,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Co-Broking Participants Table
CREATE TABLE public.co_broking_participants (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  deal_id UUID NOT NULL REFERENCES public.co_broking_deals(id) ON DELETE CASCADE,
  agent_id UUID NOT NULL,
  agent_name TEXT NOT NULL,
  agent_email TEXT NOT NULL,
  commission_percentage NUMERIC(5,2) NOT NULL CHECK (commission_percentage > 0 AND commission_percentage <= 100),
  commission_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  role_type TEXT NOT NULL DEFAULT 'collaborator' CHECK (role_type IN ('initiator', 'collaborator', 'referrer')),
  participation_status TEXT NOT NULL DEFAULT 'invited' CHECK (participation_status IN ('invited', 'accepted', 'declined', 'active', 'completed')),
  invited_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  accepted_at TIMESTAMP WITH TIME ZONE,
  payout_status TEXT NOT NULL DEFAULT 'pending' CHECK (payout_status IN ('pending', 'paid', 'disputed')),
  payout_amount NUMERIC(12,2) DEFAULT 0,
  payout_date TIMESTAMP WITH TIME ZONE,
  wallet_transaction_id UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(deal_id, agent_id)
);

-- Co-Broking Escrow Transactions Table
CREATE TABLE public.co_broking_escrow_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  deal_id UUID NOT NULL REFERENCES public.co_broking_deals(id) ON DELETE CASCADE,
  escrow_type TEXT NOT NULL CHECK (escrow_type IN ('commission_collection', 'partial_payout', 'full_payout', 'dispute_hold', 'refund')),
  transaction_amount NUMERIC(12,2) NOT NULL,
  transaction_status TEXT NOT NULL DEFAULT 'pending' CHECK (transaction_status IN ('pending', 'completed', 'failed', 'cancelled')),
  payment_reference TEXT,
  payment_provider TEXT DEFAULT 'paystack',
  processed_by_user_id UUID,
  processing_fee NUMERIC(12,2) DEFAULT 0,
  metadata JSONB DEFAULT '{}',
  scheduled_release_date TIMESTAMP WITH TIME ZONE,
  actual_release_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Co-Broking Disputes Table
CREATE TABLE public.co_broking_disputes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  deal_id UUID NOT NULL REFERENCES public.co_broking_deals(id) ON DELETE CASCADE,
  initiated_by_agent_id UUID NOT NULL,
  dispute_type TEXT NOT NULL CHECK (dispute_type IN ('commission_split', 'contribution_level', 'deal_ownership', 'payout_timing', 'other')),
  dispute_title TEXT NOT NULL,
  dispute_description TEXT NOT NULL,
  disputed_commission_amount NUMERIC(12,2),
  proposed_resolution TEXT,
  current_status TEXT NOT NULL DEFAULT 'open' CHECK (current_status IN ('open', 'under_review', 'resolved', 'escalated', 'closed')),
  priority_level TEXT NOT NULL DEFAULT 'medium' CHECK (priority_level IN ('low', 'medium', 'high', 'urgent')),
  assigned_admin_id UUID,
  admin_notes TEXT,
  resolution_details TEXT,
  resolution_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Co-Broking Activity Log Table
CREATE TABLE public.co_broking_activity_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  deal_id UUID NOT NULL REFERENCES public.co_broking_deals(id) ON DELETE CASCADE,
  agent_id UUID NOT NULL,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('deal_created', 'participant_added', 'participant_accepted', 'participant_declined', 'commission_updated', 'deal_activated', 'escrow_funded', 'deal_closed', 'payout_released', 'dispute_raised', 'dispute_resolved', 'deal_cancelled')),
  activity_title TEXT NOT NULL,
  activity_description TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Co-Broking Settings Table
CREATE TABLE public.co_broking_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  min_commission_percentage NUMERIC(5,2) NOT NULL DEFAULT 5.00,
  max_participants_per_deal INTEGER NOT NULL DEFAULT 5,
  escrow_hold_days INTEGER NOT NULL DEFAULT 7,
  auto_payout_enabled BOOLEAN NOT NULL DEFAULT true,
  dispute_resolution_sla_hours INTEGER NOT NULL DEFAULT 72,
  platform_fee_percentage NUMERIC(5,2) NOT NULL DEFAULT 2.5,
  minimum_deal_value NUMERIC(12,2) NOT NULL DEFAULT 100000,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Insert default co-broking settings
INSERT INTO public.co_broking_settings (id) VALUES (gen_random_uuid());

-- Enable RLS on all co-broking tables
ALTER TABLE public.co_broking_deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.co_broking_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.co_broking_escrow_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.co_broking_disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.co_broking_activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.co_broking_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for co_broking_deals
CREATE POLICY "Agents can view deals they're part of" ON public.co_broking_deals
FOR SELECT USING (
  auth.uid() = initiating_agent_id OR
  EXISTS (
    SELECT 1 FROM public.co_broking_participants p 
    WHERE p.deal_id = co_broking_deals.id AND p.agent_id = auth.uid()
  )
);

CREATE POLICY "Agents can create deals" ON public.co_broking_deals
FOR INSERT WITH CHECK (auth.uid() = initiating_agent_id);

CREATE POLICY "Initiating agents can update their deals" ON public.co_broking_deals
FOR UPDATE USING (auth.uid() = initiating_agent_id);

CREATE POLICY "Super admins can manage all deals" ON public.co_broking_deals
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.role = 'super_admin' AND ur.is_active = true
  )
);

-- RLS Policies for co_broking_participants
CREATE POLICY "Participants can view their own participation" ON public.co_broking_participants
FOR SELECT USING (
  agent_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM public.co_broking_deals d 
    WHERE d.id = co_broking_participants.deal_id AND d.initiating_agent_id = auth.uid()
  )
);

CREATE POLICY "Deal initiators can manage participants" ON public.co_broking_participants
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.co_broking_deals d 
    WHERE d.id = co_broking_participants.deal_id AND d.initiating_agent_id = auth.uid()
  )
);

CREATE POLICY "Agents can update their own participation status" ON public.co_broking_participants
FOR UPDATE USING (agent_id = auth.uid());

-- RLS Policies for co_broking_escrow_transactions
CREATE POLICY "Deal participants can view escrow transactions" ON public.co_broking_escrow_transactions
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.co_broking_deals d 
    WHERE d.id = co_broking_escrow_transactions.deal_id AND (
      d.initiating_agent_id = auth.uid() OR
      EXISTS (
        SELECT 1 FROM public.co_broking_participants p 
        WHERE p.deal_id = d.id AND p.agent_id = auth.uid()
      )
    )
  )
);

CREATE POLICY "System can manage escrow transactions" ON public.co_broking_escrow_transactions
FOR ALL USING (true) WITH CHECK (true);

-- RLS Policies for co_broking_disputes
CREATE POLICY "Deal participants can view disputes" ON public.co_broking_disputes
FOR SELECT USING (
  initiated_by_agent_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM public.co_broking_deals d 
    WHERE d.id = co_broking_disputes.deal_id AND (
      d.initiating_agent_id = auth.uid() OR
      EXISTS (
        SELECT 1 FROM public.co_broking_participants p 
        WHERE p.deal_id = d.id AND p.agent_id = auth.uid()
      )
    )
  )
);

CREATE POLICY "Deal participants can create disputes" ON public.co_broking_disputes
FOR INSERT WITH CHECK (
  initiated_by_agent_id = auth.uid() AND
  EXISTS (
    SELECT 1 FROM public.co_broking_deals d 
    WHERE d.id = co_broking_disputes.deal_id AND (
      d.initiating_agent_id = auth.uid() OR
      EXISTS (
        SELECT 1 FROM public.co_broking_participants p 
        WHERE p.deal_id = d.id AND p.agent_id = auth.uid()
      )
    )
  )
);

-- RLS Policies for co_broking_activity_log  
CREATE POLICY "Deal participants can view activity logs" ON public.co_broking_activity_log
FOR SELECT USING (
  agent_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM public.co_broking_deals d 
    WHERE d.id = co_broking_activity_log.deal_id AND (
      d.initiating_agent_id = auth.uid() OR
      EXISTS (
        SELECT 1 FROM public.co_broking_participants p 
        WHERE p.deal_id = d.id AND p.agent_id = auth.uid()
      )
    )
  )
);

CREATE POLICY "System can create activity logs" ON public.co_broking_activity_log
FOR INSERT WITH CHECK (true);

-- RLS Policies for co_broking_settings
CREATE POLICY "Everyone can view co-broking settings" ON public.co_broking_settings
FOR SELECT USING (true);

CREATE POLICY "Super admins can manage co-broking settings" ON public.co_broking_settings
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.role = 'super_admin' AND ur.is_active = true
  )
);

-- Functions for co-broking management
CREATE OR REPLACE FUNCTION public.validate_commission_percentages()
RETURNS TRIGGER AS $$
DECLARE
  total_percentage NUMERIC;
BEGIN
  -- Calculate total commission percentage for the deal
  SELECT COALESCE(SUM(commission_percentage), 0) INTO total_percentage
  FROM public.co_broking_participants
  WHERE deal_id = NEW.deal_id;
  
  -- Allow up to 100.01% to account for rounding
  IF total_percentage > 100.01 THEN
    RAISE EXCEPTION 'Total commission percentage cannot exceed 100 percent. Current total: %', total_percentage;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to validate commission percentages
CREATE TRIGGER validate_commission_percentages_trigger
BEFORE INSERT OR UPDATE ON public.co_broking_participants
FOR EACH ROW EXECUTE FUNCTION public.validate_commission_percentages();

-- Function to calculate commission amounts
CREATE OR REPLACE FUNCTION public.calculate_commission_amounts()
RETURNS TRIGGER AS $$
BEGIN
  -- Update commission amount based on percentage and total deal commission
  UPDATE public.co_broking_participants
  SET commission_amount = (NEW.total_commission_amount * commission_percentage / 100)
  WHERE deal_id = NEW.id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to calculate commission amounts when deal is updated
CREATE TRIGGER calculate_commission_amounts_trigger
AFTER UPDATE OF total_commission_amount ON public.co_broking_deals
FOR EACH ROW EXECUTE FUNCTION public.calculate_commission_amounts();

-- Function to create activity log entries
CREATE OR REPLACE FUNCTION public.create_co_broking_activity(
  p_deal_id UUID,
  p_agent_id UUID,
  p_activity_type TEXT,
  p_title TEXT,
  p_description TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'
)
RETURNS UUID AS $$
DECLARE
  activity_id UUID;
BEGIN
  INSERT INTO public.co_broking_activity_log (
    deal_id, agent_id, activity_type, activity_title, activity_description, metadata
  ) VALUES (
    p_deal_id, p_agent_id, p_activity_type, p_title, p_description, p_metadata
  ) RETURNING id INTO activity_id;
  
  RETURN activity_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to automatically release escrow funds
CREATE OR REPLACE FUNCTION public.auto_release_co_broking_escrow()
RETURNS TRIGGER AS $$
DECLARE
  settings_record RECORD;
  release_date TIMESTAMP WITH TIME ZONE;
BEGIN
  -- Get co-broking settings
  SELECT * INTO settings_record FROM public.co_broking_settings LIMIT 1;
  
  IF NEW.deal_status = 'closed' AND OLD.deal_status != 'closed' THEN
    -- Calculate release date
    release_date := now() + (settings_record.escrow_hold_days || ' days')::INTERVAL;
    
    -- Update escrow transaction with scheduled release date
    UPDATE public.co_broking_escrow_transactions
    SET scheduled_release_date = release_date,
        updated_at = now()
    WHERE deal_id = NEW.id AND escrow_type = 'commission_collection' AND transaction_status = 'completed';
    
    -- Create activity log
    PERFORM public.create_co_broking_activity(
      NEW.id,
      NEW.initiating_agent_id,
      'deal_closed',
      'Deal Closed - Escrow Release Scheduled',
      'Deal has been marked as closed. Escrow funds will be automatically released on ' || release_date::TEXT,
      jsonb_build_object('scheduled_release_date', release_date)
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for automatic escrow release
CREATE TRIGGER auto_release_co_broking_escrow_trigger
AFTER UPDATE OF deal_status ON public.co_broking_deals
FOR EACH ROW EXECUTE FUNCTION public.auto_release_co_broking_escrow();