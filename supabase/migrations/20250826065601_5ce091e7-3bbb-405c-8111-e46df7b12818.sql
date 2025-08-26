-- First fix the vendors RLS policy that's blocking vendor creation
DROP POLICY IF EXISTS "Users can create their own vendor profile" ON public.vendors;

-- Create proper vendor creation policy
CREATE POLICY "Users can create their own vendor profile" 
ON public.vendors 
FOR INSERT 
TO authenticated 
WITH CHECK (user_id = auth.uid());

-- Ensure products table has RLS enabled
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Drop existing products policies if they exist
DROP POLICY IF EXISTS "Vendors can select own products" ON public.products;
DROP POLICY IF EXISTS "Vendors can insert own products" ON public.products;
DROP POLICY IF EXISTS "Vendors can update own products" ON public.products;
DROP POLICY IF EXISTS "Vendors can delete own products" ON public.products;
DROP POLICY IF EXISTS "Public can view available products" ON public.products;
DROP POLICY IF EXISTS "Super admins can manage all products" ON public.products;

-- Vendors can view their own products
CREATE POLICY "Vendors can select own products"
ON public.products
FOR SELECT
TO authenticated
USING (
  vendor_id IN (
    SELECT id FROM public.vendors WHERE user_id = auth.uid()
  )
);

-- Vendors can insert their own products
CREATE POLICY "Vendors can insert own products"
ON public.products
FOR INSERT
TO authenticated
WITH CHECK (
  vendor_id IN (
    SELECT id FROM public.vendors WHERE user_id = auth.uid()
  )
);

-- Vendors can update their own products
CREATE POLICY "Vendors can update own products"
ON public.products
FOR UPDATE
TO authenticated
USING (
  vendor_id IN (
    SELECT id FROM public.vendors WHERE user_id = auth.uid()
  )
)
WITH CHECK (
  vendor_id IN (
    SELECT id FROM public.vendors WHERE user_id = auth.uid()
  )
);

-- Vendors can delete their own products
CREATE POLICY "Vendors can delete own products"
ON public.products
FOR DELETE
TO authenticated
USING (
  vendor_id IN (
    SELECT id FROM public.vendors WHERE user_id = auth.uid()
  )
);

-- Public can view available products (no admin_approved check since column doesn't exist)
CREATE POLICY "Public can view available products"
ON public.products
FOR SELECT
TO anon, authenticated
USING (
  COALESCE(is_available, true) = true
);

-- Super admins can manage all products
CREATE POLICY "Super admins can manage all products"
ON public.products
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'super_admin'::app_role
      AND ur.is_active = true
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'super_admin'::app_role
      AND ur.is_active = true
  )
);