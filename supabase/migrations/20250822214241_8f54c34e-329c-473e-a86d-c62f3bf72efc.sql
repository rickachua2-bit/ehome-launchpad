-- Create rent payments and mortgage related tables for Nigerian real estate market

-- Rent Payment Plans table
CREATE TABLE public.rent_payment_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  landlord_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  property_id UUID REFERENCES public.properties(id) ON DELETE CASCADE,
  monthly_rent_amount NUMERIC(15,2) NOT NULL DEFAULT 0.00,
  payment_due_date INTEGER NOT NULL DEFAULT 1, -- Day of month (1-31)
  penalty_rate NUMERIC(5,2) DEFAULT 5.00, -- Percentage penalty rate
  payment_frequency TEXT DEFAULT 'monthly' CHECK (payment_frequency IN ('monthly', 'quarterly', 'annually')),
  currency TEXT DEFAULT 'NGN' NOT NULL,
  is_pay_to_own BOOLEAN DEFAULT FALSE,
  equity_percentage NUMERIC(5,2) DEFAULT 0.00, -- Percentage of rent that goes to equity
  total_property_value NUMERIC(15,2),
  contract_start_date DATE NOT NULL,
  contract_end_date DATE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Rent Payments table
CREATE TABLE public.rent_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  landlord_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  rent_plan_id UUID NOT NULL REFERENCES public.rent_payment_plans(id) ON DELETE CASCADE,
  payment_reference TEXT UNIQUE NOT NULL DEFAULT ('RPT' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0')),
  amount_due NUMERIC(15,2) NOT NULL,
  amount_paid NUMERIC(15,2) DEFAULT 0.00,
  penalty_amount NUMERIC(15,2) DEFAULT 0.00,
  total_amount NUMERIC(15,2) NOT NULL, -- amount_due + penalty_amount
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'partial', 'paid', 'overdue', 'cancelled')),
  payment_method TEXT CHECK (payment_method IN ('wallet', 'card', 'bank_transfer', 'mobile_money', 'cash')),
  payment_provider TEXT, -- paystack, flutterwave, etc.
  payment_provider_reference TEXT,
  due_date DATE NOT NULL,
  paid_at TIMESTAMPTZ,
  payment_period_start DATE NOT NULL,
  payment_period_end DATE NOT NULL,
  late_fee_applied BOOLEAN DEFAULT FALSE,
  receipt_url TEXT,
  notes TEXT,
  currency TEXT DEFAULT 'NGN' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Mortgage Applications table
