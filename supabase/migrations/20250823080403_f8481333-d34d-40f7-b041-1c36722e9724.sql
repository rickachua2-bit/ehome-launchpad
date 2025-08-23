-- Create chat-attachments storage bucket for file sharing
INSERT INTO storage.buckets (id, name, public) VALUES ('chat-attachments', 'chat-attachments', false);

-- Create RLS policies for chat attachments
CREATE POLICY "Users can upload their own attachments" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'chat-attachments' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view attachments in their conversations" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'chat-attachments' AND (
  EXISTS (
    SELECT 1 FROM message_attachments ma
    JOIN messages m ON ma.message_id = m.id
    JOIN conversations c ON m.conversation_id = c.id
    WHERE ma.file_url LIKE '%' || name || '%' 
    AND (c.participant_1_id = auth.uid() OR c.participant_2_id = auth.uid())
  )
));

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_conversations_participants ON conversations (participant_1_id, participant_2_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_created ON messages (conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_message_status_user_status ON message_status (user_id, status);

-- Add Nigerian market specific fields to conversations
ALTER TABLE conversations ADD COLUMN IF NOT EXISTS escrow_amount numeric DEFAULT 0;
ALTER TABLE conversations ADD COLUMN IF NOT EXISTS verification_level text DEFAULT 'unverified';
ALTER TABLE conversations ADD COLUMN IF NOT EXISTS language_preference text DEFAULT 'en';

-- Add Nigerian market specific fields to messages  
ALTER TABLE messages ADD COLUMN IF NOT EXISTS message_priority text DEFAULT 'normal';
ALTER TABLE messages ADD COLUMN IF NOT EXISTS contains_property_info boolean DEFAULT false;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS escrow_related boolean DEFAULT false;

-- Create notification preferences table
CREATE TABLE IF NOT EXISTS public.notification_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  push_notifications boolean DEFAULT true,
  email_notifications boolean DEFAULT true,
  sms_notifications boolean DEFAULT false,
  chat_sounds boolean DEFAULT true,
  message_previews boolean DEFAULT true,
  offline_notifications boolean DEFAULT true,
  business_hours_only boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS on notification preferences
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

-- Create policies for notification preferences
CREATE POLICY "Users can manage their own notification preferences" 
ON public.notification_preferences 
FOR ALL 
USING (auth.uid() = user_id);

-- Create user presence table for online status
CREATE TABLE IF NOT EXISTS public.user_presence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'offline', -- online, offline, away, busy
  last_seen timestamptz NOT NULL DEFAULT now(),
  device_type text DEFAULT 'web',
  location_info jsonb DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS on user presence
ALTER TABLE public.user_presence ENABLE ROW LEVEL SECURITY;

-- Create policies for user presence
CREATE POLICY "Users can update their own presence" 
ON public.user_presence 
FOR ALL 
USING (auth.uid() = user_id);

CREATE POLICY "Everyone can view user presence" 
ON public.user_presence 
FOR SELECT 
USING (true);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for updated_at timestamps
CREATE TRIGGER update_notification_preferences_updated_at 
BEFORE UPDATE ON notification_preferences 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_presence_updated_at 
BEFORE UPDATE ON user_presence 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();