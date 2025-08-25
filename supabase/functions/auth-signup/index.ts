import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';
import { hash } from "https://deno.land/x/scrypt@v4.2.1/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SignupRequest {
  name: string;
  email: string;
  password: string;
  role: string;
  phone?: string;
  preferred_location?: string;
  company_name?: string;
  registration_number?: string;
  business_type?: string;
  fleet_size?: number;
  vehicle_types?: string[];
  invite_code?: string;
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

    console.log('Starting signup process...');
    const signupData: SignupRequest = await req.json();
    console.log('Signup data received:', { email: signupData.email, role: signupData.role });

    const { name, email, password, role, ...roleData } = signupData;

    // Validate required fields
    if (!name || !email || !password || !role) {
      return new Response(
        JSON.stringify({ success: false, error: 'Missing required fields' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if user already exists
    console.log('Checking for existing user...');
    const { data: existingUser } = await supabaseServiceRole
      .from('users')
      .select('email, is_verified')
      .eq('email', email.toLowerCase())
      .single();

    if (existingUser) {
      console.log('User already exists:', { email: existingUser.email, is_verified: existingUser.is_verified });
      
      if (existingUser.is_verified) {
        // User is already verified - they should log in instead
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: 'Email already registered. Please log in instead.' 
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      } else {
        // User exists but not verified - resend OTP and redirect to verification
        console.log('User exists but not verified, resending OTP...');
        
        // Generate new OTP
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

        // Clear any existing OTP codes for this email
        await supabaseServiceRole
          .from('otp_codes')
          .delete()
          .eq('email', email.toLowerCase());

        // Store new OTP in database
        const { error: otpError } = await supabaseServiceRole
          .from('otp_codes')
          .insert({
            user_id: null, // We'll get the user_id from the existing user
            email: email.toLowerCase(),
            otp_code: otpCode,
            purpose: 'signup',
            expires_at: expiresAt.toISOString(),
            max_attempts: maxAttempts
          });

        if (otpError) {
          console.error('OTP insert error:', otpError);
          return new Response(
            JSON.stringify({ success: false, error: 'Failed to generate verification code' }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Send OTP via Custom SMTP
        console.log('Sending OTP email for existing unverified user...');
        const { error: emailError } = await supabaseServiceRole.functions.invoke('otp-smtp-sender', {
          body: {
            email: email.toLowerCase(),
            purpose: 'signup',
            user_id: null
          }
        });

        if (emailError) {
          console.error('Email sending error:', emailError);
          return new Response(
            JSON.stringify({ success: false, error: 'Failed to send verification email' }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ 
            success: true, 
            requiresOTP: true,
            status: 'success',
            message: 'Account found but not verified. OTP sent to your email.',
            redirect: '/verify-otp',
            email: email.toLowerCase()
          }),
          { 
            status: 200, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }
    }

    // Hash password securely
    console.log('Hashing password...');
    const passwordHash = await hash(password);

    // Prepare user data with role-specific fields
    const userData: any = {
      name,
      email: email.toLowerCase(),
      password_hash: passwordHash,
      role: role,
      is_verified: false,
      is_active: true,
      ...roleData
    };

    // Insert user using service role key (bypasses RLS)
    console.log('Creating user account...');
    const { data: newUser, error: userError } = await supabaseServiceRole
      .from('users')
      .insert(userData)
      .select()
      .single();

    if (userError) {
      console.error('User insert error:', userError);
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to create user account' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('User created successfully, generating OTP...');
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
        user_id: newUser.id,
        email: email.toLowerCase(),
        otp_code: otpCode,
        purpose: 'signup',
        expires_at: expiresAt.toISOString(),
        max_attempts: maxAttempts
      });

    if (otpError) {
      console.error('OTP insert error:', otpError);
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to generate verification code' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Send OTP via Custom SMTP
    console.log('Sending OTP email...');
    const { error: emailError } = await supabaseServiceRole.functions.invoke('otp-smtp-sender', {
      body: {
        email: email.toLowerCase(),
        purpose: 'signup',
        user_id: newUser.id
      }
    });

    if (emailError) {
      console.error('Email sending error:', emailError);
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to send verification email' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Signup process completed successfully');
    return new Response(
      JSON.stringify({ 
        success: true, 
        requiresOTP: true,
        status: 'success',
        message: 'Account created. OTP sent to your email.',
        redirect: '/verify-otp',
        email: email.toLowerCase(),
        user_id: newUser.id
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error: any) {
    console.error('Signup error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || 'Internal server error' }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});