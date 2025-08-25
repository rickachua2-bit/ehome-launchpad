-- Create subscription management tables with proper policies

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Super admins can manage agent subscriptions" ON public.agent_subscriptions;
DROP POLICY IF EXISTS "Super admins can manage developer subscriptions" ON public.developer_subscriptions;
DROP POLICY IF EXISTS "Super admins can manage vendor subscriptions" ON public.vendor_subscriptions;
DROP POLICY IF EXISTS "Super admins can manage logistics subscriptions" ON public.logistics_subscriptions;
DROP POLICY IF EXISTS "Agents can view their own subscriptions" ON public.agent_subscriptions;
DROP POLICY IF EXISTS "Developers can view their own subscriptions" ON public.developer_subscriptions;
DROP POLICY IF EXISTS "Vendors can view their own subscriptions" ON public.vendor_subscriptions;
DROP POLICY IF EXISTS "Logistics providers can view their own subscriptions" ON public.logistics_subscriptions;

-- Super admins can manage all subscriptions
CREATE POLICY "Super admins can manage agent subscriptions" 
ON public.agent_subscriptions FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin'
  AND ur.is_active = true
));

CREATE POLICY "Super admins can manage developer subscriptions" 
ON public.developer_subscriptions FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin'
  AND ur.is_active = true
));

CREATE POLICY "Super admins can manage vendor subscriptions" 
ON public.vendor_subscriptions FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin'
  AND ur.is_active = true
));

CREATE POLICY "Super admins can manage logistics subscriptions" 
ON public.logistics_subscriptions FOR ALL 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin'
  AND ur.is_active = true
));

-- Providers can view their own subscriptions
CREATE POLICY "Agents can view their own subscriptions" 
ON public.agent_subscriptions FOR SELECT 
USING (agent_id = auth.uid());

CREATE POLICY "Developers can view their own subscriptions" 
ON public.developer_subscriptions FOR SELECT 
USING (developer_id = auth.uid());

CREATE POLICY "Vendors can view their own subscriptions" 
ON public.vendor_subscriptions FOR SELECT 
USING (vendor_id = auth.uid());

CREATE POLICY "Logistics providers can view their own subscriptions" 
ON public.logistics_subscriptions FOR SELECT 
USING (provider_id = auth.uid());