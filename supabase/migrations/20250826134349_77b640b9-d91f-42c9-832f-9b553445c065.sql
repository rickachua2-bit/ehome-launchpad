-- Fix RLS policy for vendors table to allow vendor profile creation
DROP POLICY IF EXISTS "Enable vendor profile creation" ON public.vendors;

CREATE POLICY "Enable vendor profile creation" 
ON public.vendors 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Ensure vendors can read their own profile
DROP POLICY IF EXISTS "Vendors can read their own profile" ON public.vendors;

CREATE POLICY "Vendors can read their own profile" 
ON public.vendors 
FOR SELECT 
USING (auth.uid() = user_id);

-- Allow vendors to update their own profile  
DROP POLICY IF EXISTS "Vendors can update their own profile" ON public.vendors;

CREATE POLICY "Vendors can update their own profile" 
ON public.vendors 
FOR UPDATE 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);