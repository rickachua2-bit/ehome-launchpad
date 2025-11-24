-- Phase 3: Claims Management & Transparency (Fixed)

-- Drop existing table if it exists to recreate with proper structure
DROP TABLE IF EXISTS public.insurance_claims CASCADE;

-- Insurance Claims Table
CREATE TABLE public.insurance_claims (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  policy_id UUID NOT NULL REFERENCES public.user_insurance_policies(id) ON DELETE CASCADE,
  claim_number TEXT NOT NULL UNIQUE,
  incident_date DATE NOT NULL,
  incident_type TEXT NOT NULL CHECK (incident_type IN ('fire', 'flood', 'theft', 'structural', 'vandalism', 'other')),
  claim_amount DECIMAL(12, 2) NOT NULL,
  approved_amount DECIMAL(12, 2),
  description TEXT NOT NULL,
  document_urls TEXT[],
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'approved', 'rejected', 'paid')),
  fraud_score INTEGER CHECK (fraud_score >= 0 AND fraud_score <= 100),
  requires_manual_review BOOLEAN DEFAULT false,
  adjuster_id UUID,
  adjuster_notes TEXT,
  status_history JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_claims_user ON public.insurance_claims(user_id);
CREATE INDEX idx_claims_policy ON public.insurance_claims(policy_id);
CREATE INDEX idx_claims_status ON public.insurance_claims(status);
CREATE INDEX idx_claims_fraud_score ON public.insurance_claims(fraud_score);
CREATE INDEX idx_claims_claim_number ON public.insurance_claims(claim_number);

-- Enable RLS
ALTER TABLE public.insurance_claims ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own claims"
ON public.insurance_claims FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own claims"
ON public.insurance_claims FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own pending claims"
ON public.insurance_claims FOR UPDATE
USING (auth.uid() = user_id AND status = 'pending');

-- Auto-update timestamp trigger
CREATE OR REPLACE FUNCTION update_insurance_claims_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_insurance_claims_timestamp
BEFORE UPDATE ON public.insurance_claims
FOR EACH ROW
EXECUTE FUNCTION update_insurance_claims_updated_at();