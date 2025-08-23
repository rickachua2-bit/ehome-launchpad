-- Hybrid Auto-Status System for Property Management

-- 1. Add enhanced status tracking to properties
ALTER TABLE public.properties 
ADD COLUMN property_status TEXT NOT NULL DEFAULT 'available'
  CHECK (property_status IN ('available', 'rented', 'sold', 'pending_verification', 'flagged'));

-- Add status update tracking
ALTER TABLE public.properties 
ADD COLUMN status_updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
ADD COLUMN status_updated_by UUID,
ADD COLUMN last_inspection_date DATE,
ADD COLUMN needs_status_update BOOLEAN DEFAULT false;

-- 2. Create property status reports table for user reporting
CREATE TABLE public.property_status_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL,
  reported_by UUID NOT NULL,
  report_type TEXT NOT NULL CHECK (report_type IN ('unavailable', 'wrong_price', 'wrong_details', 'rented', 'sold')),
  report_reason TEXT,
  evidence_urls TEXT[],
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved', 'dismissed')),
  reviewed_by UUID,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 3. Create agent trust ratings table
CREATE TABLE public.agent_trust_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL UNIQUE,
  trust_score NUMERIC DEFAULT 100.0 CHECK (trust_score >= 0 AND trust_score <= 100),
  total_properties INTEGER DEFAULT 0,
  timely_updates INTEGER DEFAULT 0,
  late_updates INTEGER DEFAULT 0,
  missed_updates INTEGER DEFAULT 0,
  user_reports_resolved INTEGER DEFAULT 0,
  user_reports_valid INTEGER DEFAULT 0,
  badge_level TEXT DEFAULT 'new' CHECK (badge_level IN ('new', 'bronze', 'silver', 'gold', 'platinum', 'trusted')),
  badge_earned_at TIMESTAMP WITH TIME ZONE,
  last_calculated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 4. Create property status update logs
CREATE TABLE public.property_status_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL,
  previous_status TEXT NOT NULL,
  new_status TEXT NOT NULL,
  updated_by UUID,
  update_source TEXT NOT NULL CHECK (update_source IN ('agent_manual', 'escrow_auto', 'admin_override', 'system_auto', 'user_report')),
  reason TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 5. Create agent status update reminders
CREATE TABLE public.agent_status_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL,
  property_id UUID NOT NULL,
  inspection_booking_id UUID,
  reminder_type TEXT NOT NULL CHECK (reminder_type IN ('post_inspection', 'weekly_check', 'flagged_property')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'dismissed', 'escalated')),
  due_date TIMESTAMP WITH TIME ZONE NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE,
  escalation_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add RLS policies for property_status_reports
ALTER TABLE public.property_status_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can create property reports" 
ON public.property_status_reports 
FOR INSERT 
WITH CHECK (auth.uid() = reported_by);

CREATE POLICY "Users can view reports they created" 
ON public.property_status_reports 
FOR SELECT 
USING (auth.uid() = reported_by);

CREATE POLICY "Admins can view all reports" 
ON public.property_status_reports 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() 
    AND role IN ('admin', 'super_admin')
  )
);

CREATE POLICY "Admins can update reports" 
ON public.property_status_reports 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() 
    AND role IN ('admin', 'super_admin')
  )
);

-- Add RLS policies for agent_trust_ratings  
ALTER TABLE public.agent_trust_ratings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Everyone can view agent trust ratings" 
ON public.agent_trust_ratings 
FOR SELECT 
USING (true);

CREATE POLICY "System can manage trust ratings" 
ON public.agent_trust_ratings 
FOR ALL 
USING (true)
WITH CHECK (true);

-- Add RLS policies for property_status_logs
ALTER TABLE public.property_status_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Property owners can view their property logs" 
ON public.property_status_logs 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.properties p 
    WHERE p.id = property_status_logs.property_id 
    AND p.agent_id = auth.uid()
  )
);

CREATE POLICY "Admins can view all property logs" 
ON public.property_status_logs 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() 
    AND role IN ('admin', 'super_admin')
  )
);

CREATE POLICY "System can create property logs" 
ON public.property_status_logs 
FOR INSERT 
WITH CHECK (true);

-- Add RLS policies for agent_status_reminders
ALTER TABLE public.agent_status_reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Agents can view their own reminders" 
ON public.agent_status_reminders 
FOR SELECT 
USING (auth.uid() = agent_id);

CREATE POLICY "Agents can update their own reminders" 
ON public.agent_status_reminders 
FOR UPDATE 
USING (auth.uid() = agent_id);

CREATE POLICY "System can manage reminders" 
ON public.agent_status_reminders 
FOR ALL 
USING (true)
WITH CHECK (true);

-- 6. Create functions for trust score calculation
CREATE OR REPLACE FUNCTION public.calculate_agent_trust_score(target_agent_id UUID)
RETURNS NUMERIC AS $$
DECLARE
  base_score NUMERIC := 100.0;
  penalty_score NUMERIC := 0.0;
  bonus_score NUMERIC := 0.0;
  trust_data RECORD;
