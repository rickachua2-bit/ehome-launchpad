-- Create conversations table for chat sessions
CREATE TABLE public.conversations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  participant_1_id UUID NOT NULL,
  participant_2_id UUID NOT NULL,
  conversation_type TEXT NOT NULL DEFAULT 'direct', -- 'direct', 'property_inquiry', 'service_booking', 'escrow_support'
  property_id UUID,
  service_booking_id UUID,
  escrow_transaction_id UUID,
  last_message_id UUID,
  last_message_at TIMESTAMP WITH TIME ZONE,
  participant_1_unread_count INTEGER DEFAULT 0,
  participant_2_unread_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  UNIQUE(participant_1_id, participant_2_id, property_id),
  UNIQUE(participant_1_id, participant_2_id, service_booking_id),
  UNIQUE(participant_1_id, participant_2_id, escrow_transaction_id)
);

-- Create messages table
CREATE TABLE public.messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID NOT NULL,
  sender_id UUID NOT NULL,
  message_type TEXT NOT NULL DEFAULT 'text', -- 'text', 'file', 'property_share', 'system', 'call_invite'
  content TEXT,
  metadata JSONB DEFAULT '{}',
  reply_to_message_id UUID,
  is_edited BOOLEAN DEFAULT false,
  edited_at TIMESTAMP WITH TIME ZONE,
  is_deleted BOOLEAN DEFAULT false,
  deleted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create message attachments table
CREATE TABLE public.message_attachments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  message_id UUID NOT NULL,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  file_url TEXT NOT NULL,
  thumbnail_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create message status table for delivery/read tracking
CREATE TABLE public.message_status (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  message_id UUID NOT NULL,
  user_id UUID NOT NULL,
  status TEXT NOT NULL DEFAULT 'sent', -- 'sent', 'delivered', 'read'
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  UNIQUE(message_id, user_id)
);

-- Create video calls table
CREATE TABLE public.video_calls (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID NOT NULL,
  initiator_id UUID NOT NULL,
  participants JSONB NOT NULL DEFAULT '[]', -- Array of user IDs
  call_type TEXT NOT NULL DEFAULT 'audio_video', -- 'audio_only', 'audio_video', 'screen_share'
  status TEXT NOT NULL DEFAULT 'initiated', -- 'initiated', 'ringing', 'active', 'ended', 'missed', 'rejected'
  started_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE,
  duration_seconds INTEGER DEFAULT 0,
  recording_url TEXT,
  call_metadata JSONB DEFAULT '{}', -- For WebRTC session data, quality metrics, etc.
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create chat notifications table
CREATE TABLE public.chat_notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  conversation_id UUID NOT NULL,
  message_id UUID,
  video_call_id UUID,
  notification_type TEXT NOT NULL, -- 'new_message', 'missed_call', 'call_invite'
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  is_sent_email BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.video_calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for conversations
CREATE POLICY "Users can view conversations they're part of" 
ON public.conversations FOR SELECT 
USING (auth.uid() = participant_1_id OR auth.uid() = participant_2_id);

CREATE POLICY "Users can create conversations" 
ON public.conversations FOR INSERT 
WITH CHECK (auth.uid() = participant_1_id OR auth.uid() = participant_2_id);

CREATE POLICY "Users can update their conversations" 
ON public.conversations FOR UPDATE 
USING (auth.uid() = participant_1_id OR auth.uid() = participant_2_id);

-- RLS Policies for messages
CREATE POLICY "Users can view messages in their conversations" 
ON public.messages FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.conversations 
  WHERE conversations.id = messages.conversation_id 
  AND (conversations.participant_1_id = auth.uid() OR conversations.participant_2_id = auth.uid())
));

CREATE POLICY "Users can create messages in their conversations" 
ON public.messages FOR INSERT 
WITH CHECK (
  auth.uid() = sender_id AND
  EXISTS (
    SELECT 1 FROM public.conversations 
    WHERE conversations.id = messages.conversation_id 
    AND (conversations.participant_1_id = auth.uid() OR conversations.participant_2_id = auth.uid())
  )
);

CREATE POLICY "Users can update their own messages" 
ON public.messages FOR UPDATE 
USING (auth.uid() = sender_id);

-- RLS Policies for message attachments
CREATE POLICY "Users can view attachments in their conversations" 
ON public.message_attachments FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.messages m
  JOIN public.conversations c ON c.id = m.conversation_id
  WHERE m.id = message_attachments.message_id 
  AND (c.participant_1_id = auth.uid() OR c.participant_2_id = auth.uid())
));

CREATE POLICY "Users can create attachments for their messages" 
ON public.message_attachments FOR INSERT 
WITH CHECK (EXISTS (
  SELECT 1 FROM public.messages m
  JOIN public.conversations c ON c.id = m.conversation_id
  WHERE m.id = message_attachments.message_id 
  AND m.sender_id = auth.uid()
));

-- RLS Policies for message status
CREATE POLICY "Users can view message status for their conversations" 
ON public.message_status FOR SELECT 
USING (
  auth.uid() = user_id OR
  EXISTS (
    SELECT 1 FROM public.messages m
    JOIN public.conversations c ON c.id = m.conversation_id
    WHERE m.id = message_status.message_id 
    AND (c.participant_1_id = auth.uid() OR c.participant_2_id = auth.uid())
  )
);

CREATE POLICY "System can create message status" 
ON public.message_status FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Users can update their own message status" 
ON public.message_status FOR UPDATE 
USING (auth.uid() = user_id);

