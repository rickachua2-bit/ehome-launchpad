import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    // Get authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabaseClient.auth.getUser();

    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    const { otp_code, otp_type } = await req.json();

    if (!otp_code || !otp_type) {
      throw new Error('OTP code and type are required');
    }

    // Find the OTP record
    const { data: otpRecords, error: findError } = await supabaseClient
      .from('otp_verifications')
      .select('*')
      .eq('user_id', user.id)
      .eq('otp_type', otp_type)
      .eq('verified', false)
      .order('created_at', { ascending: false })
      .limit(1);

    if (findError || !otpRecords || otpRecords.length === 0) {
      console.error('No OTP found:', findError);
      
      // Log failed attempt
      await supabaseClient.from('otp_activity_log').insert({
        user_id: user.id,
        otp_type,
        action: 'failed',
        metadata: { reason: 'no_otp_found' },
      });

      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'No valid OTP found. Please request a new one.' 
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    const otpRecord = otpRecords[0];

    // Check if OTP has expired
    const now = new Date();
    const expiresAt = new Date(otpRecord.expires_at);
    if (now > expiresAt) {
      // Mark as expired
      await supabaseClient
        .from('otp_verifications')
        .update({ verified: true })
        .eq('id', otpRecord.id);

      // Log expired attempt
      await supabaseClient.from('otp_activity_log').insert({
        user_id: user.id,
        otp_type,
        action: 'expired',
        metadata: { otp_id: otpRecord.id },
      });

      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'OTP has expired. Please request a new one.' 
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    // Check max attempts
    if (otpRecord.attempts >= otpRecord.max_attempts) {
      // Mark as used to prevent further attempts
      await supabaseClient
        .from('otp_verifications')
        .update({ verified: true })
        .eq('id', otpRecord.id);

      // Log failed attempt
      await supabaseClient.from('otp_activity_log').insert({
        user_id: user.id,
        otp_type,
        action: 'failed',
        metadata: { reason: 'max_attempts_exceeded', otp_id: otpRecord.id },
      });

      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Maximum attempts exceeded. Please request a new OTP.' 
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    // Verify OTP code
    if (otpRecord.otp_code !== otp_code) {
      // Increment attempts
      const { error: updateError } = await supabaseClient
        .from('otp_verifications')
        .update({ attempts: otpRecord.attempts + 1 })
        .eq('id', otpRecord.id);

      if (updateError) {
        console.error('Error updating attempts:', updateError);
      }

      // Log failed attempt
      await supabaseClient.from('otp_activity_log').insert({
        user_id: user.id,
        otp_type,
        action: 'failed',
        metadata: { 
          reason: 'invalid_code', 
          otp_id: otpRecord.id,
          attempts_remaining: otpRecord.max_attempts - (otpRecord.attempts + 1)
        },
      });

      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Invalid OTP code.',
          attempts_remaining: otpRecord.max_attempts - (otpRecord.attempts + 1)
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    // OTP is valid - mark as verified
    const { error: verifyError } = await supabaseClient
      .from('otp_verifications')
      .update({ 
        verified: true,
        verified_at: new Date().toISOString()
      })
      .eq('id', otpRecord.id);

    if (verifyError) {
      console.error('Error verifying OTP:', verifyError);
      throw new Error('Failed to verify OTP');
    }

    // Log successful verification
    await supabaseClient.from('otp_activity_log').insert({
      user_id: user.id,
      otp_type,
      action: 'verified',
      metadata: { otp_id: otpRecord.id },
    });

    // Get current session to store verification
    const { data: { session }, error: sessionError } = await supabaseClient.auth.getSession();
    
    if (!sessionError && session) {
      // Store OTP verification for this session
      const { error: verificationError } = await supabaseClient
        .from('otp_verified_sessions')
        .insert({
          user_id: user.id,
          session_id: session.access_token.substring(0, 50), // Use part of token as session ID
          verified_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
        });

      if (verificationError) {
        console.error('Error storing OTP verification:', verificationError);
      }
    }

    console.log(`OTP verified for user ${user.id}, type: ${otp_type}`);

    return new Response(
      JSON.stringify({
        success: true,
        message: 'OTP verified successfully',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error in verify-otp:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
