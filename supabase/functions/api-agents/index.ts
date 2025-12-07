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
    const verified = params.get('verified') !== 'false'; // Default to verified only
    const subscriptionTier = params.get('tier');
    const limit = parseInt(params.get('limit') || '20');
    const offset = parseInt(params.get('offset') || '0');

    console.log('API Agents request:', { verified, subscriptionTier, limit, offset });

    // Build query
    let query = supabase
      .from('agents')
      .select(`
        id,
        name,
        email,
        phone,
        profile_image,
        banner_image,
        company_name,
        bio,
        is_verified,
        rating,
        total_reviews,
        trust_score,
        subscription_tier,
        completed_transactions,
        performance_score,
        social_links,
        website_url,
        created_at
      `, { count: 'exact' });

    // Apply filters
    if (verified) {
      query = query.eq('is_verified', true);
    }
    if (subscriptionTier) {
      query = query.eq('subscription_tier', subscriptionTier);
    }

    // Apply pagination and ordering
    query = query
      .order('rating', { ascending: false, nullsFirst: false })
      .order('trust_score', { ascending: false, nullsFirst: false })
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

    console.log(`Returning ${data?.length || 0} agents out of ${count} total`);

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
