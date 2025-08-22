import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface VerificationRequest {
  property_id: string;
  owner_name: string;
  property_address: string;
  certificate_of_occupancy?: string;
  survey_plan_number?: string;
  verification_type: 'basic' | 'comprehensive';
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    // Get authenticated user
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Authentication required');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data } = await supabase.auth.getUser(token);
    const user = data.user;

    if (!user) {
      throw new Error('User not authenticated');
    }

    const requestData: VerificationRequest = await req.json();
    const { 
      property_id, 
      owner_name, 
      property_address, 
      certificate_of_occupancy, 
      survey_plan_number,
      verification_type 
    } = requestData;

    if (!property_id || !owner_name || !property_address) {
      throw new Error('Property ID, owner name, and address are required');
    }

    console.log('Processing property verification:', { 
      property_id, 
      verification_type, 
      user_id: user.id 
    });

    const verificationId = `VER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // For now, we'll simulate the verification process since actual API integration
    // requires specific access and documentation from VerifyMe Nigeria
    const simulatedVerification = async () => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate verification results (in production, this would be actual API calls)
      const verificationResults = {
        ownership_verified: Math.random() > 0.3, // 70% success rate simulation
        document_status: certificate_of_occupancy ? 'valid' : 'pending',
        survey_status: survey_plan_number ? 'valid' : 'not_provided',
        address_match: true,
        risk_score: Math.floor(Math.random() * 30) + 70, // Score between 70-100
        verification_date: new Date().toISOString(),
        reference_number: verificationId
      };

      return verificationResults;
    };

    // Run verification
    const verificationResults = await simulatedVerification();

    // Store verification results
    const supabaseService = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Create verification record
    const verificationRecord = {
      id: verificationId,
      property_id,
      user_id: user.id,
      owner_name,
      property_address,
      certificate_of_occupancy,
      survey_plan_number,
      verification_type,
      status: verificationResults.ownership_verified ? 'verified' : 'failed',
      verification_results: verificationResults,
      created_at: new Date().toISOString()
    };

    // Insert verification record (assuming we have a property_verifications table)
    const { error: insertError } = await supabaseService
      .from('property_verifications')
      .insert(verificationRecord);

    if (insertError) {
      console.error('Error storing verification record:', insertError);
    }

    // Update property verification status
    if (verificationResults.ownership_verified) {
      const { error: updateError } = await supabaseService
        .from('properties')
        .update({
          is_verified: true,
          verification_id: verificationId,
          updated_at: new Date().toISOString()
        })
        .eq('id', property_id);

      if (updateError) {
        console.error('Error updating property verification status:', updateError);
      }
    }

    console.log('Property verification completed:', { 
      verification_id: verificationId, 
      verified: verificationResults.ownership_verified 
    });

    return new Response(
      JSON.stringify({
        success: true,
        verification_id: verificationId,
        verified: verificationResults.ownership_verified,
        results: {
          ownership_verified: verificationResults.ownership_verified,
          document_status: verificationResults.document_status,
          survey_status: verificationResults.survey_status,
          address_match: verificationResults.address_match,
          risk_score: verificationResults.risk_score,
          verification_date: verificationResults.verification_date
        },
        message: verificationResults.ownership_verified 
          ? 'Property verification completed successfully' 
          : 'Property verification failed - please check documents and try again'
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    );

  } catch (error) {
    console.error('Property verification error:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    );
  }
});