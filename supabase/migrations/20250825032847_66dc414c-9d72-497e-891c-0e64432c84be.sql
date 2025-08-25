-- Extend legal services with request tracking, file management and history

-- Update legal_services_requests table if needed
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'legal_services_requests' AND column_name = 'request_reference') THEN
    ALTER TABLE public.legal_services_requests 
    ADD COLUMN request_reference TEXT UNIQUE DEFAULT 'LSR' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'legal_services_requests' AND column_name = 'total_amount') THEN
    ALTER TABLE public.legal_services_requests 
    ADD COLUMN total_amount DECIMAL(15,2) DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'legal_services_requests' AND column_name = 'payment_status') THEN
    ALTER TABLE public.legal_services_requests 
    ADD COLUMN payment_status TEXT DEFAULT 'pending';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'legal_services_requests' AND column_name = 'payment_reference') THEN
    ALTER TABLE public.legal_services_requests 
    ADD COLUMN payment_reference TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'legal_services_requests' AND column_name = 'completion_notes') THEN
    ALTER TABLE public.legal_services_requests 
    ADD COLUMN completion_notes TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'legal_services_requests' AND column_name = 'completed_at') THEN
    ALTER TABLE public.legal_services_requests 
    ADD COLUMN completed_at TIMESTAMPTZ;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'legal_services_requests' AND column_name = 'delivery_method') THEN
    ALTER TABLE public.legal_services_requests 
    ADD COLUMN delivery_method TEXT DEFAULT 'digital';
  END IF;
END $$;

-- Create legal service files table for document management
CREATE TABLE IF NOT EXISTS public.legal_service_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES public.legal_services_requests(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_type TEXT NOT NULL, -- 'input_document', 'verification_result', 'prepared_document', 'receipt'
  file_category TEXT NOT NULL, -- 'verification', 'preparation', 'receipt', 'supporting'
  file_size_bytes BIGINT,
  mime_type TEXT,
  upload_source TEXT DEFAULT 'user', -- 'user', 'admin', 'system'
  uploaded_by UUID,
  is_final_output BOOLEAN DEFAULT false,
  download_count INTEGER DEFAULT 0,
  expires_at TIMESTAMPTZ, -- For secure downloads
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_legal_service_files_request_id ON public.legal_service_files(request_id);
CREATE INDEX IF NOT EXISTS idx_legal_service_files_type ON public.legal_service_files(file_type);
CREATE INDEX IF NOT EXISTS idx_legal_service_files_uploaded_by ON public.legal_service_files(uploaded_by);

-- Enable RLS on legal service files
ALTER TABLE public.legal_service_files ENABLE ROW LEVEL SECURITY;

-- Create policies for legal service files
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'legal_service_files' AND policyname = 'Users can view files for their requests') THEN
        CREATE POLICY "Users can view files for their requests"
          ON public.legal_service_files
          FOR SELECT
          USING (EXISTS (
            SELECT 1 FROM public.legal_services_requests lsr
            WHERE lsr.id = legal_service_files.request_id
              AND lsr.user_id = auth.uid()
          ));
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'legal_service_files' AND policyname = 'Users can upload files for their requests') THEN
        CREATE POLICY "Users can upload files for their requests"
          ON public.legal_service_files
          FOR INSERT
          WITH CHECK (EXISTS (
            SELECT 1 FROM public.legal_services_requests lsr
            WHERE lsr.id = legal_service_files.request_id
              AND lsr.user_id = auth.uid()
          ) AND upload_source = 'user');
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'legal_service_files' AND policyname = 'Admins can manage all legal files') THEN
        CREATE POLICY "Admins can manage all legal files"
          ON public.legal_service_files
          FOR ALL
          USING (EXISTS (
            SELECT 1 FROM public.user_roles ur
            WHERE ur.user_id = auth.uid()
              AND ur.role IN ('super_admin', 'admin')
              AND ur.is_active = true
          ));
    END IF;
END $$;

-- Create legal service notifications table
CREATE TABLE IF NOT EXISTS public.legal_service_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  request_id UUID NOT NULL REFERENCES public.legal_services_requests(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL, -- 'status_update', 'document_ready', 'payment_required', 'completed'
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create index for notifications
CREATE INDEX IF NOT EXISTS idx_legal_service_notifications_user_id ON public.legal_service_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_legal_service_notifications_request_id ON public.legal_service_notifications(request_id);

-- Enable RLS on notifications
ALTER TABLE public.legal_service_notifications ENABLE ROW LEVEL SECURITY;

-- Create policies for notifications
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'legal_service_notifications' AND policyname = 'Users can view their own notifications') THEN
        CREATE POLICY "Users can view their own notifications"
          ON public.legal_service_notifications
          FOR SELECT
          USING (user_id = auth.uid());
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'legal_service_notifications' AND policyname = 'Users can update their own notifications') THEN
        CREATE POLICY "Users can update their own notifications"
          ON public.legal_service_notifications
          FOR UPDATE
          USING (user_id = auth.uid());
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'legal_service_notifications' AND policyname = 'System can create notifications') THEN
        CREATE POLICY "System can create notifications"
          ON public.legal_service_notifications
          FOR INSERT
          WITH CHECK (true);
    END IF;
