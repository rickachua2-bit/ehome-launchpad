-- Create review incentives system tables

-- Review reward settings (admin configurable)
CREATE TABLE IF NOT EXISTS public.review_reward_settings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  reward_type text NOT NULL DEFAULT 'wallet_credit',
  reward_amount numeric NOT NULL DEFAULT 500,
  is_active boolean NOT NULL DEFAULT true,
  min_review_rating integer DEFAULT 1,
  max_rewards_per_user_per_month integer DEFAULT 10,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  created_by uuid REFERENCES auth.users(id)
);

-- Review rewards given to users
CREATE TABLE IF NOT EXISTS public.review_rewards (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id),
  review_id uuid NOT NULL, -- Links to inspection_reviews or agent_reviews
  review_type text NOT NULL, -- 'inspection', 'agent', 'property'
  transaction_id uuid, -- The original transaction that makes this eligible
  transaction_type text NOT NULL, -- 'inspection', 'rent', 'sale', 'service_apartment'
  reward_type text NOT NULL DEFAULT 'wallet_credit',
  reward_amount numeric NOT NULL,
  wallet_transaction_id uuid, -- Links to wallet transaction
  status text NOT NULL DEFAULT 'pending', -- 'pending', 'processed', 'failed'
  processed_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  metadata jsonb DEFAULT '{}'::jsonb,
  
  -- Ensure one reward per review
  UNIQUE(review_id, review_type),
  -- Ensure one reward per transaction (prevent gaming)
  UNIQUE(user_id, transaction_id, transaction_type)
);

-- Review reward analytics for admin
CREATE TABLE IF NOT EXISTS public.review_reward_analytics (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date date NOT NULL DEFAULT CURRENT_DATE,
  total_rewards_given integer NOT NULL DEFAULT 0,
  total_amount_spent numeric NOT NULL DEFAULT 0,
  total_reviews_incentivized integer NOT NULL DEFAULT 0,
  average_reward_amount numeric NOT NULL DEFAULT 0,
  top_reward_transaction_type text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  
  UNIQUE(date)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_review_rewards_user_id ON public.review_rewards(user_id);
CREATE INDEX IF NOT EXISTS idx_review_rewards_status ON public.review_rewards(status);
CREATE INDEX IF NOT EXISTS idx_review_rewards_created_at ON public.review_rewards(created_at);
CREATE INDEX IF NOT EXISTS idx_review_rewards_transaction ON public.review_rewards(transaction_id, transaction_type);

-- RLS Policies for review_reward_settings
ALTER TABLE public.review_reward_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Super admins can manage reward settings" ON public.review_reward_settings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'super_admin' 
      AND ur.is_active = true
    )
  );

CREATE POLICY "Everyone can view active reward settings" ON public.review_reward_settings
  FOR SELECT USING (is_active = true);

-- RLS Policies for review_rewards
ALTER TABLE public.review_rewards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own rewards" ON public.review_rewards
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "System can create rewards" ON public.review_rewards
  FOR INSERT WITH CHECK (true);

CREATE POLICY "System can update rewards" ON public.review_rewards
  FOR UPDATE USING (true);

CREATE POLICY "Super admins can view all rewards" ON public.review_rewards
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'super_admin' 
      AND ur.is_active = true
    )
  );

-- RLS Policies for review_reward_analytics
ALTER TABLE public.review_reward_analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Super admins can manage analytics" ON public.review_reward_analytics
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() 
      AND ur.role = 'super_admin' 
      AND ur.is_active = true
    )
  );

-- Insert default reward settings
INSERT INTO public.review_reward_settings (reward_type, reward_amount, is_active) 
VALUES ('wallet_credit', 500, true)
ON CONFLICT DO NOTHING;

