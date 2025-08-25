-- Co-Broking Marketplace Requests Table
CREATE TABLE public.co_broking_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  posting_agent_id UUID NOT NULL,
  property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  property_details JSONB DEFAULT '{}',
  location TEXT NOT NULL,
  property_type TEXT NOT NULL CHECK (property_type IN ('apartment', 'house', 'commercial', 'land', 'duplex', 'penthouse', 'studio')),
  listing_type TEXT NOT NULL CHECK (listing_type IN ('sale', 'rent', 'lease')),
  budget_min NUMERIC(15,2),
  budget_max NUMERIC(15,2),
  total_commission_amount NUMERIC(12,2) NOT NULL,
  posting_agent_commission_percentage NUMERIC(5,2) NOT NULL CHECK (posting_agent_commission_percentage > 0 AND posting_agent_commission_percentage <= 95),
  available_commission_percentage NUMERIC(5,2) NOT NULL CHECK (available_commission_percentage > 0 AND available_commission_percentage <= 95),
  max_participants INTEGER NOT NULL DEFAULT 3 CHECK (max_participants >= 1 AND max_participants <= 10),
  current_participants_count INTEGER NOT NULL DEFAULT 0,
  request_status TEXT NOT NULL DEFAULT 'open' CHECK (request_status IN ('open', 'in_progress', 'full', 'closed', 'cancelled', 'disputed')),
  priority_level TEXT NOT NULL DEFAULT 'medium' CHECK (priority_level IN ('low', 'medium', 'high', 'urgent')),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + INTERVAL '30 days'),
  auto_approval_enabled BOOLEAN NOT NULL DEFAULT false,
  requirements_description TEXT,
  preferred_agent_criteria TEXT,
  tags TEXT[] DEFAULT '{}',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT valid_commission_split CHECK (posting_agent_commission_percentage + available_commission_percentage <= 100)
);

-- Co-Broking Request Applications Table
CREATE TABLE public.co_broking_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  request_id UUID NOT NULL REFERENCES public.co_broking_requests(id) ON DELETE CASCADE,
  applicant_agent_id UUID NOT NULL,
  applicant_name TEXT NOT NULL,
  applicant_email TEXT NOT NULL,
  requested_commission_percentage NUMERIC(5,2) NOT NULL CHECK (requested_commission_percentage > 0 AND requested_commission_percentage <= 100),
  proposed_contribution TEXT NOT NULL,
  experience_description TEXT,
  application_status TEXT NOT NULL DEFAULT 'pending' CHECK (application_status IN ('pending', 'approved', 'rejected', 'withdrawn')),
  applied_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by_agent_id UUID,
  rejection_reason TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(request_id, applicant_agent_id)
);

-- Co-Broking Marketplace Analytics Table
CREATE TABLE public.co_broking_marketplace_analytics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_id UUID NOT NULL,
  total_requests_posted INTEGER NOT NULL DEFAULT 0,
  total_applications_sent INTEGER NOT NULL DEFAULT 0,
  total_deals_joined INTEGER NOT NULL DEFAULT 0,
  total_marketplace_earnings NUMERIC(15,2) NOT NULL DEFAULT 0,
  success_rate NUMERIC(5,2) NOT NULL DEFAULT 0,
  avg_commission_earned NUMERIC(12,2) NOT NULL DEFAULT 0,
  preferred_property_types TEXT[] DEFAULT '{}',
  active_regions TEXT[] DEFAULT '{}',
  last_activity_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(agent_id)
);

-- Co-Broking Request Views Table (for tracking)
CREATE TABLE public.co_broking_request_views (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  request_id UUID NOT NULL REFERENCES public.co_broking_requests(id) ON DELETE CASCADE,
  viewer_agent_id UUID NOT NULL,
  viewed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  view_duration_seconds INTEGER DEFAULT 0,
  clicked_apply BOOLEAN DEFAULT false,
  UNIQUE(request_id, viewer_agent_id, DATE(viewed_at))
);

-- Admin Review Queue Table
CREATE TABLE public.co_broking_admin_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  request_id UUID REFERENCES public.co_broking_requests(id) ON DELETE CASCADE,
  application_id UUID REFERENCES public.co_broking_applications(id) ON DELETE CASCADE,
  review_type TEXT NOT NULL CHECK (review_type IN ('request_approval', 'application_review', 'dispute_resolution', 'commission_override')),
  review_status TEXT NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending', 'approved', 'rejected', 'escalated')),
  admin_id UUID,
  priority_level TEXT NOT NULL DEFAULT 'medium' CHECK (priority_level IN ('low', 'medium', 'high', 'urgent')),
  review_notes TEXT,
  automated_flags JSONB DEFAULT '{}',
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT valid_review_target CHECK (
    (request_id IS NOT NULL AND application_id IS NULL) OR 
    (request_id IS NULL AND application_id IS NOT NULL)
  )
);

