-- Create function to notify agent when they receive a message
CREATE OR REPLACE FUNCTION notify_agent_on_new_message()
RETURNS TRIGGER AS $$
DECLARE
  recipient_id UUID;
  recipient_role TEXT;
  sender_name TEXT;
  conversation RECORD;
BEGIN
  -- Get conversation details
  SELECT * INTO conversation
  FROM public.conversations
  WHERE id = NEW.conversation_id;
  
  IF conversation IS NULL THEN
    RETURN NEW;
  END IF;
  
  -- Determine who is the recipient (the one who didn't send the message)
  IF NEW.sender_id = conversation.participant_1_id THEN
    recipient_id := conversation.participant_2_id;
  ELSE
    recipient_id := conversation.participant_1_id;
  END IF;
  
  -- Check if recipient is an agent or developer
  SELECT role INTO recipient_role
  FROM public.users
  WHERE id = recipient_id;
  
  -- Only notify agents and developers
  IF recipient_role NOT IN ('agent', 'developer') THEN
    RETURN NEW;
  END IF;
  
  -- Get sender name
  SELECT name INTO sender_name
  FROM public.users
  WHERE id = NEW.sender_id;
  
  -- Call notification edge function in background (using pg_net if available)
  BEGIN
    PERFORM net.http_post(
      url := 'https://nkqqwzehyakeegrockyt.supabase.co/functions/v1/agent-message-notification',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5rcXF3emVoeWFrZWVncm9ja3l0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU4OTA0NzAsImV4cCI6MjA3MTQ2NjQ3MH0.b8tVIgcKCoijgO3FYelJc6XxHdOneehvuoXg5axXR_k'
      ),
      body := jsonb_build_object(
        'agent_id', recipient_id,
        'sender_name', sender_name,
        'message_preview', COALESCE(NEW.content, 'New message'),
        'conversation_id', NEW.conversation_id
      )
    );
  EXCEPTION WHEN others THEN
    -- Log error but don't fail the message insert
    RAISE WARNING 'Failed to send message notification: %', SQLERRM;
  END;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger on messages table
DROP TRIGGER IF EXISTS trigger_notify_agent_on_message ON public.messages;
CREATE TRIGGER trigger_notify_agent_on_message
  AFTER INSERT ON public.messages
  FOR EACH ROW
  WHEN (NEW.is_deleted IS NOT TRUE)
  EXECUTE FUNCTION notify_agent_on_new_message();

-- Add index for better performance
CREATE INDEX IF NOT EXISTS idx_messages_conversation_sender ON public.messages(conversation_id, sender_id, created_at DESC);