-- Add dynamic pricing fields to properties table
ALTER TABLE public.properties 
ADD COLUMN weekday_rate NUMERIC DEFAULT NULL,
ADD COLUMN weekend_rate NUMERIC DEFAULT NULL,
ADD COLUMN peak_season_rates JSONB DEFAULT '[]'::jsonb;

-- Create service apartment peak season rates table for better management
CREATE TABLE public.service_apartment_peak_seasons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  season_name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  daily_rate NUMERIC NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on peak seasons table
ALTER TABLE public.service_apartment_peak_seasons ENABLE ROW LEVEL SECURITY;

-- RLS Policies for peak seasons
CREATE POLICY "Users can view active peak seasons"
  ON public.service_apartment_peak_seasons FOR SELECT
  USING (is_active = true);

CREATE POLICY "Agents can manage peak seasons for their properties"
  ON public.service_apartment_peak_seasons FOR ALL
  USING (EXISTS (
    SELECT 1 FROM public.properties p 
    WHERE p.id = service_apartment_peak_seasons.property_id 
    AND p.agent_id = auth.uid()
  ));

-- Add trigger for updated_at
CREATE TRIGGER update_service_apartment_peak_seasons_updated_at
  BEFORE UPDATE ON public.service_apartment_peak_seasons
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to calculate dynamic service apartment pricing
CREATE OR REPLACE FUNCTION public.calculate_dynamic_service_apartment_totals(
  property_id_param UUID,
  check_in_date_param DATE,
  check_out_date_param DATE,
  base_daily_rate_param NUMERIC,
  weekday_rate_param NUMERIC DEFAULT NULL,
  weekend_rate_param NUMERIC DEFAULT NULL,
  caution_fee_param NUMERIC DEFAULT 0,
  inspection_fee_param NUMERIC DEFAULT 0
)
RETURNS TABLE(
  total_nights INTEGER,
  weekday_nights INTEGER,
  weekend_nights INTEGER,
  peak_nights INTEGER,
  base_rate_total NUMERIC,
  weekday_rate_total NUMERIC,
  weekend_rate_total NUMERIC,
  peak_rate_total NUMERIC,
  rent_amount NUMERIC,
  total_amount NUMERIC,
  pricing_breakdown JSONB
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  current_date DATE;
  day_of_week INTEGER;
  is_peak_season BOOLEAN;
  peak_rate NUMERIC;
  daily_rate NUMERIC;
  
  weekday_count INTEGER := 0;
  weekend_count INTEGER := 0;
  peak_count INTEGER := 0;
  
  weekday_total NUMERIC := 0;
  weekend_total NUMERIC := 0;
  peak_total NUMERIC := 0;
  base_total NUMERIC := 0;
  
  total_rent NUMERIC := 0;
  breakdown JSONB := '[]'::jsonb;
BEGIN
  -- Loop through each night
  current_date := check_in_date_param;
  
  WHILE current_date < check_out_date_param LOOP
    -- Get day of week (0=Sunday, 1=Monday, etc.)
    day_of_week := EXTRACT(DOW FROM current_date);
    
    -- Check if it's peak season
    SELECT EXISTS(
      SELECT 1 FROM public.service_apartment_peak_seasons ps
      WHERE ps.property_id = property_id_param
      AND ps.is_active = true
      AND current_date BETWEEN ps.start_date AND ps.end_date
    ), (
      SELECT ps.daily_rate FROM public.service_apartment_peak_seasons ps
      WHERE ps.property_id = property_id_param
      AND ps.is_active = true
      AND current_date BETWEEN ps.start_date AND ps.end_date
      ORDER BY ps.created_at DESC
      LIMIT 1
    ) INTO is_peak_season, peak_rate;
    
    -- Determine rate for this night
    IF is_peak_season AND peak_rate IS NOT NULL THEN
      daily_rate := peak_rate;
      peak_count := peak_count + 1;
      peak_total := peak_total + daily_rate;
    ELSIF day_of_week IN (5, 6, 0) AND weekday_rate_param IS NOT NULL THEN -- Fri, Sat, Sun
      daily_rate := COALESCE(weekend_rate_param, base_daily_rate_param);
      weekend_count := weekend_count + 1;
      weekend_total := weekend_total + daily_rate;
    ELSE -- Weekday
      daily_rate := COALESCE(weekday_rate_param, base_daily_rate_param);
      weekday_count := weekday_count + 1;
      weekday_total := weekday_total + daily_rate;
    END IF;
    
    -- Add to breakdown
    breakdown := breakdown || jsonb_build_object(
      'date', current_date,
      'rate', daily_rate,
      'type', CASE 
        WHEN is_peak_season THEN 'peak'
        WHEN day_of_week IN (5, 6, 0) THEN 'weekend'
        ELSE 'weekday'
      END
    );
    
    current_date := current_date + INTERVAL '1 day';
  END LOOP;
  
  total_rent := weekday_total + weekend_total + peak_total;
  
  RETURN QUERY SELECT 
    (check_out_date_param - check_in_date_param)::INTEGER,
    weekday_count,
    weekend_count,
    peak_count,
    base_total,
    weekday_total,
    weekend_total,
    peak_total,
    total_rent,
    total_rent + caution_fee_param + inspection_fee_param,
    breakdown;
END;
$$;