-- Create service apartment promotions table
CREATE TABLE public.service_apartment_promotions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  promotion_name TEXT NOT NULL,
  promotion_type TEXT NOT NULL CHECK (promotion_type IN ('percentage', 'fixed_amount', 'length_of_stay', 'early_bird', 'last_minute')),
  
  -- Discount values
  percentage_off NUMERIC CHECK (percentage_off >= 0 AND percentage_off <= 100),
  fixed_amount_off NUMERIC CHECK (fixed_amount_off >= 0),
  
  -- Length of stay promotion (stay X nights, get Y nights free)
  min_nights_required INTEGER CHECK (min_nights_required >= 0),
  free_nights_offered INTEGER CHECK (free_nights_offered >= 0),
  
  -- Early bird discount (book X days in advance)
  advance_booking_days INTEGER CHECK (advance_booking_days >= 0),
  
  -- Last minute discount (book within X hours)
  last_minute_hours INTEGER CHECK (last_minute_hours >= 0),
  
  -- Date restrictions
  valid_from DATE,
  valid_until DATE,
  
  -- Usage restrictions
  max_usage_limit INTEGER CHECK (max_usage_limit >= 0),
  current_usage_count INTEGER DEFAULT 0 CHECK (current_usage_count >= 0),
  
  -- Minimum booking requirements
  min_booking_amount NUMERIC CHECK (min_booking_amount >= 0),
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  
  -- Metadata
  description TEXT,
  terms_conditions TEXT,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  -- Constraints
  CONSTRAINT valid_promotion_config CHECK (
    CASE promotion_type
      WHEN 'percentage' THEN percentage_off IS NOT NULL AND percentage_off > 0
      WHEN 'fixed_amount' THEN fixed_amount_off IS NOT NULL AND fixed_amount_off > 0
      WHEN 'length_of_stay' THEN min_nights_required IS NOT NULL AND free_nights_offered IS NOT NULL
      WHEN 'early_bird' THEN advance_booking_days IS NOT NULL AND (percentage_off IS NOT NULL OR fixed_amount_off IS NOT NULL)
      WHEN 'last_minute' THEN last_minute_hours IS NOT NULL AND (percentage_off IS NOT NULL OR fixed_amount_off IS NOT NULL)
      ELSE false
    END
  ),
  
  CONSTRAINT valid_date_range CHECK (valid_from IS NULL OR valid_until IS NULL OR valid_from <= valid_until)
);

-- Enable RLS
ALTER TABLE public.service_apartment_promotions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view active promotions"
  ON public.service_apartment_promotions FOR SELECT
  USING (is_active = true AND (valid_from IS NULL OR valid_from <= CURRENT_DATE) AND (valid_until IS NULL OR valid_until >= CURRENT_DATE));

CREATE POLICY "Agents can manage promotions for their properties"
  ON public.service_apartment_promotions FOR ALL
  USING (EXISTS (
    SELECT 1 FROM public.properties p 
    WHERE p.id = service_apartment_promotions.property_id 
    AND p.agent_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.properties p 
    WHERE p.id = service_apartment_promotions.property_id 
    AND p.agent_id = auth.uid()
  ));

-- Add trigger for updated_at
CREATE TRIGGER update_service_apartment_promotions_updated_at
  BEFORE UPDATE ON public.service_apartment_promotions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for performance
CREATE INDEX idx_service_apartment_promotions_property_active 
  ON public.service_apartment_promotions(property_id, is_active);

CREATE INDEX idx_service_apartment_promotions_dates 
  ON public.service_apartment_promotions(valid_from, valid_until);

