-- Create table for monthly statement snapshots
CREATE TABLE public.developer_monthly_statements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  developer_id UUID NOT NULL,
  statement_month INTEGER NOT NULL, -- 1-12
  statement_year INTEGER NOT NULL,
  
  -- Earnings Summary
  total_earnings NUMERIC NOT NULL DEFAULT 0,
  total_escrow_released NUMERIC NOT NULL DEFAULT 0,
  net_earnings NUMERIC NOT NULL DEFAULT 0,
  platform_commission_paid NUMERIC NOT NULL DEFAULT 0,
  
  -- Active Contracts Overview
  active_rent_to_own_contracts INTEGER NOT NULL DEFAULT 0,
  active_pay_to_own_contracts INTEGER NOT NULL DEFAULT 0,
  total_property_value_managed NUMERIC NOT NULL DEFAULT 0,
  contracts_over_50_percent INTEGER NOT NULL DEFAULT 0,
  
  -- Defaults & Disputes
  users_with_missed_payments INTEGER NOT NULL DEFAULT 0,
  users_with_late_payments INTEGER NOT NULL DEFAULT 0,
  open_disputes INTEGER NOT NULL DEFAULT 0,
  
  -- Property Status Changes
  properties_rented_this_month INTEGER NOT NULL DEFAULT 0,
  properties_sold_this_month INTEGER NOT NULL DEFAULT 0,
  properties_flagged_unavailable INTEGER NOT NULL DEFAULT 0,
  
  -- Trust Badge Info
  trust_badge_level TEXT,
  trust_score NUMERIC,
  badge_maintained BOOLEAN DEFAULT true,
  
  -- File URLs
  pdf_statement_url TEXT,
  csv_statement_url TEXT,
  
  -- Status & Timestamps
  generation_status TEXT NOT NULL DEFAULT 'pending', -- pending, generating, completed, failed
  email_sent BOOLEAN DEFAULT false,
  email_sent_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  CONSTRAINT unique_developer_month_year UNIQUE (developer_id, statement_month, statement_year)
);

-- Create table for detailed payment line items
CREATE TABLE public.statement_payment_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  statement_id UUID NOT NULL REFERENCES public.developer_monthly_statements(id) ON DELETE CASCADE,
  
  -- Payment Details
  property_title TEXT NOT NULL,
  buyer_name TEXT NOT NULL,
  buyer_user_id UUID NOT NULL,
  contract_id UUID NOT NULL,
  contract_type TEXT NOT NULL, -- rent_to_own, pay_to_own
  
  -- Financial Details
  amount_paid NUMERIC NOT NULL,
  commission_deducted NUMERIC NOT NULL,
  net_credited NUMERIC NOT NULL,
  
  -- Payment Status
  payment_status TEXT NOT NULL, -- on_time, late, refunded
  days_late INTEGER DEFAULT 0,
  payment_date DATE NOT NULL,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for defaults and disputes in statements
CREATE TABLE public.statement_defaults_disputes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  statement_id UUID NOT NULL REFERENCES public.developer_monthly_statements(id) ON DELETE CASCADE,
  
  -- Issue Details
  issue_type TEXT NOT NULL, -- missed_payment, late_payment, dispute
  property_title TEXT NOT NULL,
  user_name TEXT NOT NULL,
  user_id UUID NOT NULL,
  
  -- Specific Details
  amount_overdue NUMERIC,
  days_overdue INTEGER,
  dispute_description TEXT,
  action_required TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for property status changes
CREATE TABLE public.statement_property_changes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  statement_id UUID NOT NULL REFERENCES public.developer_monthly_statements(id) ON DELETE CASCADE,
  
  -- Property Details
  property_id UUID NOT NULL,
  property_title TEXT NOT NULL,
  change_type TEXT NOT NULL, -- rented, sold, flagged_unavailable
  change_date DATE NOT NULL,
  previous_status TEXT,
  new_status TEXT,
  
  -- Impact Details
  trust_impact TEXT, -- positive, negative, neutral
  revenue_impact NUMERIC,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX idx_developer_statements_developer_date ON public.developer_monthly_statements(developer_id, statement_year, statement_month);
CREATE INDEX idx_statement_payment_items_statement ON public.statement_payment_items(statement_id);
CREATE INDEX idx_statement_defaults_statement ON public.statement_defaults_disputes(statement_id);
CREATE INDEX idx_statement_property_changes_statement ON public.statement_property_changes(statement_id);

-- Enable RLS
ALTER TABLE public.developer_monthly_statements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.statement_payment_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.statement_defaults_disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.statement_property_changes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for developer_monthly_statements
CREATE POLICY "Developers can view their own statements"
ON public.developer_monthly_statements FOR SELECT
USING (developer_id = auth.uid());

CREATE POLICY "System can create statements"
ON public.developer_monthly_statements FOR INSERT
WITH CHECK (true);

CREATE POLICY "System can update statements"
ON public.developer_monthly_statements FOR UPDATE
USING (true);

-- RLS Policies for statement_payment_items
CREATE POLICY "Developers can view their statement items"
ON public.statement_payment_items FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.developer_monthly_statements dms
    WHERE dms.id = statement_payment_items.statement_id
    AND dms.developer_id = auth.uid()
  )
);

CREATE POLICY "System can manage statement items"
ON public.statement_payment_items FOR ALL
USING (true)
WITH CHECK (true);

-- RLS Policies for statement_defaults_disputes
CREATE POLICY "Developers can view their statement defaults"
ON public.statement_defaults_disputes FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.developer_monthly_statements dms
    WHERE dms.id = statement_defaults_disputes.statement_id
    AND dms.developer_id = auth.uid()
  )
);

CREATE POLICY "System can manage statement defaults"
ON public.statement_defaults_disputes FOR ALL
USING (true)
WITH CHECK (true);

-- RLS Policies for statement_property_changes
CREATE POLICY "Developers can view their statement property changes"
ON public.statement_property_changes FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.developer_monthly_statements dms
    WHERE dms.id = statement_property_changes.statement_id
    AND dms.developer_id = auth.uid()
  )
);

CREATE POLICY "System can manage statement property changes"
ON public.statement_property_changes FOR ALL
USING (true)
WITH CHECK (true);

-- Create function to update updated_at timestamp
CREATE TRIGGER update_developer_statements_updated_at
  BEFORE UPDATE ON public.developer_monthly_statements
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();