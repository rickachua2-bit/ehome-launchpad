-- Add AI Calling Agent addon to catalog
INSERT INTO public.addon_catalog (
  addon_type,
  name,
  description,
  monthly_price_agent,
  monthly_price_developer,
  features,
  usage_limits,
  is_active
) VALUES (
  'ai_calling_agent',
  'AI Calling Agent',
  'Automated AI voice agent that handles inbound calls, qualifies leads, provides property information, and books appointments 24/7. Billed per second of call time.',
  0,
  0,
  '["24/7 Call Handling", "Lead Qualification", "Property Information Delivery", "Appointment Booking", "Call Recording & Transcripts", "SMS Follow-ups"]'::jsonb,
  '{"billing_per_second": 0.02, "max_call_duration_minutes": 30, "included_minutes_per_month": 60}'::jsonb,
  true
);

-- AI Call Sessions table
CREATE TABLE public.ai_call_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  call_type TEXT NOT NULL CHECK (call_type IN ('inbound_web', 'inbound_phone', 'outbound_phone')),
  caller_phone TEXT,
  caller_name TEXT,
  caller_email TEXT,
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
  session_status TEXT NOT NULL DEFAULT 'ringing' CHECK (session_status IN ('ringing', 'connected', 'ended', 'failed')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER DEFAULT 0,
  recording_url TEXT,
  transcript_url TEXT,
  cost_amount NUMERIC(10, 4) DEFAULT 0,
  elevenlabs_conversation_id TEXT,
  twilio_call_sid TEXT,
  end_reason TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- AI Call Transcripts table
CREATE TABLE public.ai_call_transcripts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  call_session_id UUID NOT NULL REFERENCES public.ai_call_sessions(id) ON DELETE CASCADE,
  speaker_role TEXT NOT NULL CHECK (speaker_role IN ('ai', 'caller')),
  message_text TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),
  confidence_score NUMERIC(3, 2),
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- AI Call Agent Configurations table
CREATE TABLE public.ai_call_agent_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  config_name TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  system_prompt TEXT NOT NULL DEFAULT 'You are a professional real estate AI assistant. Be helpful, friendly, and professional. Answer questions about properties, qualify leads, and book appointments.',
  greeting_message TEXT NOT NULL DEFAULT 'Hello! I''m the AI assistant for [Agent Name]. How can I help you with your property needs today?',
  voice_id TEXT DEFAULT 'Aria',
  qualification_questions JSONB DEFAULT '[]'::jsonb,
  available_properties UUID[] DEFAULT ARRAY[]::UUID[],
  business_hours JSONB DEFAULT '{"monday": {"start": "09:00", "end": "18:00"}, "tuesday": {"start": "09:00", "end": "18:00"}, "wednesday": {"start": "09:00", "end": "18:00"}, "thursday": {"start": "09:00", "end": "18:00"}, "friday": {"start": "09:00", "end": "18:00"}}'::jsonb,
  fallback_phone TEXT,
  send_sms_followup BOOLEAN DEFAULT true,
  sms_template TEXT DEFAULT 'Thank you for your call! Here''s a summary of our conversation: {summary}. I''ll follow up with you soon. - {agent_name}',
  forward_to_agent_after_hours BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- AI Call Appointments table
CREATE TABLE public.ai_call_appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  call_session_id UUID NOT NULL REFERENCES public.ai_call_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  appointment_type TEXT NOT NULL CHECK (appointment_type IN ('viewing', 'inspection', 'consultation', 'callback')),
  scheduled_date DATE NOT NULL,
  scheduled_time TIME NOT NULL,
  duration_minutes INTEGER DEFAULT 60,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed', 'no_show')),
  caller_name TEXT NOT NULL,
  caller_phone TEXT NOT NULL,
  caller_email TEXT,
  notes TEXT,
  confirmation_sent BOOLEAN DEFAULT false,
  reminder_sent BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- AI Call Lead Qualifications table
