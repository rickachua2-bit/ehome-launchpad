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

    // Get latest OTP record (including expired) for this email/purpose
    const { data: latestOtp, error: latestOtpError } = await supabaseServiceRole
      .from('otp_codes')
      .select('*')
      .eq('email', email.toLowerCase())
      .eq('purpose', purpose)
      .eq('is_used', false)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    // No OTP found at all
    if (latestOtpError || !latestOtp) {
      await supabaseServiceRole.from('otp_events').insert({
        email: email.toLowerCase(),
        event_type: 'failed',
        otp_purpose: purpose,
        success: false,
        error_message: 'Invalid or expired OTP',
        metadata: { reason: 'otp_not_found' }
      });

      return new Response(
        JSON.stringify({ success: false, error: 'Invalid or expired OTP' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Max attempts exceeded
    if (latestOtp.attempts >= latestOtp.max_attempts) {
      await supabaseServiceRole.from('otp_events').insert({
        user_id: latestOtp.user_id,
        email: email.toLowerCase(),
        event_type: 'failed',
        otp_purpose: purpose,
        success: false,
        error_message: 'Maximum OTP attempts exceeded',
        metadata: { attempts: latestOtp.attempts, max_attempts: latestOtp.max_attempts, reason: 'max_attempts_exceeded' }
      });

      return new Response(
        JSON.stringify({ success: false, error: 'Maximum OTP attempts exceeded' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check expiration explicitly
    const isExpired = new Date(latestOtp.expires_at) <= new Date();
    if (isExpired) {
      // Generate a fresh OTP and resend via SMTP
      const expirySettings = await supabaseServiceRole
        .from('custom_auth_settings')
        .select('otp_expiry_minutes, max_otp_attempts')
        .maybeSingle();
      const expiryMinutes = expirySettings.data?.otp_expiry_minutes ?? 10;
      const maxAttempts = expirySettings.data?.max_otp_attempts ?? (latestOtp.max_attempts ?? 5);

      const newCode = Math.floor(100000 + Math.random() * 900000).toString();
      const newExpiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000).toISOString();

      await supabaseServiceRole.from('otp_codes').insert({
        user_id: latestOtp.user_id,
        email: email.toLowerCase(),
        otp_code: newCode,
        purpose,
        expires_at: newExpiresAt,
        is_used: false,
        attempts: 0,
        max_attempts: maxAttempts,
      });

      // Send via Custom SMTP function
      try {
        await supabaseServiceRole.functions.invoke('smtp-email-sender', {
          body: {
            to: email.toLowerCase(),
            subject: 'Your new eHomes OTP Code',
            html: `<p>Your previous OTP expired. Here’s a new one: <strong>${newCode}</strong>. It will expire in ${expiryMinutes} minutes. Please complete your verification.</p>`,
            text: `Your previous OTP expired. Here’s a new one: ${newCode}. It will expire in ${expiryMinutes} minutes. Please complete your verification.`,
            template_type: 'otp'
          }
        });
      } catch (sendErr) {
        console.error('Failed to send renewed OTP via SMTP:', sendErr);
      }

      // Log event
      await supabaseServiceRole.from('otp_events').insert({
        user_id: latestOtp.user_id,
        email: email.toLowerCase(),
        event_type: 'resent',
        otp_purpose: purpose,
        success: true,
        metadata: { reason: 'otp_expired_resent', expires_in_minutes: expiryMinutes }
      });

      return new Response(
        JSON.stringify({
          status: 'expired',
          message: 'Your OTP expired. A new one has been sent to your email.',
          redirect: '/verify-otp',
          email: email.toLowerCase(),
          success: false
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify OTP code
    if (latestOtp.otp_code !== otp_code) {
      // Increment attempts
      await supabaseServiceRole
        .from('otp_codes')
        .update({ attempts: latestOtp.attempts + 1 })
        .eq('id', latestOtp.id);

      // Log failed verification attempt
      await supabaseServiceRole.from('otp_events').insert({
        user_id: latestOtp.user_id,
        email: email.toLowerCase(),
        event_type: 'failed',
        otp_purpose: purpose,
        success: false,
        error_message: 'Invalid OTP code',
        metadata: { 
          attempts: latestOtp.attempts + 1,
          max_attempts: latestOtp.max_attempts,
          remaining_attempts: latestOtp.max_attempts - (latestOtp.attempts + 1),
          reason: 'invalid_otp_code'
        }
      });

      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Invalid OTP code',
          remaining_attempts: latestOtp.max_attempts - (latestOtp.attempts + 1)
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Mark OTP as used
    await supabaseServiceRole
      .from('otp_codes')
      .update({ is_used: true })
      .eq('id', latestOtp.id);

    // Handle different purposes
    if (purpose === 'signup') {
      // Mark user as verified
      const { error: updateError } = await supabaseServiceRole
        .from('users')
        .update({ is_verified: true })
        .eq('id', latestOtp.user_id);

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
        .eq('id', latestOtp.user_id)
        .single();

      if (userError || !userData) {
        return new Response(
          JSON.stringify({ success: false, error: 'Failed to retrieve user data' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Grant dashboard access and create vendor profile upon successful OTP verification
      try {
        if (userData.role === 'vendor') {
          // Assign vendor role in user_roles table
          await supabaseServiceRole
            .from('user_roles')
            .upsert(
              { user_id: userData.id, role: 'vendor', is_active: true },
              { onConflict: 'user_id,role' }
            );

          // Create vendor profile with tier_1_basic by default
          const vendorData = {
            user_id: userData.id,
            business_name: userData.business_name || userData.name,
            business_type: userData.business_type || 'General Services',
            contact_person: userData.name,
            email: userData.email,
            phone: userData.phone || '',
            address: userData.business_address || '',
            tier: 'tier_1_basic', // Default tier for new vendors
            is_verified: false, // Will be verified later through document upload
            is_active: true,
            rating: 0,
            total_reviews: 0,
            total_sales: 0,
            commission_rate: 5.0, // Default commission rate
            government_id_type: userData.government_id_type,
            government_id_number: userData.government_id_number
          };

          const { data: newVendor, error: vendorError } = await supabaseServiceRole
            .from('vendors')
            .insert(vendorData)
            .select()
            .single();

          if (vendorError) {
            console.error('Failed to create vendor profile:', vendorError);
          } else {
            console.log('Vendor profile created successfully:', newVendor.id);
            
            // Send welcome email for new vendor
            try {
              await supabaseServiceRole.functions.invoke('vendor-welcome-email', {
                body: {
                  vendor_id: newVendor.id,
                  vendor_name: userData.name,
                  vendor_email: userData.email,
                  business_name: vendorData.business_name,
                  tier: 'tier_1_basic'
                }
              });
            } catch (emailError) {
              console.error('Failed to send vendor welcome email:', emailError);
              // Don't fail the process if email fails
            }
          }
        }
      } catch (roleErr) {
        console.error('Failed to set up vendor account:', roleErr);
        // Do not block OTP success if vendor setup fails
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

      // Log successful OTP verification
      await supabaseServiceRole.from('otp_events').insert({
        user_id: userData.id,
        email: email.toLowerCase(),
        event_type: 'verified',
        otp_purpose: purpose,
        success: true,
        metadata: { 
          user_role: userData.role,
          account_verified: true,
          reason: 'signup_verification_successful'
        }
      });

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
    // Log successful OTP verification for non-signup purposes
    await supabaseServiceRole.from('otp_events').insert({
      user_id: latestOtp.user_id,
      email: email.toLowerCase(),
      event_type: 'verified',
      otp_purpose: purpose,
      success: true,
      metadata: { 
        reason: `${purpose}_verification_successful`
      }
    });
    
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