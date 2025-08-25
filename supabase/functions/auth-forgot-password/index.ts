import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ForgotPasswordRequest {
  email: string;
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

    const { email }: ForgotPasswordRequest = await req.json();

    // Validate required fields
    if (!email) {
      return new Response(
        JSON.stringify({ success: false, error: 'Email is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if user exists
    const { data: userData, error: userError } = await supabaseServiceRole
      .from('users')
      .select('id, is_active')
      .eq('email', email.toLowerCase())
      .single();

    if (userError || !userData) {
      // Don't reveal if email exists or not for security
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'If an account with this email exists, you will receive a password recovery email.'
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!userData.is_active) {
      return new Response(
        JSON.stringify({ success: false, error: 'Account is deactivated' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Generate 6-digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Get OTP settings
    const { data: authSettings } = await supabaseServiceRole
      .from('custom_auth_settings')
      .select('otp_expiry_minutes, max_otp_attempts')
      .single();

    const expiryMinutes = authSettings?.otp_expiry_minutes || 10;
    const maxAttempts = authSettings?.max_otp_attempts || 5;
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + expiryMinutes);

    // Store OTP in database
    const { error: otpError } = await supabaseServiceRole
      .from('otp_codes')
      .insert({
        user_id: userData.id,
        email: email.toLowerCase(),
        otp_code: otpCode,
        purpose: 'password_reset',
        expires_at: expiresAt.toISOString(),
        max_attempts: maxAttempts
      });

    if (otpError) {
      console.error('OTP insert error:', otpError);
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to generate verification code' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Send OTP via Custom SMTP
    const { error: emailError } = await supabaseServiceRole.functions.invoke('otp-smtp-sender', {
      body: {
        email: email.toLowerCase(),
        purpose: 'password_reset',
        user_id: userData.id
      }
    });

    if (emailError) {
      console.error('Email sending error:', emailError);
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to send recovery email' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

      return new Response(
        JSON.stringify({ 
          success: true, 
          requiresOTP: true,
          message: 'Password recovery email sent. Please check your email for the verification code.'
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );

  } catch (error: any) {
    console.error('Password reset error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});