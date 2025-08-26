-- Update vendors table to ensure CAC and Business Permit fields are optional
ALTER TABLE public.vendors 
ALTER COLUMN cac_certificate_url DROP NOT NULL,
ALTER COLUMN business_permit_url DROP NOT NULL;

-- Add columns if they don't exist (for backwards compatibility)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'cac_certificate_url') THEN
    ALTER TABLE public.vendors ADD COLUMN cac_certificate_url TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'vendors' AND column_name = 'business_permit_url') THEN
    ALTER TABLE public.vendors ADD COLUMN business_permit_url TEXT;
  END IF;
END $$;