-- Update dynamic pricing function to include discount calculations
CREATE OR REPLACE FUNCTION public.calculate_dynamic_service_apartment_totals_with_discounts(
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
  applicable_promotions JSONB,
  total_discount_amount NUMERIC,
  discounted_rent_amount NUMERIC,
  total_amount NUMERIC,
  pricing_breakdown JSONB
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  loop_date DATE;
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
  
  -- Promotion variables
  promotion_record RECORD;
  applicable_promos JSONB := '[]'::jsonb;
  total_discount NUMERIC := 0;
  booking_advance_days INTEGER;
  booking_hours_ahead INTEGER;
  discounted_rent NUMERIC;
BEGIN
  -- Calculate base pricing (existing logic)
  loop_date := check_in_date_param;
  
  WHILE loop_date < check_out_date_param LOOP
    day_of_week := EXTRACT(DOW FROM loop_date);
    
    SELECT EXISTS(
      SELECT 1 FROM public.service_apartment_peak_seasons ps
      WHERE ps.property_id = property_id_param
      AND ps.is_active = true
      AND loop_date BETWEEN ps.start_date AND ps.end_date
    ), (
      SELECT ps.daily_rate FROM public.service_apartment_peak_seasons ps
      WHERE ps.property_id = property_id_param
      AND ps.is_active = true
      AND loop_date BETWEEN ps.start_date AND ps.end_date
      ORDER BY ps.created_at DESC
      LIMIT 1
    ) INTO is_peak_season, peak_rate;
    
    IF is_peak_season AND peak_rate IS NOT NULL THEN
      daily_rate := peak_rate;
      peak_count := peak_count + 1;
      peak_total := peak_total + daily_rate;
    ELSIF day_of_week IN (5, 6, 0) AND weekend_rate_param IS NOT NULL THEN
      daily_rate := weekend_rate_param;
      weekend_count := weekend_count + 1;
      weekend_total := weekend_total + daily_rate;
    ELSE
      daily_rate := COALESCE(weekday_rate_param, base_daily_rate_param);
      weekday_count := weekday_count + 1;
      weekday_total := weekday_total + daily_rate;
    END IF;
    
    breakdown := breakdown || jsonb_build_object(
      'date', loop_date,
      'rate', daily_rate,
      'type', CASE 
        WHEN is_peak_season THEN 'peak'
        WHEN day_of_week IN (5, 6, 0) THEN 'weekend'
        ELSE 'weekday'
      END
    );
    
    loop_date := loop_date + INTERVAL '1 day';
  END LOOP;
  
  total_rent := weekday_total + weekend_total + peak_total;
  
  -- Calculate booking timing
  booking_advance_days := check_in_date_param - CURRENT_DATE;
  booking_hours_ahead := EXTRACT(EPOCH FROM (check_in_date_param::timestamp - now())) / 3600;
  
  -- Check for applicable promotions
  FOR promotion_record IN
    SELECT * FROM public.service_apartment_promotions sp
    WHERE sp.property_id = property_id_param
    AND sp.is_active = true
    AND (sp.valid_from IS NULL OR sp.valid_from <= check_in_date_param)
    AND (sp.valid_until IS NULL OR sp.valid_until >= check_out_date_param)
    AND (sp.max_usage_limit IS NULL OR sp.current_usage_count < sp.max_usage_limit)
    AND (sp.min_booking_amount IS NULL OR total_rent >= sp.min_booking_amount)
    ORDER BY 
      CASE sp.promotion_type
        WHEN 'percentage' THEN sp.percentage_off * total_rent / 100
        WHEN 'fixed_amount' THEN sp.fixed_amount_off
        WHEN 'length_of_stay' THEN sp.free_nights_offered * base_daily_rate_param
        ELSE 0
      END DESC
  LOOP
    DECLARE
      promo_applicable BOOLEAN := false;
      promo_discount NUMERIC := 0;
    BEGIN
      -- Check promotion type specific conditions
      CASE promotion_record.promotion_type
        WHEN 'percentage' THEN
          promo_applicable := true;
          promo_discount := total_rent * promotion_record.percentage_off / 100;
          
        WHEN 'fixed_amount' THEN
          promo_applicable := true;
          promo_discount := promotion_record.fixed_amount_off;
          
        WHEN 'length_of_stay' THEN
          IF (check_out_date_param - check_in_date_param) >= promotion_record.min_nights_required THEN
            promo_applicable := true;
            promo_discount := promotion_record.free_nights_offered * base_daily_rate_param;
          END IF;
          
        WHEN 'early_bird' THEN
          IF booking_advance_days >= promotion_record.advance_booking_days THEN
            promo_applicable := true;
            promo_discount := COALESCE(
              total_rent * promotion_record.percentage_off / 100,
              promotion_record.fixed_amount_off
            );
          END IF;
          
        WHEN 'last_minute' THEN
          IF booking_hours_ahead <= promotion_record.last_minute_hours AND booking_hours_ahead > 0 THEN
            promo_applicable := true;
            promo_discount := COALESCE(
              total_rent * promotion_record.percentage_off / 100,
              promotion_record.fixed_amount_off
            );
          END IF;
      END CASE;
      
      -- Add to applicable promotions if valid
      IF promo_applicable AND promo_discount > 0 THEN
        applicable_promos := applicable_promos || jsonb_build_object(
          'id', promotion_record.id,
          'name', promotion_record.promotion_name,
          'type', promotion_record.promotion_type,
          'discount_amount', LEAST(promo_discount, total_rent - total_discount),
          'description', promotion_record.description
        );
        
        total_discount := total_discount + LEAST(promo_discount, total_rent - total_discount);
        
        -- Don't allow discount to exceed rent amount
        IF total_discount >= total_rent THEN
          total_discount := total_rent;
          EXIT;
        END IF;
      END IF;
    END;
  END LOOP;
  
  discounted_rent := total_rent - total_discount;
  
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
    applicable_promos,
    total_discount,
    discounted_rent,
    discounted_rent + caution_fee_param + inspection_fee_param,
    breakdown;
END;
$$;