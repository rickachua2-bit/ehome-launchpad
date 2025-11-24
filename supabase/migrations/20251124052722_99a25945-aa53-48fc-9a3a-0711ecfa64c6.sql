-- Phase 1: Quick Wins Database Changes

-- 1. Insurance Statistics Table (for transparency dashboard)
CREATE TABLE IF NOT EXISTS public.insurance_statistics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stat_date DATE NOT NULL UNIQUE,
  total_policies_sold INTEGER DEFAULT 0,
  total_claims_paid DECIMAL(15,2) DEFAULT 0,
  claims_approved_count INTEGER DEFAULT 0,
  claims_pending_count INTEGER DEFAULT 0,
  total_premium_collected DECIMAL(15,2) DEFAULT 0,
  active_users_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 2. Insurance Referrals Table
CREATE TABLE IF NOT EXISTS public.insurance_referrals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  referrer_user_id UUID NOT NULL,
  referred_user_id UUID,
  referral_code TEXT NOT NULL UNIQUE,
  policy_id UUID,
  reward_amount DECIMAL(10,2) DEFAULT 500,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'expired')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_insurance_referrals_referrer ON public.insurance_referrals(referrer_user_id);
CREATE INDEX idx_insurance_referrals_code ON public.insurance_referrals(referral_code);