CREATE TABLE public.mortgage_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
  application_reference TEXT UNIQUE NOT NULL DEFAULT ('MTG' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0')),
  property_value NUMERIC(15,2) NOT NULL,
  down_payment NUMERIC(15,2) NOT NULL,
  loan_amount NUMERIC(15,2) NOT NULL,
  interest_rate NUMERIC(5,2) NOT NULL,
  loan_term_years INTEGER NOT NULL,
  monthly_payment NUMERIC(15,2) NOT NULL,
  preferred_bank TEXT,
  employment_status TEXT,
  monthly_income NUMERIC(15,2),
  credit_score INTEGER,
  application_status TEXT DEFAULT 'draft' CHECK (application_status IN ('draft', 'submitted', 'under_review', 'approved', 'rejected', 'withdrawn')),
  bank_response JSONB DEFAULT '{}',
  approval_conditions TEXT[],
  currency TEXT DEFAULT 'NGN' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Nigerian Bank Mortgage Offers table (for integration with bank APIs)
CREATE TABLE public.nigerian_bank_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bank_name TEXT NOT NULL,
  bank_code TEXT NOT NULL,
  product_name TEXT NOT NULL,
  min_interest_rate NUMERIC(5,2) NOT NULL,
  max_interest_rate NUMERIC(5,2) NOT NULL,
  min_loan_amount NUMERIC(15,2) DEFAULT 1000000.00,
  max_loan_amount NUMERIC(15,2) DEFAULT 100000000.00,
  max_loan_term_years INTEGER DEFAULT 25,
  min_down_payment_percent NUMERIC(5,2) DEFAULT 20.00,
  processing_fee_percent NUMERIC(5,2) DEFAULT 1.00,
  is_active BOOLEAN DEFAULT TRUE,
  api_endpoint TEXT,
  last_updated TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Pay-to-Own Equity Tracking table
CREATE TABLE public.pay_to_own_equity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rent_plan_id UUID NOT NULL REFERENCES public.rent_payment_plans(id) ON DELETE CASCADE,
  payment_id UUID NOT NULL REFERENCES public.rent_payments(id) ON DELETE CASCADE,
  equity_amount NUMERIC(15,2) NOT NULL,
  total_equity_built NUMERIC(15,2) NOT NULL,
  equity_percentage NUMERIC(5,2) NOT NULL,
  market_value_at_time NUMERIC(15,2),
  contract_terms JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Payment Reminders table
CREATE TABLE public.payment_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rent_payment_id UUID NOT NULL REFERENCES public.rent_payments(id) ON DELETE CASCADE,
  reminder_type TEXT NOT NULL CHECK (reminder_type IN ('7_days', '3_days', '1_day', 'due_date', 'overdue')),
  sent_at TIMESTAMPTZ,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  delivery_method TEXT DEFAULT 'email' CHECK (delivery_method IN ('email', 'sms', 'push', 'in_app')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Nigerian Payment Settings table
CREATE TABLE public.nigerian_payment_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_name TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  is_test_mode BOOLEAN DEFAULT TRUE,
  api_key_encrypted TEXT,
  webhook_url TEXT,
  supported_methods TEXT[] DEFAULT ARRAY['card', 'bank_transfer', 'ussd', 'mobile_money'],
  processing_fee_percent NUMERIC(5,2) DEFAULT 1.50,
  configuration JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Insert default Nigerian bank offers
INSERT INTO public.nigerian_bank_offers (bank_name, bank_code, product_name, min_interest_rate, max_interest_rate, min_loan_amount, max_loan_amount, max_loan_term_years, min_down_payment_percent) VALUES
('United Bank for Africa (UBA)', '033', 'UBA Mortgage', 18.50, 22.00, 2000000, 50000000, 20, 20.00),
('Guaranty Trust Bank (GTBank)', '058', 'GTB Mortgage Plus', 19.00, 23.00, 3000000, 75000000, 25, 25.00),
('Zenith Bank', '057', 'Zenith Mortgage', 18.00, 21.50, 2500000, 60000000, 20, 20.00),
('Access Bank', '044', 'Access Mortgage', 19.50, 24.00, 2000000, 55000000, 25, 25.00),
('First Bank of Nigeria', '011', 'FirstMortgage', 18.75, 22.50, 1500000, 45000000, 20, 20.00),
('Stanbic IBTC Bank', '221', 'Stanbic Home Loan', 20.00, 24.50, 3000000, 80000000, 25, 30.00),
('Fidelity Bank', '070', 'Fidelity Mortgage', 19.25, 23.50, 2000000, 50000000, 20, 25.00);

-- Insert default payment provider settings
INSERT INTO public.nigerian_payment_settings (provider_name, supported_methods, processing_fee_percent) VALUES
('Paystack', ARRAY['card', 'bank_transfer', 'ussd', 'mobile_money'], 1.50),
('Flutterwave', ARRAY['card', 'bank_transfer', 'ussd', 'mobile_money'], 1.40),
('Interswitch', ARRAY['card', 'bank_transfer', 'ussd'], 1.75),
('Monnify', ARRAY['card', 'bank_transfer'], 1.30),
('Remita', ARRAY['card', 'bank_transfer', 'ussd'], 1.60);

-- Enable Row Level Security
ALTER TABLE public.rent_payment_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rent_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mortgage_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nigerian_bank_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pay_to_own_equity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nigerian_payment_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for rent_payment_plans
CREATE POLICY "Tenants can view and manage their own rent plans" ON public.rent_payment_plans
  FOR ALL USING (tenant_id = auth.uid());

CREATE POLICY "Landlords can view rent plans for their properties" ON public.rent_payment_plans
  FOR SELECT USING (landlord_id = auth.uid());

-- RLS Policies for rent_payments
CREATE POLICY "Tenants can view their own rent payments" ON public.rent_payments
  FOR SELECT USING (tenant_id = auth.uid());

CREATE POLICY "Landlords can view rent payments for their properties" ON public.rent_payments
  FOR SELECT USING (landlord_id = auth.uid());

CREATE POLICY "System can create and update rent payments" ON public.rent_payments
  FOR ALL USING (true);

-- RLS Policies for mortgage_applications
CREATE POLICY "Users can manage their own mortgage applications" ON public.mortgage_applications
  FOR ALL USING (user_id = auth.uid());

-- RLS Policies for bank offers (public read)
CREATE POLICY "Bank offers are viewable by authenticated users" ON public.nigerian_bank_offers
  FOR SELECT USING (is_active = true);

-- RLS Policies for pay_to_own_equity
CREATE POLICY "Tenants can view their own equity records" ON public.pay_to_own_equity
  FOR SELECT USING (tenant_id = auth.uid());

CREATE POLICY "System can create equity records" ON public.pay_to_own_equity
  FOR INSERT WITH CHECK (true);

-- RLS Policies for payment_reminders
CREATE POLICY "Users can view reminders for their payments" ON public.payment_reminders
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.rent_payments rp 
      WHERE rp.id = payment_reminders.rent_payment_id 
      AND rp.tenant_id = auth.uid()
    )
  );

CREATE POLICY "System can manage payment reminders" ON public.payment_reminders
  FOR ALL USING (true);

-- RLS Policies for payment settings (admin only for now)
CREATE POLICY "Payment settings are viewable by authenticated users" ON public.nigerian_payment_settings
  FOR SELECT USING (is_active = true);

