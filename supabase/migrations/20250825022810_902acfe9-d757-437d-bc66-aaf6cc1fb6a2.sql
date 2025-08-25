-- Fix wallet RLS policies to allow users to create and manage their own wallets
DROP POLICY IF EXISTS "Users can manage their own wallet" ON public.wallets;
DROP POLICY IF EXISTS "Users can view their own wallet" ON public.wallets;

-- Allow users to create their own wallet
CREATE POLICY "Users can create their own wallet" 
ON public.wallets 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Allow users to view their own wallet
CREATE POLICY "Users can view their own wallet" 
ON public.wallets 
FOR SELECT 
USING (auth.uid() = user_id);

-- Allow users to update their own wallet
CREATE POLICY "Users can update their own wallet" 
ON public.wallets 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Allow system to manage wallets (for triggers and functions)
CREATE POLICY "System can manage wallets" 
ON public.wallets 
FOR ALL 
USING (true)
WITH CHECK (true);