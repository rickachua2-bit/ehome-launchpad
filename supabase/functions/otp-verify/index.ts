import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";
import { verify as verifyScrypt } from "https://deno.land/x/scrypt@v4.2.1/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") as string;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

interface OTPVerifyRequest {
  email: string;
  otp_code: string;
  purpose: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, otp_code, purpose }: OTPVerifyRequest = await req.json();

    if (!email || !otp_code || !purpose) {
      return new Response(
        JSON.stringify({ error: 'Email, OTP code, and purpose are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Find the OTP record
    const { data: otpRecord, error: fetchError } = await supabase
      .from('otp_verifications')
      .select('*')
      .eq('email', email)
      .eq('purpose', purpose)
      .eq('is_used', false)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (fetchError || !otpRecord) {
      return new Response(
        JSON.stringify({ 
          error: 'No valid OTP found for this email and purpose',
          valid: false 
        }),
        { status: 404, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Check if OTP has expired
    const now = new Date();
    const expiresAt = new Date(otpRecord.expires_at);
    
    if (now > expiresAt) {
      return new Response(
        JSON.stringify({ 
          error: 'OTP has expired. Please request a new one.',
          valid: false,
          expired: true 
        }),
        { status: 410, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Check if maximum attempts exceeded
    if (otpRecord.attempts >= otpRecord.max_attempts) {
      return new Response(
        JSON.stringify({ 
          error: 'Maximum verification attempts exceeded. Please request a new OTP.',
          valid: false,
          max_attempts_exceeded: true 
        }),
        { status: 429, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Verify the OTP code
    if (otpRecord.otp_code !== otp_code) {
      // Increment attempt count
      await supabase
        .from('otp_verifications')
        .update({ 
          attempts: otpRecord.attempts + 1,
          updated_at: new Date().toISOString()
        })
        .eq('id', otpRecord.id);

      const remainingAttempts = otpRecord.max_attempts - (otpRecord.attempts + 1);
      
      return new Response(
        JSON.stringify({ 
          error: 'Invalid OTP code',
          valid: false,
          remaining_attempts: remainingAttempts
        }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // OTP is valid - mark it as used
    const { error: updateError } = await supabase
      .from('otp_verifications')
      .update({ 
        is_used: true,
        updated_at: new Date().toISOString()
      })
      .eq('id', otpRecord.id);

    if (updateError) {
      console.error('Error marking OTP as used:', updateError);
      return new Response(
        JSON.stringify({ error: 'Failed to process OTP verification' }),
        { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    console.log(`OTP verified successfully for ${email} with purpose ${purpose}`);

    return new Response(
      JSON.stringify({ 
        success: true,
        valid: true,
        message: 'OTP verified successfully',
        user_id: otpRecord.user_id
      }),
      { 
        status: 200, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );

  } catch (error: any) {
    console.error('OTP verification error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );
  }
});