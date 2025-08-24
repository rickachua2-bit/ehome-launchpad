-- Create function to update expired featured listings
CREATE OR REPLACE FUNCTION update_expired_featured_listings()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Update properties
  UPDATE public.properties 
  SET 
    is_featured = false, 
    featured_until = NULL
  WHERE is_featured = true 
    AND featured_until < now();
    
  -- Update products
  UPDATE public.products 
  SET 
    is_featured = false, 
    featured_until = NULL
  WHERE is_featured = true 
    AND featured_until < now();
    
  -- Update services
  UPDATE public.services 
  SET 
    is_featured = false, 
    featured_until = NULL
  WHERE is_featured = true 
    AND featured_until < now();
END;
$$;