-- Create tables for subscription management if they don't exist

-- Agent subscriptions table
CREATE TABLE IF NOT EXISTS public.agent_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL,
  subscription_tier TEXT NOT NULL DEFAULT 'basic',
  status TEXT NOT NULL DEFAULT 'active',
  current_period_start TIMESTAMP WITH TIME ZONE DEFAULT now(),
  current_period_end TIMESTAMP WITH TIME ZONE DEFAULT now() + INTERVAL '1 month',
  next_billing_date DATE DEFAULT CURRENT_DATE + INTERVAL '1 month',
  monthly_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
  auto_renewal_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Developer subscriptions table
CREATE TABLE IF NOT EXISTS public.developer_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  developer_id UUID NOT NULL,
  subscription_tier TEXT NOT NULL DEFAULT 'basic',
  status TEXT NOT NULL DEFAULT 'active',
  current_period_start TIMESTAMP WITH TIME ZONE DEFAULT now(),
  current_period_end TIMESTAMP WITH TIME ZONE DEFAULT now() + INTERVAL '1 month',
  next_billing_date DATE DEFAULT CURRENT_DATE + INTERVAL '1 month',
  monthly_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
  auto_renewal_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Vendor subscriptions table
CREATE TABLE IF NOT EXISTS public.vendor_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID NOT NULL,
  subscription_tier TEXT NOT NULL DEFAULT 'basic',
  status TEXT NOT NULL DEFAULT 'active',
  current_period_start TIMESTAMP WITH TIME ZONE DEFAULT now(),
  current_period_end TIMESTAMP WITH TIME ZONE DEFAULT now() + INTERVAL '1 month',
  next_billing_date DATE DEFAULT CURRENT_DATE + INTERVAL '1 month',
  monthly_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
  auto_renewal_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Logistics subscriptions table
CREATE TABLE IF NOT EXISTS public.logistics_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID NOT NULL,
  subscription_tier TEXT NOT NULL DEFAULT 'basic',
  status TEXT NOT NULL DEFAULT 'active',
  current_period_start TIMESTAMP WITH TIME ZONE DEFAULT now(),
  current_period_end TIMESTAMP WITH TIME ZONE DEFAULT now() + INTERVAL '1 month',
  next_billing_date DATE DEFAULT CURRENT_DATE + INTERVAL '1 month',
  monthly_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
  auto_renewal_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create RLS policies for subscription tables
ALTER TABLE public.agent_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.developer_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logistics_subscriptions ENABLE ROW LEVEL SECURITY;

-- Super admins can manage all subscriptions
CREATE POLICY IF NOT EXISTS "Super admins can manage agent subscriptions" 
ON public.agent_subscriptions FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin'
  AND ur.is_active = true
));

CREATE POLICY IF NOT EXISTS "Super admins can manage developer subscriptions" 
ON public.developer_subscriptions FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin'
  AND ur.is_active = true
));

CREATE POLICY IF NOT EXISTS "Super admins can manage vendor subscriptions" 
ON public.vendor_subscriptions FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin'
  AND ur.is_active = true
));

CREATE POLICY IF NOT EXISTS "Super admins can manage logistics subscriptions" 
ON public.logistics_subscriptions FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin'
  AND ur.is_active = true
));

-- Providers can view their own subscriptions
CREATE POLICY IF NOT EXISTS "Agents can view their own subscriptions" 
ON public.agent_subscriptions FOR SELECT 
USING (agent_id = auth.uid());

CREATE POLICY IF NOT EXISTS "Developers can view their own subscriptions" 
ON public.developer_subscriptions FOR SELECT 
USING (developer_id = auth.uid());

CREATE POLICY IF NOT EXISTS "Vendors can view their own subscriptions" 
ON public.vendor_subscriptions FOR SELECT 
USING (vendor_id = auth.uid());

CREATE POLICY IF NOT EXISTS "Logistics providers can view their own subscriptions" 
ON public.logistics_subscriptions FOR SELECT 
USING (provider_id = auth.uid());