-- RLS Policies for video calls
CREATE POLICY "Users can view video calls they're part of" 
ON public.video_calls FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.conversations 
  WHERE conversations.id = video_calls.conversation_id 
  AND (conversations.participant_1_id = auth.uid() OR conversations.participant_2_id = auth.uid())
));

CREATE POLICY "Users can create video calls in their conversations" 
ON public.video_calls FOR INSERT 
WITH CHECK (
  auth.uid() = initiator_id AND
  EXISTS (
    SELECT 1 FROM public.conversations 
    WHERE conversations.id = video_calls.conversation_id 
    AND (conversations.participant_1_id = auth.uid() OR conversations.participant_2_id = auth.uid())
  )
);

CREATE POLICY "Users can update video calls they're part of" 
ON public.video_calls FOR UPDATE 
USING (EXISTS (
  SELECT 1 FROM public.conversations 
  WHERE conversations.id = video_calls.conversation_id 
  AND (conversations.participant_1_id = auth.uid() OR conversations.participant_2_id = auth.uid())
));

-- RLS Policies for chat notifications
CREATE POLICY "Users can view their own notifications" 
ON public.chat_notifications FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications" 
ON public.chat_notifications FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Users can update their own notifications" 
ON public.chat_notifications FOR UPDATE 
USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX idx_conversations_participants ON public.conversations(participant_1_id, participant_2_id);
CREATE INDEX idx_conversations_last_message ON public.conversations(last_message_at DESC);
CREATE INDEX idx_messages_conversation ON public.messages(conversation_id, created_at DESC);
CREATE INDEX idx_messages_sender ON public.messages(sender_id, created_at DESC);
CREATE INDEX idx_message_attachments_message ON public.message_attachments(message_id);
CREATE INDEX idx_message_status_message ON public.message_status(message_id);
CREATE INDEX idx_message_status_user ON public.message_status(user_id, status);
CREATE INDEX idx_video_calls_conversation ON public.video_calls(conversation_id, created_at DESC);
CREATE INDEX idx_chat_notifications_user ON public.chat_notifications(user_id, is_read, created_at DESC);

-- Add foreign key constraints
ALTER TABLE public.conversations ADD CONSTRAINT fk_conversations_last_message 
  FOREIGN KEY (last_message_id) REFERENCES public.messages(id);

ALTER TABLE public.messages ADD CONSTRAINT fk_messages_conversation 
  FOREIGN KEY (conversation_id) REFERENCES public.conversations(id) ON DELETE CASCADE;

ALTER TABLE public.messages ADD CONSTRAINT fk_messages_reply_to 
  FOREIGN KEY (reply_to_message_id) REFERENCES public.messages(id);

ALTER TABLE public.message_attachments ADD CONSTRAINT fk_message_attachments_message 
  FOREIGN KEY (message_id) REFERENCES public.messages(id) ON DELETE CASCADE;

ALTER TABLE public.message_status ADD CONSTRAINT fk_message_status_message 
  FOREIGN KEY (message_id) REFERENCES public.messages(id) ON DELETE CASCADE;

ALTER TABLE public.video_calls ADD CONSTRAINT fk_video_calls_conversation 
  FOREIGN KEY (conversation_id) REFERENCES public.conversations(id) ON DELETE CASCADE;

ALTER TABLE public.chat_notifications ADD CONSTRAINT fk_chat_notifications_conversation 
  FOREIGN KEY (conversation_id) REFERENCES public.conversations(id) ON DELETE CASCADE;

ALTER TABLE public.chat_notifications ADD CONSTRAINT fk_chat_notifications_message 
  FOREIGN KEY (message_id) REFERENCES public.messages(id) ON DELETE CASCADE;

ALTER TABLE public.chat_notifications ADD CONSTRAINT fk_chat_notifications_video_call 
  FOREIGN KEY (video_call_id) REFERENCES public.video_calls(id) ON DELETE CASCADE;

-- Create triggers for updated_at columns
CREATE TRIGGER update_conversations_updated_at
  BEFORE UPDATE ON public.conversations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_messages_updated_at
  BEFORE UPDATE ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_video_calls_updated_at
  BEFORE UPDATE ON public.video_calls
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to update conversation last message
CREATE OR REPLACE FUNCTION public.update_conversation_last_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Update the conversation's last message info
  UPDATE public.conversations 
  SET 
    last_message_id = NEW.id,
    last_message_at = NEW.created_at,
    updated_at = now()
  WHERE id = NEW.conversation_id;
  
  RETURN NEW;
END;
$$;

-- Trigger to update conversation when new message is added
CREATE TRIGGER update_conversation_on_new_message
  AFTER INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION public.update_conversation_last_message();

-- Function to update unread counts
CREATE OR REPLACE FUNCTION public.update_unread_counts()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  conversation_record RECORD;
BEGIN
  -- Get conversation details
  SELECT participant_1_id, participant_2_id INTO conversation_record
  FROM public.conversations 
  WHERE id = NEW.conversation_id;
  
  -- Increment unread count for the other participant
  IF NEW.sender_id = conversation_record.participant_1_id THEN
    UPDATE public.conversations 
    SET participant_2_unread_count = participant_2_unread_count + 1
    WHERE id = NEW.conversation_id;
  ELSE
    UPDATE public.conversations 
    SET participant_1_unread_count = participant_1_unread_count + 1
    WHERE id = NEW.conversation_id;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger to update unread counts when new message is added
CREATE TRIGGER update_unread_counts_on_new_message
  AFTER INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION public.update_unread_counts();