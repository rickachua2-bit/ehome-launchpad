import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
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
    const type = params.get('type') || 'all'; // sale | rent | all
    const search = params.get('search');
    const limit = parseInt(params.get('limit') || '10');
    const page = parseInt(params.get('page') || '1');
    const offset = (page - 1) * limit;

    console.log('API Properties request:', { type, search, limit, page });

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

    // Filter by type (sale/rent)
    if (type === 'sale') {
      query = query.eq('listing_type', 'sale');
    } else if (type === 'rent') {
      query = query.eq('listing_type', 'rent');
    }

    // Search filter
    if (search) {
      query = query.or(`title.ilike.%${search}%,location.ilike.%${search}%,description.ilike.%${search}%`);
    }

    // Apply pagination and ordering
    query = query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    const { data, error, count } = await query;

    if (error) {
      console.error('Database error:', error);
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Returning ${data?.length || 0} properties out of ${count} total`);

    return new Response(
      JSON.stringify({
        properties: data || [],
        total: count || 0,
        page,
        limit,
        totalPages: Math.ceil((count || 0) / limit)
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Server error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
