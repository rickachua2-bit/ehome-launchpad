-- Fix dispute_cases foreign key relationships
ALTER TABLE public.dispute_cases 
ADD CONSTRAINT fk_dispute_buyer 
FOREIGN KEY (buyer_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.dispute_cases 
ADD CONSTRAINT fk_dispute_vendor 
FOREIGN KEY (vendor_id) REFERENCES public.vendors(id) ON DELETE CASCADE;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_dispute_cases_buyer_id ON public.dispute_cases(buyer_id);
CREATE INDEX IF NOT EXISTS idx_dispute_cases_vendor_id ON public.dispute_cases(vendor_id);