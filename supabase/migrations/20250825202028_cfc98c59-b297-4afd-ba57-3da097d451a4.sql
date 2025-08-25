-- Create storage bucket for message attachments
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'attachments', 
  'attachments', 
  false, 
  52428800, -- 50MB limit
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
);

-- Create RLS policies for attachments bucket
CREATE POLICY "Users can upload their own attachments" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'attachments' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view attachments in their conversations" 
ON storage.objects 
FOR SELECT 
USING (
  bucket_id = 'attachments' 
  AND EXISTS (
    SELECT 1 FROM message_attachments ma
    JOIN messages m ON ma.message_id = m.id
    JOIN conversations c ON m.conversation_id = c.id
    WHERE ma.file_url LIKE '%' || name || '%'
    AND (c.participant_1_id = auth.uid() OR c.participant_2_id = auth.uid())
  )
);