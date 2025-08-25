-- Create CRM tables for agent lead management

-- Lead stages enum
CREATE TYPE lead_stage AS ENUM ('new', 'contacted', 'inspection_scheduled', 'negotiation', 'closed', 'lost');

-- Lead priority enum  
CREATE TYPE lead_priority AS ENUM ('low', 'medium', 'high', 'urgent');

-- CRM Leads table
CREATE TABLE public.crm_leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_id UUID NOT NULL,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  budget_min NUMERIC,
  budget_max NUMERIC,
  location_preference TEXT,
  property_type TEXT,
  stage lead_stage NOT NULL DEFAULT 'new',
  priority lead_priority NOT NULL DEFAULT 'medium',
  source TEXT, -- referral, website, cold_call, etc
  notes TEXT,
  tags TEXT[] DEFAULT '{}',
  assigned_to UUID, -- for team leads
  stage_changed_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  next_followup_date DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- CRM Tasks/Reminders table
CREATE TABLE public.crm_tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lead_id UUID NOT NULL REFERENCES public.crm_leads(id) ON DELETE CASCADE,
  agent_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  due_date TIMESTAMP WITH TIME ZONE,
  completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMP WITH TIME ZONE,
  priority lead_priority NOT NULL DEFAULT 'medium',
  task_type TEXT DEFAULT 'general', -- followup, inspection, meeting, etc
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- CRM Activities/Notes table for timeline
CREATE TABLE public.crm_activities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lead_id UUID NOT NULL REFERENCES public.crm_leads(id) ON DELETE CASCADE,
  agent_id UUID NOT NULL,
  activity_type TEXT NOT NULL, -- note, call, email, meeting, stage_change
  title TEXT NOT NULL,
  description TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Lead property interests junction table
CREATE TABLE public.crm_lead_property_interests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lead_id UUID NOT NULL REFERENCES public.crm_leads(id) ON DELETE CASCADE,
  property_id UUID, -- reference to properties table
  interest_level TEXT DEFAULT 'interested', -- interested, very_interested, not_interested
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_crm_leads_agent_id ON public.crm_leads(agent_id);
CREATE INDEX idx_crm_leads_stage ON public.crm_leads(stage);
CREATE INDEX idx_crm_leads_stage_agent ON public.crm_leads(agent_id, stage);
CREATE INDEX idx_crm_tasks_lead_id ON public.crm_tasks(lead_id);
CREATE INDEX idx_crm_tasks_agent_due ON public.crm_tasks(agent_id, due_date);
CREATE INDEX idx_crm_activities_lead_id ON public.crm_activities(lead_id);

-- Enable RLS
ALTER TABLE public.crm_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_lead_property_interests ENABLE ROW LEVEL SECURITY;

-- RLS Policies for crm_leads
CREATE POLICY "Agents can manage their own leads" ON public.crm_leads
  FOR ALL USING (agent_id = auth.uid() OR assigned_to = auth.uid());

CREATE POLICY "Super admins can manage all leads" ON public.crm_leads
  FOR ALL USING (EXISTS (
    SELECT 1 FROM user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.role = 'super_admin' 
    AND ur.is_active = true
  ));

-- RLS Policies for crm_tasks
CREATE POLICY "Agents can manage their own lead tasks" ON public.crm_tasks
  FOR ALL USING (agent_id = auth.uid() OR EXISTS (
    SELECT 1 FROM public.crm_leads cl 
    WHERE cl.id = crm_tasks.lead_id 
    AND (cl.agent_id = auth.uid() OR cl.assigned_to = auth.uid())
  ));

-- RLS Policies for crm_activities
CREATE POLICY "Agents can manage their own lead activities" ON public.crm_activities
  FOR ALL USING (agent_id = auth.uid() OR EXISTS (
    SELECT 1 FROM public.crm_leads cl 
    WHERE cl.id = crm_activities.lead_id 
    AND (cl.agent_id = auth.uid() OR cl.assigned_to = auth.uid())
  ));

-- RLS Policies for crm_lead_property_interests
CREATE POLICY "Agents can manage their own lead property interests" ON public.crm_lead_property_interests
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.crm_leads cl 
    WHERE cl.id = crm_lead_property_interests.lead_id 
    AND (cl.agent_id = auth.uid() OR cl.assigned_to = auth.uid())
  ));

-- Function to update stage_changed_at when stage changes
CREATE OR REPLACE FUNCTION update_lead_stage_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.stage IS DISTINCT FROM NEW.stage THEN
    NEW.stage_changed_at = now();
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for stage changes
CREATE TRIGGER update_lead_stage_trigger
  BEFORE UPDATE ON public.crm_leads
  FOR EACH ROW
  EXECUTE FUNCTION update_lead_stage_timestamp();

-- Function to create activity when stage changes
CREATE OR REPLACE FUNCTION log_stage_change_activity()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.stage IS DISTINCT FROM NEW.stage THEN
    INSERT INTO public.crm_activities (
      lead_id, 
      agent_id, 
      activity_type, 
      title, 
      description,
      metadata
    ) VALUES (
      NEW.id,
      auth.uid(),
      'stage_change',
      'Stage Changed',
      'Lead moved from ' || OLD.stage || ' to ' || NEW.stage,
      jsonb_build_object(
        'old_stage', OLD.stage,
        'new_stage', NEW.stage
      )
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for logging stage changes
CREATE TRIGGER log_stage_change_trigger
  AFTER UPDATE ON public.crm_leads
  FOR EACH ROW
  EXECUTE FUNCTION log_stage_change_activity();