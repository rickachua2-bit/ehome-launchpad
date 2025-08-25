-- Create virtual tour system tables

-- Virtual tour sessions table
CREATE TABLE public.virtual_tour_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  host_agent_id UUID NOT NULL,
  session_title TEXT NOT NULL,
  session_description TEXT,
  session_type TEXT NOT NULL DEFAULT 'live_tour', -- 'live_tour', 'inspection_alternative'
  session_status TEXT NOT NULL DEFAULT 'scheduled', -- 'scheduled', 'in_progress', 'completed', 'cancelled'
  scheduled_start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  scheduled_end_time TIMESTAMP WITH TIME ZONE NOT NULL,
  actual_start_time TIMESTAMP WITH TIME ZONE,
  actual_end_time TIMESTAMP WITH TIME ZONE,
  duration_minutes INTEGER DEFAULT 60,
  max_participants INTEGER DEFAULT 10,
  recording_enabled BOOLEAN DEFAULT false,
  recording_url TEXT,
  screen_sharing_enabled BOOLEAN DEFAULT true,
  chat_enabled BOOLEAN DEFAULT true,
  inspection_fee_required BOOLEAN DEFAULT false,
  inspection_fee_amount NUMERIC DEFAULT 0,
  payment_status TEXT DEFAULT 'not_required', -- 'not_required', 'pending', 'paid', 'failed'
  payment_reference TEXT,
  escrow_transaction_id UUID,
  session_metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Virtual tour participants table
CREATE TABLE public.virtual_tour_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.virtual_tour_sessions(id) ON DELETE CASCADE,
  participant_id UUID NOT NULL, -- user_id
  participant_name TEXT NOT NULL,
  participant_email TEXT NOT NULL,
  participant_role TEXT NOT NULL DEFAULT 'client', -- 'host', 'client', 'invited_client', 'admin'
  invitation_status TEXT NOT NULL DEFAULT 'invited', -- 'invited', 'accepted', 'declined', 'joined', 'left'
  joined_at TIMESTAMP WITH TIME ZONE,
  left_at TIMESTAMP WITH TIME ZONE,
  connection_quality TEXT DEFAULT 'good', -- 'excellent', 'good', 'fair', 'poor'
  is_muted BOOLEAN DEFAULT false,
  video_enabled BOOLEAN DEFAULT true,
  screen_sharing_active BOOLEAN DEFAULT false,
  invitation_sent_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  peer_id TEXT, -- WebRTC peer connection ID
  participant_metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Virtual tour chat messages table