CREATE TABLE public.ai_call_lead_qualifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  call_session_id UUID NOT NULL REFERENCES public.ai_call_sessions(id) ON DELETE CASCADE,
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  budget_min NUMERIC(12, 2),
  budget_max NUMERIC(12, 2),
  property_type_preferences TEXT[] DEFAULT ARRAY[]::TEXT[],
  location_preferences TEXT[] DEFAULT ARRAY[]::TEXT[],
  timeline TEXT CHECK (timeline IN ('immediate', 'within_month', 'within_3months', 'within_6months', 'exploring')),
  financing_status TEXT CHECK (financing_status IN ('pre_approved', 'need_financing', 'cash_buyer', 'not_discussed')),
  current_situation TEXT CHECK (current_situation IN ('first_time_buyer', 'upgrading', 'downsizing', 'investor', 'relocating')),
  bedrooms_min INTEGER,
  bedrooms_max INTEGER,
  bathrooms_min NUMERIC(2, 1),
  must_have_features TEXT[] DEFAULT ARRAY[]::TEXT[],
  deal_breakers TEXT[] DEFAULT ARRAY[]::TEXT[],
  qualification_score INTEGER CHECK (qualification_score BETWEEN 1 AND 10),
  qualification_notes JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.ai_call_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_call_transcripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_call_agent_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_call_appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_call_lead_qualifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for ai_call_sessions
CREATE POLICY "Users can view their own call sessions"
  ON public.ai_call_sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own call sessions"
  ON public.ai_call_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own call sessions"
  ON public.ai_call_sessions FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies for ai_call_transcripts
CREATE POLICY "Users can view transcripts of their calls"
  ON public.ai_call_transcripts FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.ai_call_sessions
    WHERE ai_call_sessions.id = ai_call_transcripts.call_session_id
    AND ai_call_sessions.user_id = auth.uid()
  ));

CREATE POLICY "Users can create transcripts for their calls"
  ON public.ai_call_transcripts FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.ai_call_sessions
    WHERE ai_call_sessions.id = ai_call_transcripts.call_session_id
    AND ai_call_sessions.user_id = auth.uid()
  ));

-- RLS Policies for ai_call_agent_configs
CREATE POLICY "Users can view their own AI configs"
  ON public.ai_call_agent_configs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own AI configs"
  ON public.ai_call_agent_configs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own AI configs"
  ON public.ai_call_agent_configs FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own AI configs"
  ON public.ai_call_agent_configs FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for ai_call_appointments
CREATE POLICY "Users can view their own appointments"
  ON public.ai_call_appointments FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create appointments for their calls"
  ON public.ai_call_appointments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own appointments"
  ON public.ai_call_appointments FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies for ai_call_lead_qualifications
CREATE POLICY "Users can view lead qualifications from their calls"
  ON public.ai_call_lead_qualifications FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.ai_call_sessions
    WHERE ai_call_sessions.id = ai_call_lead_qualifications.call_session_id
    AND ai_call_sessions.user_id = auth.uid()
  ));

CREATE POLICY "Users can create lead qualifications for their calls"
  ON public.ai_call_lead_qualifications FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.ai_call_sessions
    WHERE ai_call_sessions.id = ai_call_lead_qualifications.call_session_id
    AND ai_call_sessions.user_id = auth.uid()
  ));

-- Indexes for performance
CREATE INDEX idx_ai_call_sessions_user_id ON public.ai_call_sessions(user_id);
CREATE INDEX idx_ai_call_sessions_status ON public.ai_call_sessions(session_status);
CREATE INDEX idx_ai_call_sessions_started_at ON public.ai_call_sessions(started_at DESC);
CREATE INDEX idx_ai_call_transcripts_session_id ON public.ai_call_transcripts(call_session_id);
CREATE INDEX idx_ai_call_agent_configs_user_id ON public.ai_call_agent_configs(user_id);
CREATE INDEX idx_ai_call_agent_configs_active ON public.ai_call_agent_configs(user_id, is_active);
CREATE INDEX idx_ai_call_appointments_user_id ON public.ai_call_appointments(user_id);
CREATE INDEX idx_ai_call_appointments_scheduled ON public.ai_call_appointments(scheduled_date, scheduled_time);
CREATE INDEX idx_ai_call_lead_qualifications_session_id ON public.ai_call_lead_qualifications(call_session_id);

-- Trigger for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_ai_call_sessions_updated_at
  BEFORE UPDATE ON public.ai_call_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_call_agent_configs_updated_at
  BEFORE UPDATE ON public.ai_call_agent_configs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_call_appointments_updated_at
  BEFORE UPDATE ON public.ai_call_appointments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_call_lead_qualifications_updated_at
  BEFORE UPDATE ON public.ai_call_lead_qualifications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();