-- Function to check if user is eligible for review reward
CREATE OR REPLACE FUNCTION public.check_review_reward_eligibility(
  p_user_id uuid,
  p_review_id uuid,
  p_review_type text,
  p_transaction_id uuid,
  p_transaction_type text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_result jsonb;
  v_existing_reward record;
  v_transaction_verified boolean := false;
  v_monthly_reward_count integer;
  v_settings record;
BEGIN
  -- Get current reward settings
  SELECT * INTO v_settings FROM public.review_reward_settings 
  WHERE is_active = true 
  ORDER BY created_at DESC 
  LIMIT 1;
  
  IF v_settings IS NULL THEN
    RETURN jsonb_build_object(
      'eligible', false,
      'reason', 'Reward system is currently disabled'
    );
  END IF;
  
  -- Check if reward already exists for this review
  SELECT * INTO v_existing_reward FROM public.review_rewards 
  WHERE review_id = p_review_id AND review_type = p_review_type;
  
  IF v_existing_reward IS NOT NULL THEN
    RETURN jsonb_build_object(
      'eligible', false,
      'reason', 'Reward already claimed for this review'
    );
  END IF;
  
  -- Check monthly reward limit
  SELECT COUNT(*) INTO v_monthly_reward_count 
  FROM public.review_rewards 
  WHERE user_id = p_user_id 
  AND created_at >= date_trunc('month', CURRENT_DATE);
  
  IF v_monthly_reward_count >= v_settings.max_rewards_per_user_per_month THEN
    RETURN jsonb_build_object(
      'eligible', false,
      'reason', 'Monthly reward limit reached'
    );
  END IF;
  
  -- Verify transaction based on type
  CASE p_transaction_type
    WHEN 'inspection' THEN
      SELECT EXISTS(
        SELECT 1 FROM public.inspection_bookings 
        WHERE id = p_transaction_id 
        AND user_id = p_user_id 
        AND booking_status = 'completed' 
        AND payment_status = 'paid'
      ) INTO v_transaction_verified;
      
    WHEN 'rent', 'sale', 'service_apartment' THEN
      -- Add verification for other transaction types when tables exist
      v_transaction_verified := true;
      
    ELSE
      v_transaction_verified := false;
  END CASE;
  
  IF NOT v_transaction_verified THEN
    RETURN jsonb_build_object(
      'eligible', false,
      'reason', 'Transaction not verified or not completed'
    );
  END IF;
  
  -- User is eligible
  RETURN jsonb_build_object(
    'eligible', true,
    'reward_amount', v_settings.reward_amount,
    'reward_type', v_settings.reward_type,
    'settings_id', v_settings.id
  );
END;
$$;

-- Function to process review reward
CREATE OR REPLACE FUNCTION public.process_review_reward(
  p_user_id uuid,
  p_review_id uuid,
  p_review_type text,
  p_transaction_id uuid,
  p_transaction_type text,
  p_review_rating integer DEFAULT 5
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_eligibility jsonb;
  v_reward_id uuid;
  v_wallet_transaction_id uuid;
  v_settings record;
BEGIN
  -- Check eligibility
  v_eligibility := public.check_review_reward_eligibility(
    p_user_id, p_review_id, p_review_type, p_transaction_id, p_transaction_type
  );
  
  IF NOT (v_eligibility->>'eligible')::boolean THEN
    RETURN jsonb_build_object(
      'success', false,
      'message', v_eligibility->>'reason'
    );
  END IF;
  
  -- Get settings
  SELECT * INTO v_settings FROM public.review_reward_settings 
  WHERE is_active = true 
  ORDER BY created_at DESC 
  LIMIT 1;
  
  -- Check minimum rating requirement
  IF p_review_rating < v_settings.min_review_rating THEN
    RETURN jsonb_build_object(
      'success', false,
      'message', 'Review rating does not meet minimum requirement for reward'
    );
  END IF;
  
  -- Create reward record
  INSERT INTO public.review_rewards (
    user_id, review_id, review_type, transaction_id, transaction_type,
    reward_type, reward_amount, status
  ) VALUES (
    p_user_id, p_review_id, p_review_type, p_transaction_id, p_transaction_type,
    v_settings.reward_type, v_settings.reward_amount, 'processed'
  ) RETURNING id INTO v_reward_id;
  
  -- For now, mark as processed (wallet integration would happen here)
  UPDATE public.review_rewards 
  SET processed_at = now(), status = 'processed'
  WHERE id = v_reward_id;
  
  -- Update daily analytics
  INSERT INTO public.review_reward_analytics (
    date, total_rewards_given, total_amount_spent, total_reviews_incentivized,
    average_reward_amount, top_reward_transaction_type
  ) VALUES (
    CURRENT_DATE, 1, v_settings.reward_amount, 1,
    v_settings.reward_amount, p_transaction_type
  )
  ON CONFLICT (date) DO UPDATE SET
    total_rewards_given = review_reward_analytics.total_rewards_given + 1,
    total_amount_spent = review_reward_analytics.total_amount_spent + v_settings.reward_amount,
    total_reviews_incentivized = review_reward_analytics.total_reviews_incentivized + 1,
    average_reward_amount = (review_reward_analytics.total_amount_spent + v_settings.reward_amount) / 
                          (review_reward_analytics.total_rewards_given + 1),
    updated_at = now();
  
  RETURN jsonb_build_object(
    'success', true,
    'reward_id', v_reward_id,
    'reward_amount', v_settings.reward_amount,
    'message', 'Reward processed successfully'
  );
END;
$$;