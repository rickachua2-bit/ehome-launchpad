-- Add RLS policies for inspection_settings to allow admin operations

-- Allow super admins and finance admins to insert inspection settings
CREATE POLICY "Super admins and finance admins can insert inspection settings" 
ON public.inspection_settings 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.role IN ('super_admin', 'finance_admin') 
    AND ur.is_active = true
  )
);

-- Allow super admins and finance admins to update inspection settings
CREATE POLICY "Super admins and finance admins can update inspection settings" 
ON public.inspection_settings 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.role IN ('super_admin', 'finance_admin') 
    AND ur.is_active = true
  )
) 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.role IN ('super_admin', 'finance_admin') 
    AND ur.is_active = true
  )
);