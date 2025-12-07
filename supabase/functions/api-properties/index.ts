import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    const url = new URL(req.url);
    const params = url.searchParams;

    // Parse query parameters
    const location = params.get('location');
    const propertyType = params.get('type');
    const listingType = params.get('listing_type');
    const minPrice = params.get('minPrice');
    const maxPrice = params.get('maxPrice');
    const bedrooms = params.get('bedrooms');
    const bathrooms = params.get('bathrooms');
    const limit = parseInt(params.get('limit') || '20');
    const offset = parseInt(params.get('offset') || '0');

    console.log('API Properties request:', { location, propertyType, listingType, minPrice, maxPrice, bedrooms, limit, offset });

    // Build query
    let query = supabase
      .from('properties')
      .select(`
        id,
        title,
        description,
        price,
        location,
        property_type,
        listing_type,
        bedrooms,
        bathrooms,
        size_sqft,
        images,
        amenities,
        latitude,
        longitude,
        property_status,
        created_at,
        agent_id
      `, { count: 'exact' });

    // Apply filters
    if (location) {
      query = query.ilike('location', `%${location}%`);
    }
    if (propertyType) {
      query = query.eq('property_type', propertyType);
    }
    if (listingType) {
      query = query.eq('listing_type', listingType);
    }
    if (minPrice) {
      query = query.gte('price', parseFloat(minPrice));
    }
    if (maxPrice) {
      query = query.lte('price', parseFloat(maxPrice));
    }
    if (bedrooms) {
      query = query.gte('bedrooms', parseInt(bedrooms));
    }
    if (bathrooms) {
      query = query.gte('bathrooms', parseInt(bathrooms));
    }

    // Apply pagination and ordering
    query = query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    const { data, error, count } = await query;

    if (error) {
      console.error('Database error:', error);
      return new Response(
        JSON.stringify({
          success: false,
          error: error.message,
        }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log(`Returning ${data?.length || 0} properties out of ${count} total`);

    return new Response(
      JSON.stringify({
        success: true,
        data: data || [],
        meta: {
          total: count || 0,
          limit,
          offset,
        }
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Server error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Internal server error',
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