BEGIN
  -- Get current trust data
  SELECT * INTO trust_data 
  FROM public.agent_trust_ratings 
  WHERE agent_id = target_agent_id;
  
  IF trust_data IS NULL THEN
    -- Create initial trust rating
    INSERT INTO public.agent_trust_ratings (agent_id) 
    VALUES (target_agent_id);
    RETURN base_score;
  END IF;
  
  -- Calculate penalties (max 50 points deduction)
  IF trust_data.total_properties > 0 THEN
    penalty_score := LEAST(50.0, 
      (trust_data.missed_updates * 10.0) +
      (trust_data.late_updates * 2.0) +
      (trust_data.user_reports_valid * 5.0)
    );
  END IF;
  
  -- Calculate bonuses (max 20 points addition)
  IF trust_data.total_properties >= 10 THEN
    bonus_score := LEAST(20.0,
      (trust_data.timely_updates * 0.5) +
      (trust_data.user_reports_resolved * 2.0)
    );
  END IF;
  
  RETURN GREATEST(0.0, LEAST(100.0, base_score - penalty_score + bonus_score));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. Create function to update property status with logging
CREATE OR REPLACE FUNCTION public.update_property_status_with_log(
  target_property_id UUID,
  new_status TEXT,
  updated_by_user UUID DEFAULT NULL,
  update_source TEXT DEFAULT 'agent_manual',
  reason TEXT DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
  current_status TEXT;
  update_count INTEGER;
BEGIN
  -- Get current status
  SELECT property_status INTO current_status
  FROM public.properties 
  WHERE id = target_property_id;
  
  IF current_status IS NULL THEN
    RETURN false;
  END IF;
  
  -- Don't update if status is the same
  IF current_status = new_status THEN
    RETURN true;
  END IF;
  
  -- Update property status
  UPDATE public.properties 
  SET 
    property_status = new_status,
    status_updated_at = now(),
    status_updated_by = updated_by_user,
    needs_status_update = false,
    updated_at = now()
  WHERE id = target_property_id;
  
  GET DIAGNOSTICS update_count = ROW_COUNT;
  
  IF update_count > 0 THEN
    -- Log the status change
    INSERT INTO public.property_status_logs (
      property_id,
      previous_status,
      new_status,
      updated_by,
      update_source,
      reason
    ) VALUES (
      target_property_id,
      current_status,
      new_status,
      updated_by_user,
      update_source,
      reason
    );
    
    RETURN true;
  END IF;
  
  RETURN false;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 8. Create function to auto-assign trust badges
CREATE OR REPLACE FUNCTION public.update_agent_trust_badge(target_agent_id UUID)
RETURNS TEXT AS $$
DECLARE
  current_score NUMERIC;
  new_badge TEXT;
  trust_data RECORD;
BEGIN
  -- Get trust data
  SELECT * INTO trust_data 
  FROM public.agent_trust_ratings 
  WHERE agent_id = target_agent_id;
  
  IF trust_data IS NULL THEN
    RETURN 'new';
  END IF;
  
  current_score := trust_data.trust_score;
  
  -- Determine badge based on score and activity
  IF current_score >= 95.0 AND trust_data.total_properties >= 50 AND trust_data.user_reports_resolved >= 10 THEN
    new_badge := 'trusted';
  ELSIF current_score >= 90.0 AND trust_data.total_properties >= 30 THEN
    new_badge := 'platinum';
  ELSIF current_score >= 85.0 AND trust_data.total_properties >= 20 THEN
    new_badge := 'gold';
  ELSIF current_score >= 80.0 AND trust_data.total_properties >= 10 THEN
    new_badge := 'silver';
  ELSIF current_score >= 70.0 AND trust_data.total_properties >= 5 THEN
    new_badge := 'bronze';
  ELSE
    new_badge := 'new';
  END IF;
  
  -- Update badge if changed
  IF trust_data.badge_level != new_badge THEN
    UPDATE public.agent_trust_ratings 
    SET 
      badge_level = new_badge,
      badge_earned_at = CASE WHEN new_badge != 'new' THEN now() ELSE NULL END,
      updated_at = now()
    WHERE agent_id = target_agent_id;
  END IF;
  
  RETURN new_badge;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 9. Create triggers for automatic updates
CREATE OR REPLACE FUNCTION public.create_status_reminder_after_inspection()
RETURNS TRIGGER AS $$
BEGIN
  -- When inspection is completed, create reminder for agent to update status
  IF NEW.booking_status = 'completed' AND OLD.booking_status != 'completed' THEN
    -- Mark property as needing status update
    UPDATE public.properties 
    SET 
      needs_status_update = true,
      last_inspection_date = NEW.scheduled_date
    WHERE id = NEW.property_id;
    
    -- Create reminder for agent
    INSERT INTO public.agent_status_reminders (
      agent_id,
      property_id,
      inspection_booking_id,
      reminder_type,
      due_date
    ) VALUES (
      NEW.agent_id,
      NEW.property_id,
      NEW.id,
      'post_inspection',
      now() + INTERVAL '24 hours'
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_create_status_reminder_after_inspection
  AFTER UPDATE ON public.inspection_bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.create_status_reminder_after_inspection();

-- 10. Add indexes for performance
CREATE INDEX idx_properties_property_status ON public.properties(property_status);
CREATE INDEX idx_properties_needs_update ON public.properties(needs_status_update) WHERE needs_status_update = true;
CREATE INDEX idx_properties_agent_status ON public.properties(agent_id, property_status);
CREATE INDEX idx_property_reports_property_status ON public.property_status_reports(property_id, status);
CREATE INDEX idx_property_reports_reported_by ON public.property_status_reports(reported_by);
CREATE INDEX idx_agent_trust_badge ON public.agent_trust_ratings(badge_level);
CREATE INDEX idx_agent_reminders_agent_status ON public.agent_status_reminders(agent_id, status);
CREATE INDEX idx_agent_reminders_due_date ON public.agent_status_reminders(due_date) WHERE status = 'pending';