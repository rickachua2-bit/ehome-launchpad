import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface VerifyOTPRequest {
  email: string;
  otp_code: string;
  purpose: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { 
      status: 405, 
      headers: corsHeaders 
    });
  }

  try {
    // Create Supabase client with service role key (bypasses RLS)
    const supabaseServiceRole = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { email, otp_code, purpose }: VerifyOTPRequest = await req.json();

    // Validate required fields
    if (!email || !otp_code || !purpose) {
      return new Response(
        JSON.stringify({ success: false, error: 'Missing required fields' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get OTP record
    const { data: otpData, error: otpError } = await supabaseServiceRole
      .from('otp_codes')
      .select('*')
      .eq('email', email.toLowerCase())
      .eq('purpose', purpose)
      .eq('is_used', false)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (otpError || !otpData) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid or expired OTP' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check attempts
    if (otpData.attempts >= otpData.max_attempts) {
      return new Response(
        JSON.stringify({ success: false, error: 'Maximum OTP attempts exceeded' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify OTP code
    if (otpData.otp_code !== otp_code) {
      // Increment attempts
      await supabaseServiceRole
        .from('otp_codes')
        .update({ attempts: otpData.attempts + 1 })
        .eq('id', otpData.id);

      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Invalid OTP code',
          remaining_attempts: otpData.max_attempts - (otpData.attempts + 1)
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Mark OTP as used
    await supabaseServiceRole
      .from('otp_codes')
      .update({ is_used: true })
      .eq('id', otpData.id);

    // Handle different purposes
    if (purpose === 'signup') {
      // Mark user as verified
      const { error: updateError } = await supabaseServiceRole
        .from('users')
        .update({ is_verified: true })
        .eq('id', otpData.user_id);

      if (updateError) {
        console.error('User verification error:', updateError);
        return new Response(
          JSON.stringify({ success: false, error: 'Failed to verify account' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Get updated user data
      const { data: userData, error: userError } = await supabaseServiceRole
        .from('users')
        .select('*')
        .eq('id', otpData.user_id)
        .single();

      if (userError || !userData) {
        return new Response(
          JSON.stringify({ success: false, error: 'Failed to retrieve user data' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Trigger automated verification for business roles
      if (['agent', 'developer', 'vendor', 'logistics_provider'].includes(userData.role)) {
        try {
          console.log(`Triggering automated verification for user ${userData.id}`);
          await supabaseServiceRole.functions.invoke('automated-document-verification', {
            body: { 
              userId: userData.id,
              triggerAutoVerification: true
            }
          });
        } catch (verificationError) {
          console.error('Exception during automated verification:', verificationError);
          // Don't fail the OTP process if verification fails
        }
      }

      // Send tier notification for successful signup
      try {
        await supabaseServiceRole.functions.invoke('kyc-tier-notifications', {
          body: {
            user_id: userData.id,
            notification_type: 'upgrade_pending',
            new_tier: userData.role === 'end_user' ? 'tier_1_basic' : 
                     userData.role === 'vendor' ? 'tier_2_business_lite' : 'tier_3_verified_business'
          }
        });
      } catch (notificationError) {
        console.error('Failed to send tier notification:', notificationError);
        // Don't fail the process if notification fails
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Account verified successfully',
          user: userData
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // For other purposes (login, password_reset, etc.)
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'OTP verified successfully'
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('OTP verification error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});