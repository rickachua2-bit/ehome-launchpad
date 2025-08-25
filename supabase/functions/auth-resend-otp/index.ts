import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") as string;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

interface ResendOTPRequest {
  email: string;
  purpose: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, purpose }: ResendOTPRequest = await req.json();

    if (!email || !purpose) {
      return new Response(
        JSON.stringify({ success: false, error: 'Email and purpose are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Get user ID if exists
    const { data: userData } = await supabase
      .from('users')
      .select('id')
      .eq('email', email.toLowerCase())
      .maybeSingle();

    // Get OTP settings
    const { data: authSettings } = await supabase
      .from('custom_auth_settings')
      .select('otp_expiry_minutes, max_otp_attempts')
      .maybeSingle();

    const expiryMinutes = authSettings?.otp_expiry_minutes || 10;
    const maxAttempts = authSettings?.max_otp_attempts || 5;

    // Generate new OTP
    const newCode = Math.floor(100000 + Math.random() * 900000).toString();
    const newExpiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000).toISOString();

    // Insert new OTP record
    const { error: insertError } = await supabase.from('otp_codes').insert({
      user_id: userData?.id || null,
      email: email.toLowerCase(),
      otp_code: newCode,
      purpose,
      expires_at: newExpiresAt,
      is_used: false,
      attempts: 0,
      max_attempts: maxAttempts,
    });

    if (insertError) {
      console.error('Error storing new OTP:', insertError);
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to generate new OTP' }),
        { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Send new OTP via Custom SMTP
    try {
      await supabase.functions.invoke('smtp-email-sender', {
        body: {
          to: email.toLowerCase(),
          subject: 'Your New eHomes OTP Code',
          html: `
            <div style="font-family: Arial, sans-serif; background:#0d1b12; padding:24px; color:#eafff3;">
              <div style="max-width:520px; margin:0 auto; background:#0f2a1a; border:1px solid #1f4d33; border-radius:12px; overflow:hidden;">
                <div style="padding:20px 24px; background:linear-gradient(135deg,#10b981,#059669); color:white;">
                  <h1 style="margin:0; font-size:20px;">eHomes Security</h1>
                </div>
                <div style="padding:24px;">
                  <h2 style="margin:0 0 8px; color:#34d399;">Your New eHomes OTP Code</h2>
                  <p style="margin:0 0 16px; color:#c7f6df;">Your previous OTP has expired. Here's your new OTP:</p>
                  <div style="font-size:32px; letter-spacing:8px; font-weight:700; background:#062a19; color:#a7f3d0; padding:16px; text-align:center; border:1px dashed #1f4d33; border-radius:10px;">
                    ${newCode}
                  </div>
                  <p style="margin:16px 0 8px; color:#9be8c8;">This code will expire in ${expiryMinutes} minutes.</p>
                  <p style="margin:8px 0 0; color:#7bdcb5; font-size:14px;">Please complete your verification to continue using eHomes.</p>
                </div>
                <div style="padding:16px 24px; background:#0b2115; color:#7bdcb5; font-size:12px;">
                  © ${new Date().getFullYear()} eHomes. All rights reserved.
                </div>
              </div>
            </div>
          `,
          text: `Your previous OTP has expired. Here's your new OTP: ${newCode}. It will expire in ${expiryMinutes} minutes. Please complete verification.`,
          template_type: 'otp'
        }
      });
    } catch (emailError) {
      console.error('Failed to send resend OTP via SMTP:', emailError);
      
      // Log failed email event
      await supabase.from('otp_events').insert({
        user_id: userData?.id || null,
        email: email.toLowerCase(),
        event_type: 'failed',
        otp_purpose: purpose,
        success: false,
        error_message: 'Failed to send resend OTP email',
        metadata: { reason: 'smtp_send_failed' }
      });

      return new Response(
        JSON.stringify({ success: false, error: 'Failed to send new OTP email' }),
        { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Log successful resend event
    await supabase.from('otp_events').insert({
      user_id: userData?.id || null,
      email: email.toLowerCase(),
      event_type: 'resent',
      otp_purpose: purpose,
      success: true,
      metadata: { 
        reason: 'manual_resend',
        expires_in_minutes: expiryMinutes,
        new_otp_generated: true
      }
    });

    console.log(`OTP resent successfully for ${email} with purpose ${purpose}`);

    return new Response(
      JSON.stringify({
        status: 'resent',
        success: true,
        message: 'A new OTP has been sent to your email.',
        expires_in: expiryMinutes * 60 // seconds
      }),
      { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );

  } catch (error: any) {
    console.error('OTP resend error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  }
});