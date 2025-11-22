import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.0';
import { corsHeaders } from '../_shared/cors.ts';

interface DuplicateCheckRequest {
  location: string;
  property_type: string;
  bedrooms: number;
  bathrooms: number;
  latitude?: number;
  longitude?: number;
  property_id?: string; // For edit mode
}

interface DuplicateProperty {
  property_id: string;
  similarity_score: number;
  detection_method: string;
  agent_id: string;
  agent_name: string;
  agent_email: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get request body
    const requestData: DuplicateCheckRequest = await req.json();
    console.log('Duplicate check request:', requestData);

    const {
      location,
      property_type,
      bedrooms,
      bathrooms,
      latitude,
      longitude,
      property_id
    } = requestData;

    // Validate required fields
    if (!location || !property_type) {
      return new Response(
        JSON.stringify({ 
          error: 'Missing required fields: location and property_type are required' 
        }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Generate property fingerprint using the DB function
    const { data: fingerprintData, error: fingerprintError } = await supabase
      .rpc('generate_property_fingerprint', {
        p_address: location,
        p_property_type: property_type,
        p_bedrooms: bedrooms || 0,
        p_bathrooms: bathrooms || 0
      });

    if (fingerprintError) {
      console.error('Fingerprint generation error:', fingerprintError);
      throw fingerprintError;
    }

    const fingerprint = fingerprintData as string;
    console.log('Generated fingerprint:', fingerprint);

    // Prepare geo location
    let geoLocation = null;
    if (latitude && longitude) {
      geoLocation = `POINT(${longitude} ${latitude})`;
    }

    // Find duplicates using the DB function
    const { data: duplicates, error: duplicateError } = await supabase
      .rpc('find_duplicate_properties', {
        p_property_id: property_id || '00000000-0000-0000-0000-000000000000',
        p_fingerprint: fingerprint,
        p_geo_location: geoLocation,
        p_bedrooms: bedrooms || 0,
        p_bathrooms: bathrooms || 0,
        p_property_type: property_type
      });

    if (duplicateError) {
      console.error('Duplicate search error:', duplicateError);
      throw duplicateError;
    }

    console.log(`Found ${duplicates?.length || 0} potential duplicates`);

    // If duplicates found, get detailed property information
    let detailedDuplicates = [];
    if (duplicates && duplicates.length > 0) {
      const propertyIds = duplicates.map((d: DuplicateProperty) => d.property_id);
      
      const { data: properties, error: propertiesError } = await supabase
        .from('properties')
        .select('id, title, location, price, property_type, bedrooms, bathrooms, images, availability')
        .in('id', propertyIds);

      if (propertiesError) {
        console.error('Properties fetch error:', propertiesError);
        throw propertiesError;
      }

      // Merge duplicate info with property details
      detailedDuplicates = duplicates.map((dup: DuplicateProperty) => {
        const property = properties?.find(p => p.id === dup.property_id);
        return {
          ...dup,
          property: property || null
        };
      });

      // If high-confidence duplicate found (score >= 90), create duplicate group record
      const highConfidenceDuplicates = duplicates.filter((d: DuplicateProperty) => d.similarity_score >= 90);
      
      if (highConfidenceDuplicates.length > 0) {
        console.log('Creating duplicate group record for high-confidence matches');
        
        // Create duplicate group entry
        const { error: groupError } = await supabase
          .from('property_duplicate_groups')
          .insert({
            master_property_id: highConfidenceDuplicates[0].property_id,
            duplicate_property_ids: [property_id].filter(Boolean),
            status: 'pending_review',
            similarity_score: highConfidenceDuplicates[0].similarity_score,
            detection_method: highConfidenceDuplicates[0].detection_method
          });

        if (groupError) {
          console.error('Failed to create duplicate group:', groupError);
          // Don't throw - this is just for admin tracking
        }
      }
    }

    return new Response(
      JSON.stringify({
        has_duplicates: detailedDuplicates.length > 0,
        duplicate_count: detailedDuplicates.length,
        duplicates: detailedDuplicates,
        fingerprint: fingerprint
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error in detect-property-duplicates:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Internal server error',
        has_duplicates: false,
        duplicate_count: 0,
        duplicates: []
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
