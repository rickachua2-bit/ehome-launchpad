-- Fix security warnings by setting search_path for existing functions that don't have it
CREATE OR REPLACE FUNCTION public.calculate_inspection_amounts()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- Calculate platform commission and agent amount
  NEW.platform_commission_amount = NEW.fee_amount * NEW.platform_commission_rate;
  NEW.agent_amount = NEW.fee_amount - NEW.platform_commission_amount;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.generate_order_number()
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  RETURN 'ORD' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0');
END;
$function$;

CREATE OR REPLACE FUNCTION public.generate_service_booking_reference()
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  RETURN 'SB' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0');
END;
$function$;

CREATE OR REPLACE FUNCTION public.set_order_number()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
    NEW.order_number = public.generate_order_number();
  END IF;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.set_booking_reference()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.booking_reference IS NULL OR NEW.booking_reference = '' THEN
    NEW.booking_reference = public.generate_service_booking_reference();
  END IF;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.update_product_rating()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  UPDATE public.products 
  SET 
    rating = (
      SELECT ROUND(AVG(rating)::numeric, 1) 
      FROM public.product_reviews 
      WHERE product_id = NEW.product_id
    ),
    total_reviews = (
      SELECT COUNT(*) 
      FROM public.product_reviews 
      WHERE product_id = NEW.product_id
    ),
    updated_at = now()
  WHERE id = NEW.product_id;
  
  -- Also update vendor rating
  UPDATE public.vendors 
  SET 
    rating = (
      SELECT ROUND(AVG(rating)::numeric, 1) 
      FROM public.product_reviews 
      WHERE vendor_id = NEW.vendor_id
    ),
    total_reviews = (
      SELECT COUNT(*) 
      FROM public.product_reviews 
      WHERE vendor_id = NEW.vendor_id
    ) + (
      SELECT COUNT(*) 
      FROM public.service_reviews 
      WHERE vendor_id = NEW.vendor_id
    ),
    updated_at = now()
  WHERE id = NEW.vendor_id;
  
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.update_service_rating()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  UPDATE public.services 
  SET 
    rating = (
      SELECT ROUND(AVG(rating)::numeric, 1) 
      FROM public.service_reviews 
      WHERE service_id = NEW.service_id
    ),
    total_reviews = (
      SELECT COUNT(*) 
      FROM public.service_reviews 
      WHERE service_id = NEW.service_id
    ),
    updated_at = now()
  WHERE id = NEW.service_id;
  
  -- Also update vendor rating
  UPDATE public.vendors 
  SET 
    rating = (
      SELECT ROUND(AVG(rating)::numeric, 1) 
      FROM public.service_reviews 
      WHERE vendor_id = NEW.vendor_id
    ),
    total_reviews = (
      SELECT COUNT(*) 
      FROM public.product_reviews 
      WHERE vendor_id = NEW.vendor_id
    ) + (
      SELECT COUNT(*) 
      FROM public.service_reviews 
      WHERE vendor_id = NEW.vendor_id
    ),
    updated_at = now()
  WHERE id = NEW.vendor_id;
  
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.initialize_user_wallet()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.wallets (user_id, balance, currency)
  VALUES (NEW.id, 0.00, 'NGN');
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.update_provider_rating()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  UPDATE public.logistics_providers 
  SET 
    rating = (
      SELECT ROUND(AVG(rating)::numeric, 1) 
      FROM public.logistics_reviews 
      WHERE provider_id = NEW.provider_id
    ),
    total_reviews = (
      SELECT COUNT(*) 
      FROM public.logistics_reviews 
      WHERE provider_id = NEW.provider_id
    ),
    updated_at = now()
  WHERE id = NEW.provider_id;
  
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.update_equity_percentage()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  NEW.equity_percentage = (NEW.total_paid_toward_equity / NEW.total_property_value) * 100;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.generate_booking_reference()
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  RETURN 'LB' || to_char(now(), 'YYYYMMDD') || LPAD(floor(random() * 10000)::text, 4, '0');
END;
$function$;