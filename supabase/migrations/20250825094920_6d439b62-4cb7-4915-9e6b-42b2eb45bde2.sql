-- Add missing columns to properties table for advanced filtering
ALTER TABLE public.properties 
ADD COLUMN IF NOT EXISTS furnishing text CHECK (furnishing IN ('furnished', 'semi-furnished', 'unfurnished')),
ADD COLUMN IF NOT EXISTS is_newly_built boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS min_inspection_fee numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS max_inspection_fee numeric DEFAULT 0;

-- Create index for better filtering performance
CREATE INDEX IF NOT EXISTS idx_properties_furnishing ON public.properties(furnishing);
CREATE INDEX IF NOT EXISTS idx_properties_newly_built ON public.properties(is_newly_built);
CREATE INDEX IF NOT EXISTS idx_properties_inspection_fees ON public.properties(min_inspection_fee, max_inspection_fee);

-- Create saved searches table if not exists
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'saved_searches'
  ) THEN
    CREATE TABLE public.saved_searches (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
      search_name text NOT NULL,
      filters jsonb NOT NULL DEFAULT '{}',
      is_active boolean DEFAULT true,
      notification_enabled boolean DEFAULT true,
      created_at timestamp with time zone DEFAULT now(),
      updated_at timestamp with time zone DEFAULT now()
    );

    -- Enable RLS on saved searches
    ALTER TABLE public.saved_searches ENABLE ROW LEVEL SECURITY;

    -- Create RLS policies for saved searches
    CREATE POLICY "Users can manage their own saved searches" ON public.saved_searches
      FOR ALL USING (auth.uid() = user_id);

    -- Create index for saved searches
    CREATE INDEX idx_saved_searches_user_id ON public.saved_searches(user_id);
    CREATE INDEX idx_saved_searches_active ON public.saved_searches(user_id, is_active);
  END IF;
END $$;