CREATE TABLE public.virtual_tour_chat (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.virtual_tour_sessions(id) ON DELETE CASCADE,
  participant_id UUID NOT NULL,
  participant_name TEXT NOT NULL,
  message_type TEXT NOT NULL DEFAULT 'text', -- 'text', 'system', 'file_share'
  message_content TEXT NOT NULL,
  message_metadata JSONB DEFAULT '{}',
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Virtual tour recordings table
CREATE TABLE public.virtual_tour_recordings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.virtual_tour_sessions(id) ON DELETE CASCADE,
  recording_url TEXT NOT NULL,
  recording_duration_minutes INTEGER,
  recording_size_bytes BIGINT,
  recording_format TEXT DEFAULT 'webm',
  recording_quality TEXT DEFAULT 'standard', -- 'standard', 'high'
  accessible_to TEXT[] DEFAULT '{}', -- Array of user IDs who can access
  admin_access_only BOOLEAN DEFAULT false,
  expiry_date TIMESTAMP WITH TIME ZONE,
  download_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Virtual tour notifications table
CREATE TABLE public.virtual_tour_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID NOT NULL,
  session_id UUID NOT NULL REFERENCES public.virtual_tour_sessions(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL, -- 'invitation', 'reminder', 'session_started', 'session_ended', 'recording_ready'
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  is_sent_email BOOLEAN DEFAULT false,
  is_sent_push BOOLEAN DEFAULT false,
  read_at TIMESTAMP WITH TIME ZONE,
  notification_metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Virtual tour admin actions table
CREATE TABLE public.virtual_tour_admin_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.virtual_tour_sessions(id) ON DELETE CASCADE,
  admin_id UUID NOT NULL,
  action_type TEXT NOT NULL, -- 'join_session', 'end_session', 'mute_participant', 'remove_participant', 'enable_recording'
  target_participant_id UUID,
  action_reason TEXT,
  action_metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Virtual tour WebRTC signaling table (for peer connections)
CREATE TABLE public.virtual_tour_webrtc_signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.virtual_tour_sessions(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL,
  recipient_id UUID NOT NULL,
  signal_type TEXT NOT NULL, -- 'offer', 'answer', 'ice_candidate', 'join_request'
  signal_data JSONB NOT NULL,
  processed BOOLEAN DEFAULT false,
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + INTERVAL '5 minutes'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.virtual_tour_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.virtual_tour_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.virtual_tour_chat ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.virtual_tour_recordings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.virtual_tour_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.virtual_tour_admin_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.virtual_tour_webrtc_signals ENABLE ROW LEVEL SECURITY;

-- RLS Policies for virtual_tour_sessions
CREATE POLICY "Users can view sessions they're invited to" ON public.virtual_tour_sessions
  FOR SELECT USING (
    host_agent_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.virtual_tour_participants 
      WHERE session_id = virtual_tour_sessions.id 
      AND participant_id = auth.uid()
    )
  );

CREATE POLICY "Agents can create virtual tour sessions" ON public.virtual_tour_sessions
  FOR INSERT WITH CHECK (host_agent_id = auth.uid());

CREATE POLICY "Host agents can update their sessions" ON public.virtual_tour_sessions
  FOR UPDATE USING (host_agent_id = auth.uid());

CREATE POLICY "Super admins can manage all sessions" ON public.virtual_tour_sessions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'super_admin' 
      AND ur.is_active = true
    )
  );

-- RLS Policies for virtual_tour_participants
CREATE POLICY "Session participants can view themselves" ON public.virtual_tour_participants
  FOR SELECT USING (
    participant_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.virtual_tour_sessions vts 
      WHERE vts.id = virtual_tour_participants.session_id 
      AND vts.host_agent_id = auth.uid()
    )
  );

CREATE POLICY "Host agents can manage participants" ON public.virtual_tour_participants
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.virtual_tour_sessions vts 
      WHERE vts.id = virtual_tour_participants.session_id 
      AND vts.host_agent_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own participation" ON public.virtual_tour_participants
  FOR UPDATE USING (participant_id = auth.uid());

-- RLS Policies for virtual_tour_chat
CREATE POLICY "Session participants can view chat" ON public.virtual_tour_chat
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.virtual_tour_participants vtp 
      WHERE vtp.session_id = virtual_tour_chat.session_id 
      AND vtp.participant_id = auth.uid()
    )
  );

CREATE POLICY "Session participants can send messages" ON public.virtual_tour_chat
  FOR INSERT WITH CHECK (
    participant_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM public.virtual_tour_participants vtp 
      WHERE vtp.session_id = virtual_tour_chat.session_id 
      AND vtp.participant_id = auth.uid()
    )
  );

-- RLS Policies for virtual_tour_recordings
CREATE POLICY "Users can view accessible recordings" ON public.virtual_tour_recordings
  FOR SELECT USING (
    auth.uid()::text = ANY(accessible_to) OR
    EXISTS (
      SELECT 1 FROM public.virtual_tour_sessions vts 
      WHERE vts.id = virtual_tour_recordings.session_id 
      AND vts.host_agent_id = auth.uid()
    ) OR
    (admin_access_only = false AND EXISTS (
      SELECT 1 FROM public.virtual_tour_participants vtp 
      WHERE vtp.session_id = virtual_tour_recordings.session_id 
      AND vtp.participant_id = auth.uid()
    ))
  );

-- RLS Policies for virtual_tour_notifications
CREATE POLICY "Users can view their own notifications" ON public.virtual_tour_notifications
  FOR SELECT USING (recipient_id = auth.uid());

CREATE POLICY "Users can update their own notifications" ON public.virtual_tour_notifications
  FOR UPDATE USING (recipient_id = auth.uid());

CREATE POLICY "System can create notifications" ON public.virtual_tour_notifications
  FOR INSERT WITH CHECK (true);