-- Enable RLS on all new tables
ALTER TABLE public.co_broking_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.co_broking_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.co_broking_marketplace_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.co_broking_request_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.co_broking_admin_reviews ENABLE ROW LEVEL SECURITY;

-- RLS Policies for co_broking_requests
CREATE POLICY "Agents can view all open requests" ON public.co_broking_requests
FOR SELECT USING (
  request_status IN ('open', 'in_progress') OR 
  posting_agent_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM public.co_broking_applications a 
    WHERE a.request_id = co_broking_requests.id AND a.applicant_agent_id = auth.uid()
  )
);

CREATE POLICY "Agents can create requests" ON public.co_broking_requests
FOR INSERT WITH CHECK (auth.uid() = posting_agent_id);

CREATE POLICY "Posting agents can update their requests" ON public.co_broking_requests
FOR UPDATE USING (auth.uid() = posting_agent_id);

CREATE POLICY "Super admins can manage all requests" ON public.co_broking_requests
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.role = 'super_admin' AND ur.is_active = true
  )
);

-- RLS Policies for co_broking_applications
CREATE POLICY "Agents can view applications for their requests" ON public.co_broking_applications
FOR SELECT USING (
  applicant_agent_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM public.co_broking_requests r 
    WHERE r.id = co_broking_applications.request_id AND r.posting_agent_id = auth.uid()
  )
);

CREATE POLICY "Agents can create applications" ON public.co_broking_applications
FOR INSERT WITH CHECK (auth.uid() = applicant_agent_id);

CREATE POLICY "Applicants can update their own applications" ON public.co_broking_applications
FOR UPDATE USING (auth.uid() = applicant_agent_id);

CREATE POLICY "Request owners can update applications" ON public.co_broking_applications
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM public.co_broking_requests r 
    WHERE r.id = co_broking_applications.request_id AND r.posting_agent_id = auth.uid()
  )
);

-- RLS Policies for co_broking_marketplace_analytics
CREATE POLICY "Agents can view their own analytics" ON public.co_broking_marketplace_analytics
FOR SELECT USING (agent_id = auth.uid());

CREATE POLICY "System can manage analytics" ON public.co_broking_marketplace_analytics
FOR ALL USING (true) WITH CHECK (true);

-- RLS Policies for co_broking_request_views
CREATE POLICY "Agents can view their own view history" ON public.co_broking_request_views
FOR SELECT USING (viewer_agent_id = auth.uid());

CREATE POLICY "System can track views" ON public.co_broking_request_views
FOR INSERT WITH CHECK (true);

-- RLS Policies for co_broking_admin_reviews
CREATE POLICY "Super admins can manage reviews" ON public.co_broking_admin_reviews
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.role = 'super_admin' AND ur.is_active = true
  )
);

-- Functions for marketplace management
CREATE OR REPLACE FUNCTION public.suggest_commission_split(
  p_request_id UUID,
  p_total_participants INTEGER
)
RETURNS JSONB AS $$
DECLARE
  request_record RECORD;
  available_percentage NUMERIC;
  suggested_split NUMERIC;
  result JSONB;
BEGIN
  -- Get request details
  SELECT * INTO request_record 
  FROM public.co_broking_requests 
  WHERE id = p_request_id;
  
  IF request_record IS NULL THEN
    RETURN jsonb_build_object('error', 'Request not found');
  END IF;
  
  available_percentage := request_record.available_commission_percentage;
  
  -- Suggest equal split among participants
  IF p_total_participants > 0 THEN
    suggested_split := available_percentage / p_total_participants;
  ELSE
    suggested_split := available_percentage;
  END IF;
  
  result := jsonb_build_object(
    'posting_agent_percentage', request_record.posting_agent_commission_percentage,
    'available_percentage', available_percentage,
    'suggested_split_per_participant', ROUND(suggested_split, 2),
    'total_participants', p_total_participants,
    'remaining_percentage', ROUND(available_percentage - (suggested_split * p_total_participants), 2)
  );
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to automatically approve applications if enabled
CREATE OR REPLACE FUNCTION public.auto_approve_application()
RETURNS TRIGGER AS $$
DECLARE
  request_record RECORD;
  commission_suggestion JSONB;
