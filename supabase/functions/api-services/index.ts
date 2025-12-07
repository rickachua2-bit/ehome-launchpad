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
    const category = params.get('category');
    const location = params.get('location');
    const featured = params.get('featured') === 'true';
    const limit = parseInt(params.get('limit') || '20');
    const offset = parseInt(params.get('offset') || '0');

    console.log('API Services request:', { category, location, featured, limit, offset });

    // Fetch service categories
    const { data: categories, error: categoriesError } = await supabase
      .from('service_categories')
      .select('id, name, description, icon, is_active')
      .eq('is_active', true)
      .order('name');

    if (categoriesError) {
      console.error('Categories fetch error:', categoriesError);
    }

    // Build services query
    let servicesQuery = supabase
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
      `, { count: 'exact' })
      .eq('is_active', true);

    // Apply filters
    if (category) {
      servicesQuery = servicesQuery.eq('category', category);
    }
    if (location) {
      servicesQuery = servicesQuery.ilike('service_area', `%${location}%`);
    }
    if (featured) {
      servicesQuery = servicesQuery.eq('is_featured', true);
    }

    // Apply pagination and ordering
    servicesQuery = servicesQuery
      .order('rating', { ascending: false })
      .range(offset, offset + limit - 1);

    const { data: services, error: servicesError, count } = await servicesQuery;

    if (servicesError) {
      console.error('Services fetch error:', servicesError);
      return new Response(
        JSON.stringify({
          success: false,
          error: servicesError.message,
        }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log(`Returning ${services?.length || 0} services out of ${count} total`);

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          categories: categories || [],
          services: services || [],
        },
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
