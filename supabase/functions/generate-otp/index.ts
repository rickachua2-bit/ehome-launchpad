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

    const { otp_type, metadata = {} } = await req.json();

    if (!otp_type) {
      throw new Error('OTP type is required');
    }

    // Validate OTP type
    const validTypes = ['login', 'wallet_access', 'property_submission', 'marketplace_purchase', 'withdrawal'];
    if (!validTypes.includes(otp_type)) {
      throw new Error('Invalid OTP type');
    }

    // Generate 6-digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // OTP expires in 10 minutes
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10);

    // Invalidate any existing OTPs for this user and type
    const { error: updateError } = await supabaseClient
      .from('otp_verifications')
      .update({ verified: true })
      .eq('user_id', user.id)
      .eq('otp_type', otp_type)
      .eq('verified', false);

    if (updateError) {
      console.error('Error invalidating old OTPs:', updateError);
    }

    // Create new OTP record
    const { data: otpData, error: otpError } = await supabaseClient
      .from('otp_verifications')
      .insert({
        user_id: user.id,
        otp_code: otpCode,
        otp_type,
        expires_at: expiresAt.toISOString(),
        verified: false,
        attempts: 0,
        max_attempts: 3,
        metadata,
      })
      .select()
      .single();

    if (otpError) {
      console.error('Error creating OTP:', otpError);
      throw new Error('Failed to generate OTP');
    }

    // Log OTP generation
    await supabaseClient.from('otp_activity_log').insert({
      user_id: user.id,
      otp_type,
      action: 'generated',
      metadata: { otp_id: otpData.id },
    });

    // Send OTP via email using Supabase Auth
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px;">
        <h2 style="color: #047857;">eHomes Security Verification</h2>
        <p>Your One-Time Password (OTP) for ${otp_type.replace('_', ' ')} is:</p>
        <div style="background: #f3f4f6; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #047857; border-radius: 8px; margin: 20px 0;">
          ${otpCode}
        </div>
        <p>This code will expire in 10 minutes.</p>
        <p style="color: #dc2626; font-weight: bold;">⚠️ Never share this code with anyone.</p>
        <p style="color: #6b7280; font-size: 12px;">If you didn't request this code, please ignore this email.</p>
      </div>
    `;

    // Send email notification
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
    if (RESEND_API_KEY) {
      try {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: 'eHomes <noreply@ehomes.ng>',
            to: [user.email],
            subject: `Your eHomes OTP: ${otpCode}`,
            html: emailHtml,
          }),
        });
      } catch (emailError) {
        console.error('Error sending email:', emailError);
        // Don't fail if email fails
      }
    }

    console.log(`OTP generated for user ${user.id}, type: ${otp_type}`);

    return new Response(
      JSON.stringify({
        success: true,
        message: 'OTP sent to your email',
        expires_at: expiresAt.toISOString(),
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error in generate-otp:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
