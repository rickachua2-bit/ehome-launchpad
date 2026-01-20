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

    if (!token) {
      return new Response(
        JSON.stringify({ error: 'Authentication token is required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate token
    const { data: session, error: sessionError } = await supabase
      .from('user_sessions')
      .select('user_id, expires_at')
      .eq('session_token', token)
      .single();

    if (sessionError || !session || new Date(session.expires_at) < new Date()) {
      return new Response(
        JSON.stringify({ error: 'Invalid or expired token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (req.method === 'GET') {
      const action = url.searchParams.get('action');

      if (action === 'code') {
        // Get or generate referral code
        let { data: referral } = await supabase
          .from('referral_codes')
          .select('*')
          .eq('user_id', session.user_id)
          .single();

        if (!referral) {
          // Generate new referral code
          const code = `REF${session.user_id.substring(0, 8).toUpperCase()}`;
          const { data: newReferral, error } = await supabase
            .from('referral_codes')
            .insert({
              user_id: session.user_id,
              code,
              is_active: true
            })
            .select()
            .single();

          if (error) {
            return new Response(
              JSON.stringify({ error: error.message }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
          referral = newReferral;
        }

        return new Response(
          JSON.stringify({ referral }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (action === 'stats') {
        // Get referral stats
        const { data: referrals, error } = await supabase
          .from('referrals')
          .select('*', { count: 'exact' })
          .eq('referrer_id', session.user_id);

        const completedReferrals = referrals?.filter(r => r.status === 'completed') || [];
        const pendingReferrals = referrals?.filter(r => r.status === 'pending') || [];
        const totalEarnings = completedReferrals.reduce((sum, r) => sum + (r.reward_amount || 0), 0);

        return new Response(
          JSON.stringify({ 
            stats: {
              totalReferrals: referrals?.length || 0,
              completedReferrals: completedReferrals.length,
              pendingReferrals: pendingReferrals.length,
              totalEarnings
            }
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // List referrals
      const limit = parseInt(url.searchParams.get('limit') || '20');
      const page = parseInt(url.searchParams.get('page') || '1');
      const offset = (page - 1) * limit;

      const { data: referrals, error, count } = await supabase
        .from('referrals')
        .select('*', { count: 'exact' })
        .eq('referrer_id', session.user_id)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) {
        return new Response(
          JSON.stringify({ error: error.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ 
          referrals, 
          total: count,
          page,
          limit,
          totalPages: Math.ceil((count || 0) / limit)
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (req.method === 'POST') {
      const body = await req.json();
      const { referral_code } = body;

      if (!referral_code) {
        return new Response(
          JSON.stringify({ error: 'Referral code is required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Find referral code
      const { data: codeData, error: codeError } = await supabase
        .from('referral_codes')
        .select('*')
        .eq('code', referral_code.toUpperCase())
        .eq('is_active', true)
        .single();

      if (codeError || !codeData) {
        return new Response(
          JSON.stringify({ error: 'Invalid referral code' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (codeData.user_id === session.user_id) {
        return new Response(
          JSON.stringify({ error: 'Cannot use your own referral code' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Check if already referred
      const { data: existingReferral } = await supabase
        .from('referrals')
        .select('id')
        .eq('referred_id', session.user_id)
        .single();

      if (existingReferral) {
        return new Response(
          JSON.stringify({ error: 'You have already been referred' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Create referral
      const { data: referral, error } = await supabase
        .from('referrals')
        .insert({
          referrer_id: codeData.user_id,
          referred_id: session.user_id,
          referral_code_id: codeData.id,
          status: 'pending'
        })
        .select()
        .single();

      if (error) {
        return new Response(
          JSON.stringify({ error: error.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ success: true, referral }),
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