BEGIN
  -- Get request details
  SELECT * INTO request_record 
  FROM public.co_broking_requests 
  WHERE id = NEW.request_id;
  
  -- Check if auto-approval is enabled and there's available space
  IF request_record.auto_approval_enabled = true AND 
     request_record.current_participants_count < request_record.max_participants THEN
    
    -- Get commission suggestion
    commission_suggestion := public.suggest_commission_split(
      NEW.request_id, 
      request_record.current_participants_count + 1
    );
    
    -- Auto-approve if the requested percentage is reasonable
    IF NEW.requested_commission_percentage <= (commission_suggestion->>'suggested_split_per_participant')::NUMERIC + 5 THEN
      NEW.application_status := 'approved';
      NEW.reviewed_at := now();
      
      -- Update participant count
      UPDATE public.co_broking_requests 
      SET current_participants_count = current_participants_count + 1,
          updated_at = now()
      WHERE id = NEW.request_id;
      
      -- Check if request is now full
      IF request_record.current_participants_count + 1 >= request_record.max_participants THEN
        UPDATE public.co_broking_requests 
        SET request_status = 'full'
        WHERE id = NEW.request_id;
      END IF;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for auto-approval
CREATE TRIGGER auto_approve_application_trigger
BEFORE INSERT ON public.co_broking_applications
FOR EACH ROW EXECUTE FUNCTION public.auto_approve_application();

-- Function to update marketplace analytics
CREATE OR REPLACE FUNCTION public.update_marketplace_analytics()
RETURNS TRIGGER AS $$
BEGIN
  -- Update analytics for posting agent
  IF TG_TABLE_NAME = 'co_broking_requests' THEN
    INSERT INTO public.co_broking_marketplace_analytics (agent_id, total_requests_posted, last_activity_at)
    VALUES (NEW.posting_agent_id, 1, now())
    ON CONFLICT (agent_id) DO UPDATE SET
      total_requests_posted = co_broking_marketplace_analytics.total_requests_posted + 1,
      last_activity_at = now(),
      updated_at = now();
  END IF;
  
  -- Update analytics for applicant agent
  IF TG_TABLE_NAME = 'co_broking_applications' THEN
    INSERT INTO public.co_broking_marketplace_analytics (agent_id, total_applications_sent, last_activity_at)
    VALUES (NEW.applicant_agent_id, 1, now())
    ON CONFLICT (agent_id) DO UPDATE SET
      total_applications_sent = co_broking_marketplace_analytics.total_applications_sent + 1,
      last_activity_at = now(),
      updated_at = now();
      
    -- If approved, increment deals joined
    IF NEW.application_status = 'approved' THEN
      UPDATE public.co_broking_marketplace_analytics 
      SET total_deals_joined = total_deals_joined + 1,
          updated_at = now()
      WHERE agent_id = NEW.applicant_agent_id;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for analytics updates
CREATE TRIGGER update_marketplace_analytics_requests_trigger
AFTER INSERT ON public.co_broking_requests
FOR EACH ROW EXECUTE FUNCTION public.update_marketplace_analytics();

CREATE TRIGGER update_marketplace_analytics_applications_trigger
AFTER INSERT OR UPDATE ON public.co_broking_applications
FOR EACH ROW EXECUTE FUNCTION public.update_marketplace_analytics();

-- Function to expire old requests
CREATE OR REPLACE FUNCTION public.expire_old_requests()
RETURNS void AS $$
BEGIN
  UPDATE public.co_broking_requests 
  SET request_status = 'cancelled',
      updated_at = now()
  WHERE expires_at < now() 
    AND request_status IN ('open', 'in_progress');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create indexes for better performance
CREATE INDEX idx_co_broking_requests_status ON public.co_broking_requests(request_status);
CREATE INDEX idx_co_broking_requests_location ON public.co_broking_requests(location);
CREATE INDEX idx_co_broking_requests_property_type ON public.co_broking_requests(property_type);
CREATE INDEX idx_co_broking_requests_expires_at ON public.co_broking_requests(expires_at);
CREATE INDEX idx_co_broking_applications_status ON public.co_broking_applications(application_status);
CREATE INDEX idx_co_broking_request_views_agent ON public.co_broking_request_views(viewer_agent_id);