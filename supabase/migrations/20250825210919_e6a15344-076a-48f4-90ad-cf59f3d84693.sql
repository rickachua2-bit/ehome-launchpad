-- Create Google Calendar integration tables

-- Table to store agent's Google Calendar connections
CREATE TABLE public.agent_google_calendar_connections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_id UUID NOT NULL,
  google_user_id TEXT NOT NULL,
  google_email TEXT NOT NULL,
  access_token TEXT NOT NULL,
  refresh_token TEXT NOT NULL,
  token_expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  calendar_id TEXT NOT NULL DEFAULT 'primary',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sync_enabled BOOLEAN NOT NULL DEFAULT true,
  last_sync_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(agent_id, google_user_id)
);

-- Table to store sync logs for monitoring
CREATE TABLE public.google_calendar_sync_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  connection_id UUID NOT NULL REFERENCES public.agent_google_calendar_connections(id) ON DELETE CASCADE,
  sync_type TEXT NOT NULL CHECK (sync_type IN ('full_sync', 'booking_created', 'booking_updated', 'booking_cancelled', 'availability_sync')),
  sync_direction TEXT NOT NULL CHECK (sync_direction IN ('eHomes_to_google', 'google_to_eHomes', 'bidirectional')),
  status TEXT NOT NULL CHECK (status IN ('success', 'failed', 'partial')) DEFAULT 'success',
  items_processed INTEGER NOT NULL DEFAULT 0,
  error_message TEXT,
  metadata JSONB DEFAULT '{}',
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE,
  duration_ms INTEGER
);

-- Table to map eHomes inspections to Google Calendar events
CREATE TABLE public.inspection_google_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  inspection_booking_id UUID NOT NULL REFERENCES public.inspection_bookings(id) ON DELETE CASCADE,
  connection_id UUID NOT NULL REFERENCES public.agent_google_calendar_connections(id) ON DELETE CASCADE,
  google_event_id TEXT NOT NULL,
  calendar_id TEXT NOT NULL,
  last_synced_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(inspection_booking_id, connection_id)
);

-- Table to store blocked time slots from Google Calendar
CREATE TABLE public.google_calendar_blocked_slots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  connection_id UUID NOT NULL REFERENCES public.agent_google_calendar_connections(id) ON DELETE CASCADE,
  google_event_id TEXT NOT NULL,
  event_title TEXT,
  start_datetime TIMESTAMP WITH TIME ZONE NOT NULL,
  end_datetime TIMESTAMP WITH TIME ZONE NOT NULL,
  is_all_day BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(connection_id, google_event_id)
);

-- Enable Row Level Security
ALTER TABLE public.agent_google_calendar_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.google_calendar_sync_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inspection_google_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.google_calendar_blocked_slots ENABLE ROW LEVEL SECURITY;

-- RLS Policies for agent_google_calendar_connections
CREATE POLICY "Agents can manage their own Google Calendar connections"
ON public.agent_google_calendar_connections
FOR ALL
USING (agent_id = auth.uid())
WITH CHECK (agent_id = auth.uid());

CREATE POLICY "Super admins can view all Google Calendar connections"
ON public.agent_google_calendar_connections
FOR ALL
USING (EXISTS (
  SELECT 1 FROM public.user_roles ur
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin'::app_role 
  AND ur.is_active = true
));

-- RLS Policies for google_calendar_sync_logs
CREATE POLICY "Agents can view their own sync logs"
ON public.google_calendar_sync_logs
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.agent_google_calendar_connections c
  WHERE c.id = google_calendar_sync_logs.connection_id
  AND c.agent_id = auth.uid()
));

CREATE POLICY "System can create sync logs"
ON public.google_calendar_sync_logs
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Super admins can view all sync logs"
ON public.google_calendar_sync_logs
FOR ALL
USING (EXISTS (
  SELECT 1 FROM public.user_roles ur
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin'::app_role 
  AND ur.is_active = true
));

-- RLS Policies for inspection_google_events
CREATE POLICY "Agents can view their own inspection Google events"
ON public.inspection_google_events
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.agent_google_calendar_connections c
  WHERE c.id = inspection_google_events.connection_id
  AND c.agent_id = auth.uid()
));

CREATE POLICY "System can manage inspection Google events"
ON public.inspection_google_events
FOR ALL
USING (true)
WITH CHECK (true);

-- RLS Policies for google_calendar_blocked_slots
CREATE POLICY "Agents can view their own blocked slots"  
ON public.google_calendar_blocked_slots
FOR SELECT
USING (EXISTS (  
  SELECT 1 FROM public.agent_google_calendar_connections c
  WHERE c.id = google_calendar_blocked_slots.connection_id
  AND c.agent_id = auth.uid()
));

CREATE POLICY "System can manage blocked slots"
ON public.google_calendar_blocked_slots  
FOR ALL
USING (true)
WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX idx_agent_google_calendar_connections_agent_id ON public.agent_google_calendar_connections(agent_id);
CREATE INDEX idx_agent_google_calendar_connections_active ON public.agent_google_calendar_connections(agent_id, is_active, sync_enabled);
CREATE INDEX idx_google_calendar_sync_logs_connection_id ON public.google_calendar_sync_logs(connection_id);
CREATE INDEX idx_google_calendar_sync_logs_status ON public.google_calendar_sync_logs(status, started_at);
CREATE INDEX idx_inspection_google_events_booking_id ON public.inspection_google_events(inspection_booking_id);
CREATE INDEX idx_google_calendar_blocked_slots_connection_datetime ON public.google_calendar_blocked_slots(connection_id, start_datetime, end_datetime);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_google_calendar_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updating timestamps
CREATE TRIGGER update_agent_google_calendar_connections_updated_at
  BEFORE UPDATE ON public.agent_google_calendar_connections
  FOR EACH ROW
  EXECUTE FUNCTION public.update_google_calendar_updated_at();

CREATE TRIGGER update_google_calendar_blocked_slots_updated_at
  BEFORE UPDATE ON public.google_calendar_blocked_slots
  FOR EACH ROW
  EXECUTE FUNCTION public.update_google_calendar_updated_at();