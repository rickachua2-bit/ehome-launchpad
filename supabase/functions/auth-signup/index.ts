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
  business_name?: string;
  store_address?: string;
  registration_number?: string;
  business_type?: string;
  government_id_type?: string;
  government_id_number?: string;
  address?: string;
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
          // Log failed OTP generation
          await supabaseServiceRole.from('otp_events').insert({
            email: email.toLowerCase(),
            event_type: 'failed',
            otp_purpose: 'signup',
            success: false,
            error_message: otpError.message,
            metadata: { reason: 'otp_insert_failed', existing_user: true }
          });
          
          return new Response(
            JSON.stringify({ success: false, error: 'Failed to generate verification code' }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Log successful OTP generation
        await supabaseServiceRole.from('otp_events').insert({
          email: email.toLowerCase(),
          event_type: 'generated',
          otp_purpose: 'signup',
          success: true,
          metadata: { reason: 'resend_for_existing_unverified_user' }
        });

        // Send OTP via Custom SMTP with timeout handling
        console.log('Sending OTP email for existing unverified user...');
        let emailSent = false;
        let emailError: any = null;
        
        try {
          // Add timeout to prevent hanging
          const emailPromise = supabaseServiceRole.functions.invoke('otp-smtp-sender', {
            body: {
              email: email.toLowerCase(),
              purpose: 'signup',
              user_id: null
            }
          });
          
          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Email sending timeout')), 30000)
          );
          
          const { error } = await Promise.race([emailPromise, timeoutPromise]) as any;
          emailError = error;
          emailSent = !error;
        } catch (error: any) {
          console.error('Email sending error:', error);
          emailError = error;
        }

        if (!emailSent) {
          console.error('Email sending failed:', emailError);
          // Log failed email sending
          await supabaseServiceRole.from('otp_events').insert({
            email: email.toLowerCase(),
            event_type: 'failed',
            otp_purpose: 'signup',
            success: false,
            error_message: emailError?.message || 'Email sending failed',
            provider_used: 'smtp',
            metadata: { reason: 'email_send_failed', existing_user: true }
          });
          
          return new Response(
            JSON.stringify({ 
              success: true,
              requiresOTP: true,
              status: 'partial',
              message: 'Account already exists but is not verified. Failed to send OTP. Please click resend OTP.',
              redirect: '/verify-otp',
              email: email.toLowerCase()
            }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Log successful email sending
        await supabaseServiceRole.from('otp_events').insert({
          email: email.toLowerCase(),
          event_type: 'sent',
          otp_purpose: 'signup',
          success: true,
          provider_used: 'smtp',
          metadata: { reason: 'resend_for_existing_unverified_user' }
        });

        return new Response(
          JSON.stringify({ 
            success: true, 
            requiresOTP: true,
            status: 'success',
            message: 'Account already exists but is not verified. A new OTP has been sent.',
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

    // Prepare user data (basic fields only - some role-specific fields are duplicated for convenience)
    const userData = {
      name,
      email: email.toLowerCase(),
      password_hash: passwordHash,
      role: role,
      kyc_tier: 'tier_1_basic', // Explicitly set default KYC tier
      is_verified: false,
      is_active: true,
      phone: signupData.phone || null,
      preferred_location: signupData.preferred_location || null,
      company_name: signupData.company_name || null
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
      console.error('User insert error details:', JSON.stringify(userError, null, 2));
      console.error('User data that failed:', JSON.stringify(userData, null, 2));
      
      // Return more detailed error for debugging
      const errorMessage = userError.message || userError.details || 'Failed to create user account';
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: errorMessage,
          details: userError.hint || undefined
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('User created successfully, generating OTP...');
    
    // No need to create logistics_users record here since it will be auto-created by trigger after OTP verification
    console.log('User created successfully - logistics profile will be auto-created after verification');
    
    // If role-specific data exists, update the profile
    if (Object.keys(roleData).length > 0) {
      console.log('Updating profile with role-specific data...');
      
      // First try to create the profile if it doesn't exist
      const { error: insertProfileError } = await supabaseServiceRole
        .from('profiles')
        .insert({
          user_id: newUser.id,
          full_name: name,
          role: role,
          ...roleData
        });
        
      if (insertProfileError) {
        console.log('Profile already exists, updating instead...');
        // If insert fails (profile exists), update it instead
        const { error: profileError } = await supabaseServiceRole
          .from('profiles')
          .update(roleData)
          .eq('user_id', newUser.id);
          
        if (profileError) {
          console.error('Profile update error:', profileError);
          // Continue with signup even if profile update fails - user can update later
        } else {
          console.log('Profile updated successfully');
        }
      } else {
        console.log('Profile created successfully');
      }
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
        user_id: newUser.id,
        email: email.toLowerCase(),
        otp_code: otpCode,
        purpose: 'signup',
        expires_at: expiresAt.toISOString(),
        max_attempts: maxAttempts
      });

    if (otpError) {
      console.error('OTP insert error:', otpError);
      // Log failed OTP generation
      await supabaseServiceRole.from('otp_events').insert({
        user_id: newUser.id,
        email: email.toLowerCase(),
        event_type: 'failed',
        otp_purpose: 'signup',
        success: false,
        error_message: otpError.message,
        metadata: { reason: 'otp_insert_failed', new_user: true }
      });
      
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to generate verification code' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Log successful OTP generation
    await supabaseServiceRole.from('otp_events').insert({
      user_id: newUser.id,
      email: email.toLowerCase(),
      event_type: 'generated',
      otp_purpose: 'signup',
      success: true,
      metadata: { reason: 'new_user_signup' }
    });

    // Send OTP via Custom SMTP with timeout handling
    console.log('Sending OTP email...');
    let emailSent = false;
    let emailError: any = null;
    
    try {
      // Add timeout to prevent hanging
      const emailPromise = supabaseServiceRole.functions.invoke('otp-smtp-sender', {
        body: {
          email: email.toLowerCase(),
          purpose: 'signup',
          user_id: newUser.id
        }
      });
      
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Email sending timeout')), 30000)
      );
      
      const { error } = await Promise.race([emailPromise, timeoutPromise]) as any;
      emailError = error;
      emailSent = !error;
    } catch (error: any) {
      console.error('Email sending error:', error);
      emailError = error;
    }

    if (!emailSent) {
      console.error('Email sending failed:', emailError);
      // Log failed email sending
      await supabaseServiceRole.from('otp_events').insert({
        user_id: newUser.id,
        email: email.toLowerCase(),
        event_type: 'failed',
        otp_purpose: 'signup',
        success: false,
        error_message: emailError?.message || 'Email sending failed',
        provider_used: 'smtp',
        metadata: { reason: 'email_send_failed', new_user: true }
      });
      
      return new Response(
        JSON.stringify({ 
          success: true,
          requiresOTP: true,
          status: 'partial',
          message: 'Account created, but failed to send OTP. Please click resend OTP.',
          redirect: '/verify-otp',
          email: email.toLowerCase(),
          user_id: newUser.id
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Log successful email sending
    await supabaseServiceRole.from('otp_events').insert({
      user_id: newUser.id,
      email: email.toLowerCase(),
      event_type: 'sent',
      otp_purpose: 'signup',
      success: true,
      provider_used: 'smtp',
      metadata: { reason: 'new_user_signup' }
    });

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