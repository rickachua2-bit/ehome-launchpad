-- Create tables for voice/video calling system in co-broking

-- Call sessions table
CREATE TABLE public.co_broking_call_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id UUID NOT NULL REFERENCES public.co_broking_deals(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL UNIQUE,
  call_type TEXT NOT NULL CHECK (call_type IN ('voice', 'video', 'group_voice', 'group_video')),
  initiated_by UUID NOT NULL,
  call_status TEXT NOT NULL DEFAULT 'initiating' CHECK (call_status IN ('initiating', 'ringing', 'connected', 'ended', 'missed', 'rejected', 'failed')),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  connected_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE,
  duration_seconds INTEGER DEFAULT 0,
  recording_enabled BOOLEAN DEFAULT false,
  recording_url TEXT,
  call_quality_score NUMERIC(3,2),
  network_stats JSONB DEFAULT '{}',
  end_reason TEXT CHECK (end_reason IN ('normal', 'timeout', 'network_error', 'rejected', 'missed')),
  admin_joined BOOLEAN DEFAULT false,
  admin_user_id UUID,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Call participants table
CREATE TABLE public.co_broking_call_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  call_session_id UUID NOT NULL REFERENCES public.co_broking_call_sessions(id) ON DELETE CASCADE,
  agent_id UUID NOT NULL,
  agent_name TEXT NOT NULL,
  agent_email TEXT NOT NULL,
  participant_status TEXT NOT NULL DEFAULT 'invited' CHECK (participant_status IN ('invited', 'ringing', 'connected', 'disconnected', 'rejected', 'missed')),
  joined_at TIMESTAMP WITH TIME ZONE,
  left_at TIMESTAMP WITH TIME ZONE,
  is_muted BOOLEAN DEFAULT false,
  video_enabled BOOLEAN DEFAULT true,
  is_moderator BOOLEAN DEFAULT false,
  connection_quality TEXT DEFAULT 'good' CHECK (connection_quality IN ('excellent', 'good', 'fair', 'poor')),
  peer_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(call_session_id, agent_id)
);

-- Call notifications table
CREATE TABLE public.co_broking_call_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  call_session_id UUID NOT NULL REFERENCES public.co_broking_call_sessions(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL,
  notification_type TEXT NOT NULL CHECK (notification_type IN ('incoming_call', 'missed_call', 'call_ended', 'call_recording_ready')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  is_sent_push BOOLEAN DEFAULT false,
  is_sent_email BOOLEAN DEFAULT false,
  call_metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  read_at TIMESTAMP WITH TIME ZONE
);

-- Call settings for agents
CREATE TABLE public.co_broking_call_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL UNIQUE,
  calls_enabled BOOLEAN DEFAULT true,
  auto_answer BOOLEAN DEFAULT false,
  preferred_call_quality TEXT DEFAULT 'high' CHECK (preferred_call_quality IN ('low', 'medium', 'high')),
  push_notifications_enabled BOOLEAN DEFAULT true,
  email_notifications_enabled BOOLEAN DEFAULT true,
  call_recording_consent BOOLEAN DEFAULT false,
  blocked_agents UUID[] DEFAULT '{}',
  available_hours JSONB DEFAULT '{"monday": {"start": "09:00", "end": "18:00"}, "tuesday": {"start": "09:00", "end": "18:00"}, "wednesday": {"start": "09:00", "end": "18:00"}, "thursday": {"start": "09:00", "end": "18:00"}, "friday": {"start": "09:00", "end": "18:00"}}',
  timezone TEXT DEFAULT 'Africa/Lagos',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Admin call oversight table
CREATE TABLE public.co_broking_call_admin_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  call_session_id UUID NOT NULL REFERENCES public.co_broking_call_sessions(id) ON DELETE CASCADE,
  admin_id UUID NOT NULL,
  action_type TEXT NOT NULL CHECK (action_type IN ('joined_call', 'ended_call', 'started_recording', 'stopped_recording', 'disabled_user_calls', 'enabled_user_calls')),
  action_reason TEXT,
  target_agent_id UUID,
  action_metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- WebRTC signaling table for real-time communication
CREATE TABLE public.co_broking_webrtc_signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  call_session_id UUID NOT NULL REFERENCES public.co_broking_call_sessions(id) ON DELETE CASCADE,
  from_agent_id UUID NOT NULL,
  to_agent_id UUID NOT NULL,
  signal_type TEXT NOT NULL CHECK (signal_type IN ('offer', 'answer', 'ice_candidate', 'hangup')),
  signal_data JSONB NOT NULL,
  processed BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + INTERVAL '5 minutes')
);

-- Enable RLS on all tables
ALTER TABLE public.co_broking_call_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.co_broking_call_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.co_broking_call_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.co_broking_call_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.co_broking_call_admin_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.co_broking_webrtc_signals ENABLE ROW LEVEL SECURITY;

-- RLS Policies for call sessions
CREATE POLICY "Deal participants can view call sessions" ON public.co_broking_call_sessions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.co_broking_deals d 
      WHERE d.id = deal_id AND (
        d.initiating_agent_id = auth.uid() OR 
        EXISTS (
          SELECT 1 FROM public.co_broking_participants p 
          WHERE p.deal_id = d.id AND p.agent_id = auth.uid()
        )
      )
    )
  );

