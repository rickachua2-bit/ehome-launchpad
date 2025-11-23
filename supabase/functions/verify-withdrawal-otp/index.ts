import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-app-session-token',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Parse request body with error handling
    let requestBody;
    try {
      const rawBody = await req.text();
      console.log('Raw request body:', rawBody);
      
      if (!rawBody || rawBody.trim() === '') {
        return new Response(
          JSON.stringify({ success: false, error: 'Request body is empty' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      requestBody = JSON.parse(rawBody);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid request format' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { otpId, otpCode } = requestBody;
    console.log('Verifying withdrawal OTP:', { otpId });

    if (!otpId || !otpCode) {
      return new Response(
        JSON.stringify({ success: false, error: 'OTP ID and code are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Use service role client
    const supabaseService = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Determine user identity
    const appSessionToken = req.headers.get('x-app-session-token');
    let userId: string | null = null;
    let userEmail: string | null = null;
    let walletSource: 'app' | 'supabase_auth' = 'supabase_auth';

    if (appSessionToken) {
      const { data: sessionData } = await supabaseService
        .from('user_sessions')
        .select('user_id, users ( email )')
        .eq('session_token', appSessionToken)
        .gt('expires_at', new Date().toISOString())
        .maybeSingle();

      if (!sessionData) {
        return new Response(
          JSON.stringify({ success: false, error: 'Invalid or expired session' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      userId = sessionData.user_id;
      // @ts-ignore
      userEmail = sessionData.users?.email ?? null;
      walletSource = 'app';
    } else {
      const authHeader = req.headers.get('Authorization');
      if (!authHeader) {
        return new Response(
          JSON.stringify({ success: false, error: 'Authentication required' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const supabase = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_ANON_KEY') ?? '',
        { global: { headers: { Authorization: authHeader } } }
      );

      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return new Response(
          JSON.stringify({ success: false, error: 'Invalid authentication' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      userId = user.id;
      userEmail = user.email ?? null;
      walletSource = 'supabase_auth';
    }

    // Get OTP record
    const { data: otpRecord, error: otpError } = await supabaseService
      .from('withdrawal_otp_codes')
      .select('*')
      .eq('id', otpId)
      .eq('user_id', userId)
      .single();

    if (otpError || !otpRecord) {
      console.error('OTP record not found:', otpError);
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid or expired verification code' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if already verified
    if (otpRecord.verified) {
      return new Response(
        JSON.stringify({ success: false, error: 'This code has already been used' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check expiration
    if (new Date(otpRecord.expires_at) < new Date()) {
      return new Response(
        JSON.stringify({ success: false, error: 'Verification code has expired. Please request a new one.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check max attempts
    if (otpRecord.attempts >= otpRecord.max_attempts) {
      return new Response(
        JSON.stringify({ success: false, error: 'Maximum attempts exceeded. Please request a new code.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify OTP
    if (otpRecord.otp_code !== otpCode.trim()) {
      // Increment attempts
      await supabaseService
        .from('withdrawal_otp_codes')
        .update({ attempts: otpRecord.attempts + 1 })
        .eq('id', otpId);

      const remainingAttempts = otpRecord.max_attempts - (otpRecord.attempts + 1);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: `Invalid verification code. ${remainingAttempts} attempt${remainingAttempts !== 1 ? 's' : ''} remaining.` 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Mark OTP as verified
    await supabaseService
      .from('withdrawal_otp_codes')
      .update({ 
        verified: true, 
        verified_at: new Date().toISOString() 
      })
      .eq('id', otpId);

    console.log('OTP verified successfully, processing withdrawal...');

    // Now process the withdrawal through process-withdrawal function
    const withdrawalResult = await supabaseService.functions.invoke('process-withdrawal', {
      headers: appSessionToken ? { 'x-app-session-token': appSessionToken } : undefined,
      body: {
        amount: otpRecord.withdrawal_amount,
        bankDetails: otpRecord.bank_details
      }
    });

    if (withdrawalResult.error) {
      throw withdrawalResult.error;
    }

    if (!withdrawalResult.data?.success) {
      throw new Error(withdrawalResult.data?.error || 'Withdrawal processing failed');
    }

    console.log('✅ Withdrawal completed successfully');

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Withdrawal completed successfully! Funds will arrive in 2-5 minutes.',
        data: withdrawalResult.data.data
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('OTP verification error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || 'Verification failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