-- Create indexes for better performance
CREATE INDEX idx_rent_payments_tenant_id ON public.rent_payments(tenant_id);
CREATE INDEX idx_rent_payments_due_date ON public.rent_payments(due_date);
CREATE INDEX idx_rent_payments_status ON public.rent_payments(payment_status);
CREATE INDEX idx_rent_payment_plans_tenant_id ON public.rent_payment_plans(tenant_id);
CREATE INDEX idx_mortgage_applications_user_id ON public.mortgage_applications(user_id);
CREATE INDEX idx_payment_reminders_rent_payment_id ON public.payment_reminders(rent_payment_id);
CREATE INDEX idx_pay_to_own_equity_tenant_id ON public.pay_to_own_equity(tenant_id);

-- Create functions for calculating penalties and equity
CREATE OR REPLACE FUNCTION calculate_rent_penalty(
  base_amount NUMERIC,
  penalty_rate NUMERIC,
  days_overdue INTEGER
)
RETURNS NUMERIC
LANGUAGE plpgsql
AS $$
BEGIN
  IF days_overdue <= 0 THEN
    RETURN 0;
  END IF;
  
  -- Calculate penalty as percentage of base amount
  RETURN (base_amount * penalty_rate / 100);
END;
$$;

CREATE OR REPLACE FUNCTION update_pay_to_own_equity()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  rent_plan RECORD;
  equity_amount NUMERIC;
  total_equity NUMERIC;
BEGIN
  -- Get rent plan details
  SELECT * INTO rent_plan 
  FROM public.rent_payment_plans 
  WHERE id = NEW.rent_plan_id AND is_pay_to_own = true;
  
  IF rent_plan IS NOT NULL AND NEW.payment_status = 'paid' THEN
    -- Calculate equity amount
    equity_amount := NEW.amount_paid * (rent_plan.equity_percentage / 100);
    
    -- Get current total equity
    SELECT COALESCE(SUM(equity_amount), 0) INTO total_equity
    FROM public.pay_to_own_equity
    WHERE tenant_id = NEW.tenant_id AND rent_plan_id = NEW.rent_plan_id;
    
    -- Add new equity amount
    total_equity := total_equity + equity_amount;
    
    -- Insert equity record
    INSERT INTO public.pay_to_own_equity (
      tenant_id,
      rent_plan_id,
      payment_id,
      equity_amount,
      total_equity_built,
      equity_percentage,
      market_value_at_time
    ) VALUES (
      NEW.tenant_id,
      NEW.rent_plan_id,
      NEW.id,
      equity_amount,
      total_equity,
      (total_equity / rent_plan.total_property_value) * 100,
      rent_plan.total_property_value
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for pay-to-own equity calculation
CREATE TRIGGER trigger_update_pay_to_own_equity
  AFTER UPDATE OF payment_status ON public.rent_payments
  FOR EACH ROW
  EXECUTE FUNCTION update_pay_to_own_equity();

-- Create function to generate payment reminders
CREATE OR REPLACE FUNCTION generate_payment_reminders()
RETURNS VOID
LANGUAGE plpgsql
AS $$
DECLARE
  payment_record RECORD;
  reminder_days INTEGER[] := ARRAY[7, 3, 1];
  reminder_day INTEGER;
BEGIN
  -- Generate reminders for upcoming payments
  FOR payment_record IN 
    SELECT * FROM public.rent_payments 
    WHERE payment_status = 'pending' 
    AND due_date > CURRENT_DATE
  LOOP
    FOREACH reminder_day IN ARRAY reminder_days
    LOOP
      -- Check if we should send reminder
      IF payment_record.due_date - CURRENT_DATE = reminder_day THEN
        INSERT INTO public.payment_reminders (
          rent_payment_id,
          reminder_type,
          status
        ) VALUES (
          payment_record.id,
          reminder_day || '_days',
          'pending'
        )
        ON CONFLICT DO NOTHING;
      END IF;
    END LOOP;
    
    -- Due date reminder
    IF payment_record.due_date = CURRENT_DATE THEN
      INSERT INTO public.payment_reminders (
        rent_payment_id,
        reminder_type,
        status
      ) VALUES (
        payment_record.id,
        'due_date',
        'pending'
      )
      ON CONFLICT DO NOTHING;
    END IF;
  END LOOP;
  
  -- Generate overdue reminders
  FOR payment_record IN 
    SELECT * FROM public.rent_payments 
    WHERE payment_status IN ('pending', 'partial')
    AND due_date < CURRENT_DATE
  LOOP
    INSERT INTO public.payment_reminders (
      rent_payment_id,
      reminder_type,
      status
    ) VALUES (
      payment_record.id,
      'overdue',
      'pending'
    )
    ON CONFLICT DO NOTHING;
    
    -- Update payment status to overdue and apply penalty
    UPDATE public.rent_payments 
    SET 
      payment_status = 'overdue',
      penalty_amount = calculate_rent_penalty(
        amount_due, 
        (SELECT penalty_rate FROM public.rent_payment_plans WHERE id = payment_record.rent_plan_id),
        CURRENT_DATE - due_date
      ),
      total_amount = amount_due + calculate_rent_penalty(
        amount_due, 
        (SELECT penalty_rate FROM public.rent_payment_plans WHERE id = payment_record.rent_plan_id),
        CURRENT_DATE - due_date
      ),
      late_fee_applied = true,
      updated_at = now()
    WHERE id = payment_record.id;
  END LOOP;
END;
$$;