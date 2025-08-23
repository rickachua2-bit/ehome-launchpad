-- Create vendors table for service providers
CREATE TABLE public.vendors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  business_type TEXT NOT NULL DEFAULT 'general',
  description TEXT,
  address TEXT,
  rating NUMERIC DEFAULT 0.0,
  total_reviews INTEGER DEFAULT 0,
  is_verified BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Everyone can view active vendors" 
ON public.vendors 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Vendors can manage their own profile" 
ON public.vendors 
FOR ALL 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all vendors" 
ON public.vendors 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_id = auth.uid() 
    AND role IN ('super_admin', 'admin') 
    AND is_active = true
  )
);

-- Create trigger for updated_at
CREATE TRIGGER update_vendors_updated_at
BEFORE UPDATE ON public.vendors
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- Insert some sample data
INSERT INTO public.vendors (business_name, contact_person, email, phone, business_type, description, is_verified) VALUES
('CleanPro Services', 'John Smith', 'john@cleanpro.com', '+1234567890', 'cleaning', 'Professional home cleaning services', true),
('TechFix Solutions', 'Sarah Johnson', 'sarah@techfix.com', '+1234567891', 'electronics', 'Electronics repair and maintenance', true),
('GreenGarden Co', 'Mike Davis', 'mike@greengarden.com', '+1234567892', 'landscaping', 'Garden maintenance and landscaping', false),
('QuickMove Logistics', 'Emma Wilson', 'emma@quickmove.com', '+1234567893', 'moving', 'Residential and commercial moving services', true),
('HomeCare Plus', 'David Brown', 'david@homecare.com', '+1234567894', 'maintenance', 'General home maintenance and repairs', false);