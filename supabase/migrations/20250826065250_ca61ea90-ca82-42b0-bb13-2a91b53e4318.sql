-- Drop existing RLS policies that might be incomplete or conflicting
DROP POLICY IF EXISTS "Users can create their own vendor profile" ON public.vendors;
DROP POLICY IF EXISTS "Users can view their own vendor profile" ON public.vendors;
DROP POLICY IF EXISTS "Users can update their own vendor profile" ON public.vendors;
DROP POLICY IF EXISTS "Public can view verified vendor profiles" ON public.vendors;
DROP POLICY IF EXISTS "Super admins can manage all vendor profiles" ON public.vendors;
DROP POLICY IF EXISTS "Users can view their own wallet" ON public.vendor_wallets;
DROP POLICY IF EXISTS "Users can update their own wallet" ON public.vendor_wallets;
DROP POLICY IF EXISTS "System can create vendor wallets" ON public.vendor_wallets;
DROP POLICY IF EXISTS "Super admins can manage all wallets" ON public.vendor_wallets;

-- Create comprehensive RLS policies for vendors table
CREATE POLICY "Users can create their own vendor profile" 
ON public.vendors 
FOR INSERT 
TO authenticated 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can view their own vendor profile" 
ON public.vendors 
FOR SELECT 
TO authenticated 
USING (user_id = auth.uid());

CREATE POLICY "Users can update their own vendor profile" 
ON public.vendors 
FOR UPDATE 
TO authenticated 
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Public can view verified vendor profiles" 
ON public.vendors 
FOR SELECT 
TO anon, authenticated 
USING (is_verified = true AND is_active = true);

CREATE POLICY "Super admins can manage all vendor profiles" 
ON public.vendors 
FOR ALL 
TO authenticated 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin'::app_role 
  AND ur.is_active = true
));

-- Create comprehensive RLS policies for vendor_wallets table
CREATE POLICY "Users can view their own wallet" 
ON public.vendor_wallets 
FOR SELECT 
TO authenticated 
USING (vendor_id IN (
  SELECT id FROM vendors WHERE user_id = auth.uid()
));

CREATE POLICY "Users can update their own wallet" 
ON public.vendor_wallets 
FOR UPDATE 
TO authenticated 
USING (vendor_id IN (
  SELECT id FROM vendors WHERE user_id = auth.uid()
));

CREATE POLICY "System can create vendor wallets" 
ON public.vendor_wallets 
FOR INSERT 
TO authenticated 
WITH CHECK (true);

CREATE POLICY "Super admins can manage all wallets" 
ON public.vendor_wallets 
FOR ALL 
TO authenticated 
USING (EXISTS (
  SELECT 1 FROM user_roles ur 
  WHERE ur.user_id = auth.uid() 
  AND ur.role = 'super_admin'::app_role 
  AND ur.is_active = true
));