import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";
import { hash } from "https://deno.land/x/scrypt@v4.2.1/mod.ts";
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
    const hashedCode = await hash(otpCode);
    const expiryMinutes = settings.otp_expiry_minutes || 5;
    const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

    // Store OTP in database (hashed)
    const { data: otpRecord, error: insertError } = await supabase
      .from('otp_verifications')
      .insert({
        user_id: user_id || null,
        email,
        otp_code: hashedCode,
        purpose,
        expires_at: expiresAt.toISOString(),
        attempts: 0,
        is_used: false,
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

    // Send OTP via SMTP system
    const { data: emailResult, error: emailError } = await supabase.functions.invoke('smtp-email-sender', {
      body: {
        to: email,
        subject: `Your eHomes ${getPurposeDisplayName(purpose)} Code`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f9f9f9; padding: 20px;">
            <div style="background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
              <div style="width: 60px; height: 60px; background-color: rgba(255,255,255,0.2); border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
                <span style="font-size: 24px;">🔐</span>
              </div>
              <h1 style="margin: 0; font-size: 28px; font-weight: 600;">eHomes Verification</h1>
              <p style="margin: 10px 0 0; opacity: 0.9; font-size: 16px;">${getPurposeDisplayName(purpose)}</p>
            </div>
            <div style="background-color: white; padding: 40px; border-radius: 0 0 12px 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
              <h2 style="color: #1f2937; margin: 0 0 24px; font-size: 20px; font-weight: 600;">Your Security Code</h2>
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
                Here's your verification code for ${getPurposeDisplayName(purpose).toLowerCase()}:
              </p>
              <div style="text-align: center; margin: 30px 0;">
                <div style="display: inline-block; background: linear-gradient(135deg, #f0fdf4, #d1fae5); border: 2px solid #10b981; border-radius: 12px; padding: 20px 30px;">
                  <span style="font-size: 32px; font-weight: 700; color: #059669; letter-spacing: 4px; font-family: 'Courier New', monospace;">${otpCode}</span>
                </div>
              </div>
              <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; border-radius: 0 8px 8px 0; margin: 24px 0;">
                <p style="margin: 0; color: #92400e; font-size: 14px; font-weight: 500;">
                  ⚠️ <strong>Security Notice:</strong> This code expires in ${expiryMinutes} minutes. Never share this code with anyone.
                </p>
              </div>
              <div style="margin-top: 40px; padding-top: 24px; border-top: 2px solid #f3f4f6;">
                <p style="color: #6b7280; font-size: 14px; margin: 0 0 8px;">
                  📧 This code was sent to: <strong>${email}</strong>
                </p>
                <p style="color: #6b7280; font-size: 14px; margin: 0;">
                  🕒 Requested at: ${new Date().toLocaleString('en-US', { 
                    timeZone: 'UTC',
                    year: 'numeric',
                    month: 'long', 
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    timeZoneName: 'short'
                  })}
                </p>
              </div>
              <div style="margin-top: 30px; padding: 20px; background-color: #f9fafb; border-radius: 8px; text-align: center;">
                <p style="color: #6b7280; font-size: 12px; margin: 0 0 8px;">
                  If you didn't request this verification code, please ignore this email or contact our support team.
                </p>
                <p style="color: #6b7280; font-size: 12px; margin: 0; font-weight: 500;">
                  © 2024 eHomes Platform • Secure Property & Financial Services
                </p>
              </div>
            </div>
          </div>
        `,
        template_type: 'otp',
        purpose: purpose
      }
    });

    if (emailError) {
      console.error(`OTP email sending failed for ${email} [${purpose}] at ${new Date().toISOString()}:`, emailError);
      return new Response(
        JSON.stringify({ success: false, error: 'Unable to send OTP. Please try again.' }),
        { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    console.log(`OTP sent successfully for ${email} [${purpose}] at ${new Date().toISOString()}`);

function getPurposeDisplayName(purpose: string): string {
  const purposes = {
    'signup': 'Account Verification',
    'login': 'Login Verification',
    'password_reset': 'Password Reset',
    'wallet_funding': 'Wallet Funding',
    'fund_transfer': 'Fund Transfer',
    'withdrawal': 'Withdrawal Request',
    'property_transaction': 'Property Transaction',
    'inspection_booking': 'Inspection Booking',
    'rent_payment': 'Rent Payment',
    'escrow_release': 'Escrow Release'
  };
  return purposes[purpose as keyof typeof purposes] || 'Verification';
}

    console.log(`OTP generated for ${email} with purpose ${purpose}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'OTP sent successfully',
        expires_in_minutes: expiryMinutes,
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