CREATE POLICY "Deal participants can create call sessions" ON public.co_broking_call_sessions
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.co_broking_deals d 
      WHERE d.id = deal_id AND (
        d.initiating_agent_id = auth.uid() OR 
        EXISTS (
          SELECT 1 FROM public.co_broking_participants p 
          WHERE p.deal_id = d.id AND p.agent_id = auth.uid()
        )
      )
    ) AND initiated_by = auth.uid()
  );

CREATE POLICY "Call initiators can update sessions" ON public.co_broking_call_sessions
  FOR UPDATE USING (initiated_by = auth.uid());

CREATE POLICY "Super admins can manage all call sessions" ON public.co_broking_call_sessions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() AND ur.role = 'super_admin' AND ur.is_active = true
    )
  );

-- RLS Policies for call participants
CREATE POLICY "Call participants can view themselves" ON public.co_broking_call_participants
  FOR SELECT USING (
    agent_id = auth.uid() OR 
    EXISTS (
      SELECT 1 FROM public.co_broking_call_sessions cs 
      WHERE cs.id = call_session_id AND cs.initiated_by = auth.uid()
    )
  );

CREATE POLICY "Call initiators can manage participants" ON public.co_broking_call_participants
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.co_broking_call_sessions cs 
      WHERE cs.id = call_session_id AND cs.initiated_by = auth.uid()
    )
  );

CREATE POLICY "Participants can update themselves" ON public.co_broking_call_participants
  FOR UPDATE USING (agent_id = auth.uid());

-- RLS Policies for notifications
CREATE POLICY "Users can view their own call notifications" ON public.co_broking_call_notifications
  FOR SELECT USING (recipient_id = auth.uid());

CREATE POLICY "Users can update their own call notifications" ON public.co_broking_call_notifications
  FOR UPDATE USING (recipient_id = auth.uid());

CREATE POLICY "System can create call notifications" ON public.co_broking_call_notifications
  FOR INSERT WITH CHECK (true);

-- RLS Policies for call settings
CREATE POLICY "Users can manage their own call settings" ON public.co_broking_call_settings
  FOR ALL USING (agent_id = auth.uid());

-- RLS Policies for admin actions
CREATE POLICY "Super admins can manage admin actions" ON public.co_broking_call_admin_actions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() AND ur.role = 'super_admin' AND ur.is_active = true
    )
  );

-- RLS Policies for WebRTC signals
CREATE POLICY "Agents can view signals for their calls" ON public.co_broking_webrtc_signals
  FOR SELECT USING (from_agent_id = auth.uid() OR to_agent_id = auth.uid());

CREATE POLICY "Agents can create signals" ON public.co_broking_webrtc_signals
  FOR INSERT WITH CHECK (from_agent_id = auth.uid());

CREATE POLICY "Agents can update signals they created" ON public.co_broking_webrtc_signals
  FOR UPDATE USING (from_agent_id = auth.uid());

-- Create indexes for performance
CREATE INDEX idx_call_sessions_deal_id ON public.co_broking_call_sessions(deal_id);
CREATE INDEX idx_call_sessions_status ON public.co_broking_call_sessions(call_status);
CREATE INDEX idx_call_sessions_session_id ON public.co_broking_call_sessions(session_id);
CREATE INDEX idx_call_participants_session_id ON public.co_broking_call_participants(call_session_id);
CREATE INDEX idx_call_participants_agent_id ON public.co_broking_call_participants(agent_id);
CREATE INDEX idx_call_notifications_recipient ON public.co_broking_call_notifications(recipient_id);
CREATE INDEX idx_call_notifications_unread ON public.co_broking_call_notifications(recipient_id, is_read);
CREATE INDEX idx_webrtc_signals_session ON public.co_broking_webrtc_signals(call_session_id);
CREATE INDEX idx_webrtc_signals_to_agent ON public.co_broking_webrtc_signals(to_agent_id, processed);
CREATE INDEX idx_webrtc_signals_expires ON public.co_broking_webrtc_signals(expires_at);

-- Create triggers for updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_call_sessions_updated_at
  BEFORE UPDATE ON public.co_broking_call_sessions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_call_participants_updated_at
  BEFORE UPDATE ON public.co_broking_call_participants
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_call_settings_updated_at
  BEFORE UPDATE ON public.co_broking_call_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Function to clean up expired WebRTC signals
CREATE OR REPLACE FUNCTION public.cleanup_expired_webrtc_signals()
RETURNS void AS $$
BEGIN
  DELETE FROM public.co_broking_webrtc_signals
  WHERE expires_at < now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to initialize call settings for new agents
CREATE OR REPLACE FUNCTION public.initialize_agent_call_settings()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.co_broking_call_settings (agent_id)
  VALUES (NEW.id)
  ON CONFLICT (agent_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to create call notifications
CREATE OR REPLACE FUNCTION public.create_call_notification(
  p_call_session_id UUID,
  p_recipient_id UUID,
  p_notification_type TEXT,
  p_title TEXT,
  p_message TEXT,
  p_call_metadata JSONB DEFAULT '{}'
)
RETURNS UUID AS $$
DECLARE
  notification_id UUID;
BEGIN
  INSERT INTO public.co_broking_call_notifications (
    call_session_id,
    recipient_id,
    notification_type,
    title,
    message,
    call_metadata
  ) VALUES (
    p_call_session_id,
    p_recipient_id,
    p_notification_type,
    p_title,
    p_message,
    p_call_metadata
  ) RETURNING id INTO notification_id;
  
  RETURN notification_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;