END $$;

-- Create storage bucket for legal documents if not exists
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
SELECT 'legal-documents', 'legal-documents', false, 52428800, ARRAY['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png']
WHERE NOT EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'legal-documents');

-- Create function to generate secure download URLs
CREATE OR REPLACE FUNCTION public.generate_secure_download_url(
  file_id UUID,
  expires_in_minutes INTEGER DEFAULT 10
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  file_record RECORD;
  download_token TEXT;
  expires_at TIMESTAMPTZ;
BEGIN
  -- Get file record and verify access
  SELECT lsf.*, lsr.user_id INTO file_record
  FROM public.legal_service_files lsf
  JOIN public.legal_services_requests lsr ON lsr.id = lsf.request_id
  WHERE lsf.id = file_id;
  
  IF file_record IS NULL THEN
    RAISE EXCEPTION 'File not found';
  END IF;
  
  -- Check if user has access
  IF file_record.user_id != auth.uid() AND NOT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role IN ('super_admin', 'admin')
      AND ur.is_active = true
  ) THEN
    RAISE EXCEPTION 'Access denied';
  END IF;
  
  -- Generate download token and set expiry
  download_token := encode(gen_random_bytes(32), 'hex');
  expires_at := now() + (expires_in_minutes || ' minutes')::INTERVAL;
  
  -- Update file record with download info
  UPDATE public.legal_service_files 
  SET 
    expires_at = expires_at,
    download_count = download_count + 1,
    updated_at = now()
  WHERE id = file_id;
  
  -- Return secure download URL (this would be processed by an edge function)
  RETURN format('/api/legal/download/%s?token=%s', file_id, download_token);
END;
$$;

-- Create function to update request status with notifications
CREATE OR REPLACE FUNCTION public.update_legal_request_status(
  request_id UUID,
  new_status TEXT,
  admin_notes TEXT DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  request_record RECORD;
  status_message TEXT;
  notification_title TEXT;
BEGIN
  -- Verify admin access
  IF NOT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role IN ('super_admin', 'admin')
      AND ur.is_active = true
  ) THEN
    RAISE EXCEPTION 'Only admins can update request status';
  END IF;
  
  -- Get request details
  SELECT * INTO request_record
  FROM public.legal_services_requests
  WHERE id = request_id;
  
  IF request_record IS NULL THEN
    RAISE EXCEPTION 'Request not found';
  END IF;
  
  -- Update request status
  UPDATE public.legal_services_requests
  SET 
    status = new_status,
    updated_at = now(),
    completion_notes = CASE WHEN new_status = 'completed' THEN COALESCE(admin_notes, completion_notes) ELSE completion_notes END,
    completed_at = CASE WHEN new_status = 'completed' THEN now() ELSE completed_at END
  WHERE id = request_id;
  
  -- Prepare notification content
  CASE new_status
    WHEN 'in_review' THEN
      notification_title := 'Request Under Review';
      status_message := 'Your legal service request is now being reviewed by our legal team.';
    WHEN 'in_progress' THEN
      notification_title := 'Work In Progress';
      status_message := 'Our lawyers have started working on your request.';
    WHEN 'completed' THEN
      notification_title := 'Request Completed';
      status_message := 'Your legal service request has been completed. Download your documents from Legal History.';
    WHEN 'delivered' THEN
      notification_title := 'Documents Delivered';
      status_message := 'Your legal documents have been delivered and are ready for download.';
    ELSE
      notification_title := 'Status Update';
      status_message := format('Your legal service request status has been updated to: %s', new_status);
  END CASE;
  
  -- Create notification
  INSERT INTO public.legal_service_notifications (
    user_id,
    request_id,
    notification_type,
    title,
    message,
    metadata
  ) VALUES (
    request_record.user_id,
    request_id,
    'status_update',
    notification_title,
    status_message,
    jsonb_build_object(
      'previous_status', request_record.status,
      'new_status', new_status,
      'admin_notes', admin_notes
    )
  );
  
  RETURN true;
END;
$$;