-- Create inspection reviews table for rating system
CREATE TABLE public.inspection_reviews (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  inspection_booking_id uuid NOT NULL,
  reviewer_id uuid NOT NULL,
  agent_id uuid NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text text,
  response_time_rating integer CHECK (response_time_rating >= 1 AND response_time_rating <= 5),
  professionalism_rating integer CHECK (professionalism_rating >= 1 AND professionalism_rating <= 5),
  punctuality_rating integer CHECK (punctuality_rating >= 1 AND punctuality_rating <= 5),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.inspection_reviews ENABLE ROW LEVEL SECURITY;

-- Create policies for inspection reviews
CREATE POLICY "Users can create reviews for their inspections" 
ON public.inspection_reviews 
FOR INSERT 
WITH CHECK (
  reviewer_id = auth.uid() AND 
  EXISTS (
    SELECT 1 FROM public.inspection_bookings ib 
    WHERE ib.id = inspection_reviews.inspection_booking_id 
    AND ib.user_id = auth.uid()
    AND ib.booking_status = 'completed'
  )
);

CREATE POLICY "Everyone can view reviews" 
ON public.inspection_reviews 
FOR SELECT 
USING (true);

CREATE POLICY "Users can update their own reviews" 
ON public.inspection_reviews 
FOR UPDATE 
USING (reviewer_id = auth.uid());

-- Create agent performance metrics table
CREATE TABLE public.agent_performance_metrics (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_id uuid NOT NULL UNIQUE,
  total_reviews integer DEFAULT 0,
  average_rating numeric(3,2) DEFAULT 0.0,
  total_inspections integer DEFAULT 0,
  completed_inspections integer DEFAULT 0,
  cancelled_inspections integer DEFAULT 0,
  no_show_count integer DEFAULT 0,
  response_rate numeric(5,2) DEFAULT 100.0,
  last_updated_properties integer DEFAULT 0,
  subscription_tier text DEFAULT 'basic',
  penalty_points integer DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.agent_performance_metrics ENABLE ROW LEVEL SECURITY;

-- Create policies for agent performance metrics
CREATE POLICY "Everyone can view performance metrics" 
ON public.agent_performance_metrics 
FOR SELECT 
USING (true);

CREATE POLICY "System can manage performance metrics" 
ON public.agent_performance_metrics 
FOR ALL 
USING (true)
WITH CHECK (true);

-- Create agent badge notifications table
CREATE TABLE public.agent_badge_notifications (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_id uuid NOT NULL,
  notification_type text NOT NULL, -- 'badge_upgrade', 'badge_downgrade', 'warning', 'congratulations'
  title text NOT NULL,
  message text NOT NULL,
  previous_badge text,
  new_badge text,
  is_read boolean DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.agent_badge_notifications ENABLE ROW LEVEL SECURITY;

-- Create policies for badge notifications
CREATE POLICY "Agents can view their own notifications" 
ON public.agent_badge_notifications 
FOR SELECT 
USING (agent_id = auth.uid());

CREATE POLICY "Agents can update their own notifications" 
ON public.agent_badge_notifications 
FOR UPDATE 
USING (agent_id = auth.uid());

CREATE POLICY "System can create notifications" 
ON public.agent_badge_notifications 
FOR INSERT 
WITH CHECK (true);

-- Create function to update agent performance metrics after review
CREATE OR REPLACE FUNCTION public.update_agent_performance_after_review()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  -- Update agent performance metrics
  INSERT INTO public.agent_performance_metrics (agent_id)
  VALUES (NEW.agent_id)
  ON CONFLICT (agent_id) DO NOTHING;
  
  -- Recalculate metrics
  UPDATE public.agent_performance_metrics 
  SET 
    total_reviews = (
      SELECT COUNT(*) FROM public.inspection_reviews 
      WHERE agent_id = NEW.agent_id
    ),
    average_rating = (
      SELECT ROUND(AVG(rating)::numeric, 2) FROM public.inspection_reviews 
      WHERE agent_id = NEW.agent_id
    ),
    updated_at = now()
  WHERE agent_id = NEW.agent_id;
  
  RETURN NEW;
END;
$function$;

-- Create trigger for performance update
CREATE TRIGGER update_performance_after_review
  AFTER INSERT ON public.inspection_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.update_agent_performance_after_review();

-- Create function to recalculate agent trust score with reviews
CREATE OR REPLACE FUNCTION public.recalculate_agent_trust_with_reviews(target_agent_id uuid)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  base_score NUMERIC := 100.0;
  penalty_score NUMERIC := 0.0;
  bonus_score NUMERIC := 0.0;
  review_score NUMERIC := 0.0;
  trust_data RECORD;
  performance_data RECORD;
BEGIN
  -- Get current trust data
  SELECT * INTO trust_data 
  FROM public.agent_trust_ratings 
  WHERE agent_id = target_agent_id;
  
  -- Get performance data
  SELECT * INTO performance_data 
  FROM public.agent_performance_metrics 
  WHERE agent_id = target_agent_id;
  
  IF trust_data IS NULL THEN
    -- Create initial trust rating
    INSERT INTO public.agent_trust_ratings (agent_id) 
    VALUES (target_agent_id);
    RETURN base_score;
  END IF;
  
  -- Calculate penalties (max 50 points deduction)
  IF trust_data.total_properties > 0 THEN
    penalty_score := LEAST(50.0, 
      (trust_data.missed_updates * 10.0) +
      (trust_data.late_updates * 2.0) +
      (trust_data.user_reports_valid * 5.0) +
      (COALESCE(performance_data.no_show_count, 0) * 8.0) +
      (COALESCE(performance_data.penalty_points, 0) * 2.0)
    );
  END IF;
  
  -- Calculate bonuses (max 30 points addition)
  IF trust_data.total_properties >= 5 THEN
    bonus_score := LEAST(30.0,
      (trust_data.timely_updates * 0.5) +
      (trust_data.user_reports_resolved * 2.0) +
      (COALESCE(performance_data.completed_inspections, 0) * 0.2)
    );
  END IF;
  
  -- Calculate review-based score (max 20 points addition)
  IF performance_data IS NOT NULL AND performance_data.total_reviews > 0 THEN
    review_score := LEAST(20.0, (performance_data.average_rating - 3.0) * 10.0);
  END IF;
  
  RETURN GREATEST(0.0, LEAST(100.0, base_score - penalty_score + bonus_score + review_score));
END;
$function$;

-- Update badge determination function with review metrics
CREATE OR REPLACE FUNCTION public.update_agent_trust_badge_with_reviews(target_agent_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  current_score NUMERIC;
  new_badge TEXT;
  old_badge TEXT;
  trust_data RECORD;
  performance_data RECORD;
BEGIN
  -- Get trust data
  SELECT * INTO trust_data 
  FROM public.agent_trust_ratings 
  WHERE agent_id = target_agent_id;
  
  -- Get performance data
  SELECT * INTO performance_data 
  FROM public.agent_performance_metrics 
  WHERE agent_id = target_agent_id;
  
  IF trust_data IS NULL THEN
    RETURN 'new';
  END IF;
  
  current_score := public.recalculate_agent_trust_with_reviews(target_agent_id);
  old_badge := trust_data.badge_level;
  
  -- Determine badge based on score, activity, and reviews
  IF current_score >= 95.0 AND trust_data.total_properties >= 50 
     AND COALESCE(performance_data.average_rating, 0) >= 4.5 
     AND COALESCE(performance_data.total_reviews, 0) >= 20
     AND COALESCE(performance_data.subscription_tier, 'basic') = 'premium' THEN
    new_badge := 'trusted';
  ELSIF current_score >= 90.0 AND trust_data.total_properties >= 30 
        AND COALESCE(performance_data.average_rating, 0) >= 4.2
        AND COALESCE(performance_data.subscription_tier, 'basic') = 'premium' THEN
    new_badge := 'platinum';
  ELSIF current_score >= 85.0 AND trust_data.total_properties >= 20 
        AND COALESCE(performance_data.average_rating, 0) >= 4.0 THEN
    new_badge := 'gold';
  ELSIF current_score >= 80.0 AND trust_data.total_properties >= 10 
        AND COALESCE(performance_data.completed_inspections, 0) >= 10 THEN
    new_badge := 'silver';
  ELSIF current_score >= 70.0 AND trust_data.total_properties >= 5 THEN
    new_badge := 'bronze';
  ELSE
    new_badge := 'new';
  END IF;
  
  -- Update badge and score if changed
  UPDATE public.agent_trust_ratings 
  SET 
    badge_level = new_badge,
    trust_score = current_score,
    badge_earned_at = CASE WHEN new_badge != 'new' AND new_badge != old_badge THEN now() ELSE badge_earned_at END,
    updated_at = now()
  WHERE agent_id = target_agent_id;
  
  -- Create notification if badge changed
  IF old_badge IS DISTINCT FROM new_badge THEN
    INSERT INTO public.agent_badge_notifications (
      agent_id,
      notification_type,
      title,
      message,
      previous_badge,
      new_badge
    ) VALUES (
      target_agent_id,
      CASE 
        WHEN new_badge > old_badge THEN 'badge_upgrade'
        WHEN new_badge < old_badge THEN 'badge_downgrade'
        ELSE 'badge_change'
      END,
      CASE 
        WHEN new_badge > old_badge THEN 'Congratulations! Badge Upgraded'
        WHEN new_badge < old_badge THEN 'Badge Level Reduced'
        ELSE 'Badge Updated'
      END,
      CASE 
        WHEN new_badge > old_badge THEN 'You have earned a ' || UPPER(new_badge) || ' badge! Keep up the excellent work.'
        WHEN new_badge < old_badge THEN 'Your badge has been reduced to ' || UPPER(new_badge) || ' due to performance issues. Please improve your service quality.'
        ELSE 'Your badge level has been updated to ' || UPPER(new_badge) || '.'
      END,
      old_badge,
      new_badge
    );
  END IF;
  
  RETURN new_badge;
END;
$function$;