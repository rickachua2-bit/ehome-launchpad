import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-app-session-token',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { otpCode } = await req.json();
    
    if (!otpCode || otpCode.length !== 6) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid OTP format' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Initialize Supabase client
    const supabaseService = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Get user from session - support both app session and Supabase auth
    const appSessionToken = req.headers.get('x-app-session-token');
    const authHeader = req.headers.get('Authorization');
    let userId: string | null = null;

    if (appSessionToken) {
      // Try app session first
      const { data: sessionData } = await supabaseService
        .from('user_sessions')
        .select('user_id')
        .eq('session_token', appSessionToken)
        .gt('expires_at', new Date().toISOString())
        .maybeSingle();

      if (sessionData) {
        userId = sessionData.user_id;
      }
    } else if (authHeader) {
      // Fallback to Supabase auth
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_ANON_KEY') ?? '',
        { global: { headers: { Authorization: authHeader } } }
      );

      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (!authError && user) {
        userId = user.id;
      }
    }

    if (!userId) {
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Find the OTP record
    const { data: otpRecord, error: fetchError } = await supabaseService
      .from('withdrawal_otp_codes')
      .select('*')
      .eq('user_id', userId)
      .eq('otp_code', otpCode)
      .eq('verified', false)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (fetchError || !otpRecord) {
      console.error('OTP not found or expired:', fetchError);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Invalid or expired OTP code' 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check attempts
    if (otpRecord.attempts >= otpRecord.max_attempts) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Maximum verification attempts exceeded. Please request a new code.' 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Increment attempts
    const newAttempts = otpRecord.attempts + 1;
    
    // Mark as verified
    const { error: updateError } = await supabaseService
      .from('withdrawal_otp_codes')
      .update({
        verified: true,
        verified_at: new Date().toISOString(),
        attempts: newAttempts
      })
      .eq('id', otpRecord.id);

    if (updateError) {
      console.error('Failed to update OTP record:', updateError);
      return new Response(
        JSON.stringify({ success: false, error: 'Verification failed' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Withdrawal OTP verified successfully for user:', userId);

    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'OTP verified successfully',
        amount: otpRecord.withdrawal_amount,
        bankDetails: otpRecord.bank_details
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Withdrawal OTP verification error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