-- 3. Insurance Testimonials Table
CREATE TABLE IF NOT EXISTS public.insurance_testimonials (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  policy_id UUID,
  claim_id UUID,
  testimonial_text TEXT NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  user_name TEXT,
  user_photo_url TEXT,
  location TEXT,
  is_verified BOOLEAN DEFAULT false,
  is_approved BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_insurance_testimonials_approved ON public.insurance_testimonials(is_approved) WHERE is_approved = true;

-- 4. Insurance Bundles Table
CREATE TABLE IF NOT EXISTS public.insurance_bundles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  bundle_name TEXT NOT NULL,
  description TEXT,
  included_plan_ids UUID[] NOT NULL,
  discount_percentage DECIMAL(5,2) DEFAULT 0,
  bundle_price DECIMAL(10,2),
  is_active BOOLEAN DEFAULT true,
  is_popular BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 5. Insurance Agent Commissions Table
CREATE TABLE IF NOT EXISTS public.insurance_agent_commissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_id UUID NOT NULL,
  policy_id UUID NOT NULL,
  commission_rate DECIMAL(5,2) DEFAULT 10,
  commission_amount DECIMAL(10,2) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid')),
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_insurance_agent_commissions_agent ON public.insurance_agent_commissions(agent_id);

-- 6. Update user_insurance_policies table (add new columns)
ALTER TABLE public.user_insurance_policies
ADD COLUMN IF NOT EXISTS payment_frequency TEXT DEFAULT 'monthly' CHECK (payment_frequency IN ('daily', 'weekly', 'biweekly', 'monthly', 'annual')),
ADD COLUMN IF NOT EXISTS next_payment_date TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS grace_period_days INTEGER DEFAULT 7,
ADD COLUMN IF NOT EXISTS auto_renewal BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS bundle_id UUID REFERENCES public.insurance_bundles(id),
ADD COLUMN IF NOT EXISTS referral_code TEXT REFERENCES public.insurance_referrals(referral_code),
ADD COLUMN IF NOT EXISTS daily_premium DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS weekly_premium DECIMAL(10,2);

-- 7. Update insurance_claims table
ALTER TABLE public.insurance_claims
ADD COLUMN IF NOT EXISTS is_fast_track BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS sla_due_date TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS adjuster_id UUID,
ADD COLUMN IF NOT EXISTS estimated_resolution_date DATE;

-- 8. Update insurance_plans table
ALTER TABLE public.insurance_plans
ADD COLUMN IF NOT EXISTS is_micro_insurance BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS quick_purchase_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS daily_premium DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS weekly_premium DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS is_popular BOOLEAN DEFAULT false;

-- 9. Update insurance_providers table
ALTER TABLE public.insurance_providers
ADD COLUMN IF NOT EXISTS naicom_license_number TEXT,
ADD COLUMN IF NOT EXISTS naicom_license_url TEXT,
ADD COLUMN IF NOT EXISTS license_verified_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS claims_speed_days INTEGER DEFAULT 7,
ADD COLUMN IF NOT EXISTS claims_approval_rate DECIMAL(5,2) DEFAULT 85;

-- Enable RLS on new tables
ALTER TABLE public.insurance_statistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insurance_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insurance_testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insurance_bundles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insurance_agent_commissions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for insurance_statistics (public read)
CREATE POLICY "Anyone can view insurance statistics"
ON public.insurance_statistics FOR SELECT
USING (true);

-- RLS Policies for insurance_referrals
CREATE POLICY "Users can view their own referrals"
ON public.insurance_referrals FOR SELECT
USING (auth.uid() = referrer_user_id OR auth.uid() = referred_user_id);

CREATE POLICY "Users can create referrals"
ON public.insurance_referrals FOR INSERT
WITH CHECK (auth.uid() = referrer_user_id);

-- RLS Policies for insurance_testimonials (public read for approved)
CREATE POLICY "Anyone can view approved testimonials"
ON public.insurance_testimonials FOR SELECT
USING (is_approved = true);

CREATE POLICY "Users can create their own testimonials"
ON public.insurance_testimonials FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- RLS Policies for insurance_bundles (public read)
CREATE POLICY "Anyone can view active bundles"
ON public.insurance_bundles FOR SELECT
USING (is_active = true);

-- RLS Policies for insurance_agent_commissions
CREATE POLICY "Agents can view their own commissions"
ON public.insurance_agent_commissions FOR SELECT
USING (auth.uid() = agent_id);

-- Function to generate unique referral code
CREATE OR REPLACE FUNCTION public.generate_referral_code()
RETURNS TEXT AS $$
DECLARE
  code TEXT;
  exists BOOLEAN;
BEGIN
  LOOP
    code := 'INS' || UPPER(substring(md5(random()::text) from 1 for 8));
    SELECT EXISTS(SELECT 1 FROM public.insurance_referrals WHERE referral_code = code) INTO exists;
    EXIT WHEN NOT exists;
  END LOOP;
  RETURN code;
END;
$$ LANGUAGE plpgsql;

-- Function to update insurance statistics daily
CREATE OR REPLACE FUNCTION public.update_insurance_statistics()
RETURNS void AS $$
BEGIN
  INSERT INTO public.insurance_statistics (
    stat_date,
    total_policies_sold,
    total_claims_paid,
    claims_approved_count,
    claims_pending_count,
    total_premium_collected,
    active_users_count
  )
  SELECT
    CURRENT_DATE,
    COUNT(DISTINCT p.id) as total_policies_sold,
    COALESCE(SUM(CASE WHEN c.status = 'approved' THEN c.claim_amount ELSE 0 END), 0) as total_claims_paid,
    COUNT(DISTINCT CASE WHEN c.status = 'approved' THEN c.id END) as claims_approved_count,
    COUNT(DISTINCT CASE WHEN c.status = 'pending' THEN c.id END) as claims_pending_count,
    COALESCE(SUM(p.premium_amount), 0) as total_premium_collected,
    COUNT(DISTINCT p.user_id) as active_users_count
  FROM public.user_insurance_policies p
  LEFT JOIN public.insurance_claims c ON c.policy_id = p.id
  WHERE p.status = 'active'
  ON CONFLICT (stat_date) DO UPDATE SET
    total_policies_sold = EXCLUDED.total_policies_sold,
    total_claims_paid = EXCLUDED.total_claims_paid,
    claims_approved_count = EXCLUDED.claims_approved_count,
    claims_pending_count = EXCLUDED.claims_pending_count,
    total_premium_collected = EXCLUDED.total_premium_collected,
    active_users_count = EXCLUDED.active_users_count,
    updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Insert sample insurance statistics for current month
SELECT public.update_insurance_statistics();