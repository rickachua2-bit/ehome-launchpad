-- Fix vendors table RLS policies to allow vendor profile creation

-- Allow users to create their own vendor profile
CREATE POLICY "Users can create their own vendor profile" 
ON public.vendors 
FOR INSERT 
TO authenticated 
WITH CHECK (user_id = auth.uid());

-- Allow users to view their own vendor profile
CREATE POLICY "Users can view their own vendor profile" 
ON public.vendors 
FOR SELECT 
TO authenticated 
USING (user_id = auth.uid());

-- Allow users to update their own vendor profile
CREATE POLICY "Users can update their own vendor profile" 
ON public.vendors 
FOR UPDATE 
TO authenticated 
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Allow public to view verified vendor profiles (for storefronts)
CREATE POLICY "Public can view verified vendor profiles" 
ON public.vendors 
FOR SELECT 
TO anon, authenticated 
USING (is_verified = true AND is_active = true);

-- Allow super admins to manage all vendor profiles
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

-- Fix vendor_wallets table RLS policies
-- Allow users to view their own wallet
CREATE POLICY "Users can view their own wallet" 
ON public.vendor_wallets 
FOR SELECT 
TO authenticated 
USING (vendor_id IN (
  SELECT id FROM vendors WHERE user_id = auth.uid()
));

-- Allow users to update their own wallet
CREATE POLICY "Users can update their own wallet" 
ON public.vendor_wallets 
FOR UPDATE 
TO authenticated 
USING (vendor_id IN (
  SELECT id FROM vendors WHERE user_id = auth.uid()
));

-- Allow system to create wallets during vendor creation
CREATE POLICY "System can create vendor wallets" 
ON public.vendor_wallets 
FOR INSERT 
TO authenticated 
WITH CHECK (true);

-- Allow super admins to manage all wallets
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