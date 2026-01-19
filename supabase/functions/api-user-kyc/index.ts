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
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const url = new URL(req.url);
    const token = url.searchParams.get('token');
    const userId = url.searchParams.get('userId');

    // Validate request
    if (!token && !userId) {
      return new Response(
        JSON.stringify({ error: 'token or userId is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let targetUserId = userId;

    // If token provided, validate and get userId
    if (token) {
      const { data: session, error: sessionError } = await supabase
        .from('user_sessions')
        .select('user_id, expires_at')
        .eq('session_token', token)
        .single();

      if (sessionError || !session) {
        return new Response(
          JSON.stringify({ error: 'Invalid or expired token' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (new Date(session.expires_at) < new Date()) {
        return new Response(
          JSON.stringify({ error: 'Token expired' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      targetUserId = session.user_id;
    }

    console.log('API User KYC request:', req.method, 'for:', targetUserId);

    if (req.method === 'GET') {
      // Fetch KYC status and details
      const { data: user, error: userError } = await supabase
        .from('users')
        .select(`
          id,
          kyc_tier,
          kyc_tier_updated_at,
          kyc_tier_change_reason,
          verification_status,
          is_verified,
          nin_number,
          tin_number,
          government_id_number
        `)
        .eq('id', targetUserId)
        .single();

      if (userError) {
        return new Response(
          JSON.stringify({ error: userError.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Fetch user documents for KYC
      const { data: documents } = await supabase
        .from('user_documents')
        .select('*')
        .eq('user_id', targetUserId)
        .order('created_at', { ascending: false });

      // Fetch verification status if exists
      const { data: verification } = await supabase
        .from('user_verification_status')
        .select('*')
        .eq('user_id', targetUserId)
        .single();

      // Define KYC tier requirements
      const tierRequirements = {
        tier_0: { name: 'Basic', requirements: ['Email verification'], limits: { transaction: 50000, daily: 50000 } },
        tier_1: { name: 'Standard', requirements: ['Phone verification', 'BVN or NIN'], limits: { transaction: 500000, daily: 1000000 } },
        tier_2: { name: 'Premium', requirements: ['Valid ID document', 'Proof of address'], limits: { transaction: 5000000, daily: 10000000 } },
        tier_3: { name: 'VIP', requirements: ['Full verification', 'Enhanced due diligence'], limits: { transaction: 50000000, daily: 100000000 } },
      };

      return new Response(
        JSON.stringify({
          kyc: {
            current_tier: user.kyc_tier,
            tier_name: tierRequirements[user.kyc_tier as keyof typeof tierRequirements]?.name || 'Unknown',
            is_verified: user.is_verified,
            verification_status: user.verification_status,
            updated_at: user.kyc_tier_updated_at,
            change_reason: user.kyc_tier_change_reason,
            limits: tierRequirements[user.kyc_tier as keyof typeof tierRequirements]?.limits,
          },
          documents: documents || [],
          verification: verification || null,
          tier_requirements: tierRequirements,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (req.method === 'POST') {
      // Submit KYC information
      const body = await req.json();
      const { nin_number, tin_number, government_id_number } = body;

      const updateData: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      };

      if (nin_number) updateData.nin_number = nin_number;
      if (tin_number) updateData.tin_number = tin_number;
      if (government_id_number) updateData.government_id_number = government_id_number;

      // Update verification status to pending
      updateData.verification_status = 'pending';

      const { error: updateError } = await supabase
        .from('users')
        .update(updateData)
        .eq('id', targetUserId);

      if (updateError) {
        return new Response(
          JSON.stringify({ error: updateError.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ success: true, message: 'KYC information submitted for verification' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Server error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
