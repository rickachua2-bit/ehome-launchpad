import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") as string;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

interface OTPRequest {
  email: string;
  purpose: string;
  user_id?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, purpose, user_id }: OTPRequest = await req.json();

    if (!email || !purpose) {
      return new Response(
        JSON.stringify({ error: 'Email and purpose are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Get OTP settings
    const { data: settings } = await supabase
      .from('otp_settings')
      .select('*')
      .single();

    if (!settings) {
      return new Response(
        JSON.stringify({ error: 'OTP settings not configured' }),
        { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Check if OTP is enabled for this purpose
    const purposeEnabled = settings[`${purpose}_enabled`];
    if (purposeEnabled === false) {
      return new Response(
        JSON.stringify({ error: `OTP is disabled for ${purpose}` }),
        { status: 403, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Check for existing active OTP
    const { data: existingOTP } = await supabase
      .from('otp_verifications')
      .select('*')
      .eq('email', email)
      .eq('purpose', purpose)
      .eq('is_used', false)
      .gt('expires_at', new Date().toISOString())
      .single();

    if (existingOTP) {
      return new Response(
        JSON.stringify({ 
          error: 'An active OTP already exists. Please wait before requesting a new one.',
          existing_otp: true 
        }),
        { status: 429, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Generate new OTP
    const otpCode = generateOTP();
    const expiresAt = new Date(Date.now() + settings.otp_expiry_minutes * 60 * 1000);

    // Store OTP in database
    const { data: otpRecord, error: insertError } = await supabase
      .from('otp_verifications')
      .insert({
        user_id: user_id || null,
        email,
        otp_code: otpCode,
        purpose,
        expires_at: expiresAt.toISOString(),
        max_attempts: settings.max_attempts
      })
      .select()
      .single();

    if (insertError) {
      console.error('Error storing OTP:', insertError);
      return new Response(
        JSON.stringify({ error: 'Failed to generate OTP' }),
        { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Send OTP via email using SMTP sender
    const emailPayload = {
      template_type: 'otp_verification',
      recipient_email: email,
      variables: {
        verification_code: otpCode,
        user_name: email,
        company_name: 'eHomes',
        support_email: 'support@ehomes.com'
      },
      user_id
    };

    const emailResponse = await supabase.functions.invoke('smtp-email-sender', {
      body: emailPayload
    });

    if (emailResponse.error) {
      console.error('Error sending OTP email:', emailResponse.error);
      // Don't fail the request if email fails, but log it
    }

    console.log(`OTP generated for ${email} with purpose ${purpose}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'OTP sent successfully',
        expires_in_minutes: settings.otp_expiry_minutes,
        otp_id: otpRecord.id
      }),
      { 
        status: 200, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );

  } catch (error: any) {
    console.error('OTP generation error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );
  }
});