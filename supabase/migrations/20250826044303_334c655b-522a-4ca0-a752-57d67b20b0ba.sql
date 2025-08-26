-- Add optional CAC and Business Permit fields to vendors table
ALTER TABLE public.vendors 
ADD COLUMN IF NOT EXISTS cac_certificate_url TEXT,
ADD COLUMN IF NOT EXISTS business_permit_url TEXT;