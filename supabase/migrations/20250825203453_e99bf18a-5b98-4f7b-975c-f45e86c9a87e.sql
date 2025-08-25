-- Create agent reviews table
CREATE TABLE public.agent_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_id UUID NOT NULL,
  reviewer_id UUID NOT NULL,
  property_id UUID,
  transaction_id UUID,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('inspection', 'rent', 'sale', 'rent_to_own')),
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  is_flagged BOOLEAN NOT NULL DEFAULT false,
  is_approved BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create review replies table for agent responses
CREATE TABLE public.review_replies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  review_id UUID NOT NULL REFERENCES public.agent_reviews(id) ON DELETE CASCADE,
  agent_id UUID NOT NULL,
  reply_text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create review reports table for moderation
CREATE TABLE public.review_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  review_id UUID NOT NULL REFERENCES public.agent_reviews(id) ON DELETE CASCADE,
  reporter_id UUID NOT NULL,
  report_reason TEXT NOT NULL,
  report_details TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved', 'dismissed')),
  reviewed_by UUID,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create review notifications table
CREATE TABLE public.review_notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  recipient_id UUID NOT NULL,
  review_id UUID REFERENCES public.agent_reviews(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL CHECK (notification_type IN ('new_review', 'review_reply', 'review_flagged', 'review_approved')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add indexes for performance
CREATE INDEX idx_agent_reviews_agent_id ON public.agent_reviews(agent_id);
CREATE INDEX idx_agent_reviews_reviewer_id ON public.agent_reviews(reviewer_id);
CREATE INDEX idx_agent_reviews_property_id ON public.agent_reviews(property_id);
CREATE INDEX idx_agent_reviews_rating ON public.agent_reviews(rating);
CREATE INDEX idx_agent_reviews_created_at ON public.agent_reviews(created_at);
CREATE INDEX idx_review_replies_review_id ON public.review_replies(review_id);
CREATE INDEX idx_review_reports_review_id ON public.review_reports(review_id);

-- Enable RLS
ALTER TABLE public.agent_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for agent_reviews
CREATE POLICY "Anyone can view approved reviews" ON public.agent_reviews
FOR SELECT USING (is_approved = true AND is_flagged = false);

CREATE POLICY "Users can create reviews for completed transactions" ON public.agent_reviews
FOR INSERT WITH CHECK (
  reviewer_id = auth.uid() AND
  (
    -- Verified inspection booking
    EXISTS (
      SELECT 1 FROM public.inspection_bookings ib
      WHERE ib.id::text = transaction_id::text
      AND ib.customer_id = auth.uid()
      AND ib.booking_status = 'completed'
      AND ib.payment_status = 'paid'
    )
    OR
    -- Completed property transaction (this would need to be expanded based on your transaction tables)
    transaction_type IN ('rent', 'sale', 'rent_to_own')
  )
);

CREATE POLICY "Users can update their own reviews" ON public.agent_reviews
FOR UPDATE USING (reviewer_id = auth.uid());

CREATE POLICY "Super admins can manage all reviews" ON public.agent_reviews
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
    AND ur.role = 'super_admin'
    AND ur.is_active = true
  )
);

-- RLS Policies for review_replies
CREATE POLICY "Anyone can view replies to approved reviews" ON public.review_replies
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.agent_reviews ar
    WHERE ar.id = review_replies.review_id
    AND ar.is_approved = true
    AND ar.is_flagged = false
  )
);

CREATE POLICY "Agents can reply to their own reviews" ON public.review_replies
FOR INSERT WITH CHECK (
  agent_id = auth.uid() AND
  EXISTS (
    SELECT 1 FROM public.agent_reviews ar
    WHERE ar.id = review_replies.review_id
    AND ar.agent_id = auth.uid()
  )
);

CREATE POLICY "Agents can update their own replies" ON public.review_replies
FOR UPDATE USING (agent_id = auth.uid());

-- RLS Policies for review_reports
CREATE POLICY "Users can create reports" ON public.review_reports
FOR INSERT WITH CHECK (reporter_id = auth.uid());

CREATE POLICY "Super admins can manage reports" ON public.review_reports
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
    AND ur.role = 'super_admin'
    AND ur.is_active = true
  )
);

-- RLS Policies for review_notifications
CREATE POLICY "Users can view their own notifications" ON public.review_notifications
FOR SELECT USING (recipient_id = auth.uid());

CREATE POLICY "Users can update their own notifications" ON public.review_notifications
FOR UPDATE USING (recipient_id = auth.uid());

CREATE POLICY "System can create notifications" ON public.review_notifications
FOR INSERT WITH CHECK (true);

