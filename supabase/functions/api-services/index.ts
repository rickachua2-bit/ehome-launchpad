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
    const category = params.get('category');
    const limit = parseInt(params.get('limit') || '50');

    console.log('API Services request:', { category, limit });

    // Build services query
    let query = supabase
      .from('services')
      .select(`
        id,
        name,
        description,
        category,
        base_price,
        price_unit,
        service_area,
        rating,
        total_reviews,
        is_verified,
        is_active,
        service_provider_name,
        provider_logo,
        provider_phone,
        provider_email,
        availability_status,
        response_time,
        completed_jobs,
        created_at
      `)
      .eq('is_active', true);

    if (category) {
      query = query.eq('category', category);
    }

    query = query.order('rating', { ascending: false }).limit(limit);

    const { data: services, error } = await query;

    if (error) {
      console.error('Services fetch error:', error);
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Returning ${services?.length || 0} services`);

    return new Response(
      JSON.stringify({ services: services || [] }),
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