-- RLS Policies for virtual_tour_admin_actions
CREATE POLICY "Super admins can manage admin actions" ON public.virtual_tour_admin_actions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'super_admin' 
      AND ur.is_active = true
    )
  );

-- RLS Policies for virtual_tour_webrtc_signals
CREATE POLICY "Users can view signals for their sessions" ON public.virtual_tour_webrtc_signals
  FOR SELECT USING (
    sender_id = auth.uid() OR 
    recipient_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.virtual_tour_participants vtp 
      WHERE vtp.session_id = virtual_tour_webrtc_signals.session_id 
      AND vtp.participant_id = auth.uid()
    )
  );

CREATE POLICY "Session participants can create signals" ON public.virtual_tour_webrtc_signals
  FOR INSERT WITH CHECK (
    sender_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM public.virtual_tour_participants vtp 
      WHERE vtp.session_id = virtual_tour_webrtc_signals.session_id 
      AND vtp.participant_id = auth.uid()
    )
  );

-- Create indexes for better performance
CREATE INDEX idx_virtual_tour_sessions_property_id ON public.virtual_tour_sessions(property_id);
CREATE INDEX idx_virtual_tour_sessions_host_agent_id ON public.virtual_tour_sessions(host_agent_id);
CREATE INDEX idx_virtual_tour_sessions_scheduled_start ON public.virtual_tour_sessions(scheduled_start_time);
CREATE INDEX idx_virtual_tour_participants_session_id ON public.virtual_tour_participants(session_id);
CREATE INDEX idx_virtual_tour_participants_participant_id ON public.virtual_tour_participants(participant_id);
CREATE INDEX idx_virtual_tour_chat_session_id ON public.virtual_tour_chat(session_id);
CREATE INDEX idx_virtual_tour_notifications_recipient_id ON public.virtual_tour_notifications(recipient_id);
CREATE INDEX idx_virtual_tour_webrtc_signals_session_id ON public.virtual_tour_webrtc_signals(session_id);
CREATE INDEX idx_virtual_tour_webrtc_signals_expires_at ON public.virtual_tour_webrtc_signals(expires_at);

-- Create functions for virtual tour management
CREATE OR REPLACE FUNCTION public.cleanup_expired_virtual_tour_signals()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM public.virtual_tour_webrtc_signals
  WHERE expires_at < now();
END;
$$;

CREATE OR REPLACE FUNCTION public.create_virtual_tour_notification(
  p_recipient_id UUID,
  p_session_id UUID,
  p_notification_type TEXT,
  p_title TEXT,
  p_message TEXT,
  p_metadata JSONB DEFAULT '{}'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  notification_id UUID;
BEGIN
  INSERT INTO public.virtual_tour_notifications (
    recipient_id, session_id, notification_type, title, message, notification_metadata
  ) VALUES (
    p_recipient_id, p_session_id, p_notification_type, p_title, p_message, p_metadata
  ) RETURNING id INTO notification_id;
  
  RETURN notification_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_virtual_tour_participant_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Update session status based on participant activity
  IF NEW.invitation_status = 'joined' AND OLD.invitation_status != 'joined' THEN
    -- Check if this is the first participant to join
    IF NOT EXISTS (
      SELECT 1 FROM public.virtual_tour_participants 
      WHERE session_id = NEW.session_id 
      AND invitation_status = 'joined' 
      AND id != NEW.id
    ) THEN
      -- Update session to in_progress
      UPDATE public.virtual_tour_sessions 
      SET session_status = 'in_progress', 
          actual_start_time = now(),
          updated_at = now()
      WHERE id = NEW.session_id 
      AND session_status = 'scheduled';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for participant status updates
CREATE TRIGGER update_virtual_tour_participant_status_trigger
  AFTER UPDATE ON public.virtual_tour_participants
  FOR EACH ROW
  EXECUTE FUNCTION public.update_virtual_tour_participant_status();

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_virtual_tour_sessions_updated_at
  BEFORE UPDATE ON public.virtual_tour_sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_virtual_tour_participants_updated_at
  BEFORE UPDATE ON public.virtual_tour_participants
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_virtual_tour_recordings_updated_at
  BEFORE UPDATE ON public.virtual_tour_recordings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();