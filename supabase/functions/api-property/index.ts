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
    const propertyId = url.searchParams.get('id');

    if (!propertyId) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Property ID is required. Use ?id=<property-uuid>',
        }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log('API Property request for ID:', propertyId);

    // Fetch property with agent details
    const { data: property, error: propertyError } = await supabase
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
        year_built,
        parking_spaces,
        floor_number,
        total_floors,
        furnished,
        pet_friendly,
        features,
        video_url,
        virtual_tour_url,
        created_at,
        updated_at,
        agent_id
      `)
      .eq('id', propertyId)
      .single();

    if (propertyError) {
      console.error('Property fetch error:', propertyError);
      return new Response(
        JSON.stringify({
          success: false,
          error: propertyError.code === 'PGRST116' ? 'Property not found' : propertyError.message,
        }),
        { 
          status: propertyError.code === 'PGRST116' ? 404 : 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Fetch agent details if agent_id exists
    let agent = null;
    if (property.agent_id) {
      const { data: agentData } = await supabase
        .from('agents')
        .select(`
          id,
          name,
          email,
          phone,
          profile_image,
          company_name,
          is_verified,
          rating,
          total_reviews,
          trust_score,
          subscription_tier
        `)
        .eq('id', property.agent_id)
        .single();
      
      agent = agentData;
    }

    console.log('Returning property:', property.title);

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          ...property,
          agent,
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
