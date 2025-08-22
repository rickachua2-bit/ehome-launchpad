-- Create only the equity percentage calculation function
CREATE OR REPLACE FUNCTION public.update_equity_percentage()
RETURNS TRIGGER AS $$
BEGIN
  NEW.equity_percentage = (NEW.total_paid_toward_equity / NEW.total_property_value) * 100;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;