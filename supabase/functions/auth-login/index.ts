import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';
import * as bcrypt from "https://deno.land/x/bcrypt@v0.4.1/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface LoginRequest {
  email: string;
  password: string;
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

    const { email, password }: LoginRequest = await req.json();

    // Validate required fields
    if (!email || !password) {
      return new Response(
        JSON.stringify({ success: false, error: 'Missing email or password' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get user by email
    const { data: userData, error: userError } = await supabaseServiceRole
      .from('users')
      .select('*')
      .eq('email', email.toLowerCase())
      .single();

    if (userError || !userData) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid email or password' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!userData.is_active) {
      return new Response(
        JSON.stringify({ success: false, error: 'Account is deactivated' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, userData.password_hash);
    
    if (!isValidPassword) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid email or password' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if OTP is required for login
    const { data: authSettings } = await supabaseServiceRole
      .from('custom_auth_settings')
      .select('login_otp_enabled')
      .single();

    if (authSettings?.login_otp_enabled) {
      // Generate 6-digit OTP
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
      
      // Get OTP settings
      const { data: otpSettings } = await supabaseServiceRole
        .from('custom_auth_settings')
        .select('otp_expiry_minutes, max_otp_attempts')
        .single();

      const expiryMinutes = otpSettings?.otp_expiry_minutes || 10;
      const maxAttempts = otpSettings?.max_otp_attempts || 5;
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + expiryMinutes);

      // Store OTP in database
      const { error: otpError } = await supabaseServiceRole
        .from('otp_codes')
        .insert({
          user_id: userData.id,
          email: email.toLowerCase(),
          otp_code: otpCode,
          purpose: 'login',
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
          purpose: 'login',
          user_id: userData.id
        }
      });

      if (emailError) {
        console.error('Email sending error:', emailError);
        return new Response(
          JSON.stringify({ success: false, error: 'Failed to send verification email' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          requires_otp: true,
          message: 'Verification code sent to your email'
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } else {
      // Direct login without OTP - return user session data
      return new Response(
        JSON.stringify({ 
          success: true, 
          requires_otp: false,
          user: userData,
          message: 'Login successful'
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

  } catch (error: any) {
    console.error('Login error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});