-- Function to calculate agent rating statistics
CREATE OR REPLACE FUNCTION public.calculate_agent_rating_stats(target_agent_id UUID)
RETURNS TABLE(
  average_rating NUMERIC,
  total_reviews INTEGER,
  rating_breakdown JSONB
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  rating_stats RECORD;
BEGIN
  -- Calculate basic stats
  SELECT 
    ROUND(AVG(rating)::numeric, 2) as avg_rating,
    COUNT(*)::INTEGER as total_count
  INTO rating_stats
  FROM public.agent_reviews
  WHERE agent_id = target_agent_id
  AND is_approved = true
  AND is_flagged = false;

  -- Calculate rating breakdown
  RETURN QUERY
  SELECT 
    COALESCE(rating_stats.avg_rating, 0.0),
    COALESCE(rating_stats.total_count, 0),
    COALESCE(
      (
        SELECT jsonb_object_agg(rating::text, count)
        FROM (
          SELECT rating, COUNT(*)::INTEGER as count
          FROM public.agent_reviews
          WHERE agent_id = target_agent_id
          AND is_approved = true
          AND is_flagged = false
          GROUP BY rating
          ORDER BY rating DESC
        ) breakdown
      ),
      '{}'::jsonb
    );
END;
$$;

-- Function to verify review eligibility
CREATE OR REPLACE FUNCTION public.can_user_review_agent(
  user_id UUID,
  target_agent_id UUID,
  target_property_id UUID DEFAULT NULL
)
RETURNS TABLE(
  can_review BOOLEAN,
  transaction_type TEXT,
  transaction_id UUID,
  reason TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Check for completed inspection bookings
  IF EXISTS (
    SELECT 1 FROM public.inspection_bookings ib
    WHERE ib.customer_id = user_id
    AND ib.agent_id = target_agent_id
    AND (target_property_id IS NULL OR ib.property_id = target_property_id)
    AND ib.booking_status = 'completed'
    AND ib.payment_status = 'paid'
    AND NOT EXISTS (
      SELECT 1 FROM public.agent_reviews ar
      WHERE ar.reviewer_id = user_id
      AND ar.agent_id = target_agent_id
      AND ar.transaction_id = ib.id
    )
  ) THEN
    SELECT true, 'inspection'::TEXT, ib.id, 'Completed inspection booking'::TEXT
    INTO can_review, transaction_type, transaction_id, reason
    FROM public.inspection_bookings ib
    WHERE ib.customer_id = user_id
    AND ib.agent_id = target_agent_id
    AND (target_property_id IS NULL OR ib.property_id = target_property_id)
    AND ib.booking_status = 'completed'
    AND ib.payment_status = 'paid'
    AND NOT EXISTS (
      SELECT 1 FROM public.agent_reviews ar
      WHERE ar.reviewer_id = user_id
      AND ar.agent_id = target_agent_id
      AND ar.transaction_id = ib.id
    )
    ORDER BY ib.scheduled_date DESC
    LIMIT 1;
    
    RETURN NEXT;
    RETURN;
  END IF;

  -- No eligible transactions found
  RETURN QUERY SELECT false, ''::TEXT, NULL::UUID, 'No completed transactions found'::TEXT;
END;
$$;

-- Trigger to create notifications when reviews are created
CREATE OR REPLACE FUNCTION public.create_review_notification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Notify agent of new review
  INSERT INTO public.review_notifications (
    recipient_id,
    review_id,
    notification_type,
    title,
    message
  ) VALUES (
    NEW.agent_id,
    NEW.id,
    'new_review',
    'New Review Received',
    'You received a new ' || NEW.rating || '-star review from a client.'
  );
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER review_notification_trigger
  AFTER INSERT ON public.agent_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.create_review_notification();

-- Trigger to create notifications when agents reply to reviews
CREATE OR REPLACE FUNCTION public.create_reply_notification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  reviewer_id UUID;
BEGIN
  -- Get the reviewer ID from the original review
  SELECT ar.reviewer_id INTO reviewer_id
  FROM public.agent_reviews ar
  WHERE ar.id = NEW.review_id;
  
  -- Notify reviewer of agent reply
  INSERT INTO public.review_notifications (
    recipient_id,
    review_id,
    notification_type,
    title,
    message
  ) VALUES (
    reviewer_id,
    NEW.review_id,
    'review_reply',
    'Agent Replied to Your Review',
    'The agent has responded to your review.'
  );
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER reply_notification_trigger
  AFTER INSERT ON public.review_replies
  FOR EACH ROW
  EXECUTE FUNCTION public.create_reply_notification();