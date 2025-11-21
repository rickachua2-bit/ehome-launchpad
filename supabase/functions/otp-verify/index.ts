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

  const requestId = crypto.randomUUID();
  console.log(`[${requestId}] OTP Verification started at ${new Date().toISOString()}`);

  try {
    const { email, otp_code, purpose }: OTPVerifyRequest = await req.json();

    if (!email || !otp_code || !purpose) {
      return new Response(
        JSON.stringify({ error: 'Email, OTP code, and purpose are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    console.log(`[${requestId}] Verifying OTP for email: ${email}, purpose: ${purpose}`);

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
      console.log(`[${requestId}] ❌ No valid OTP found`);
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
      console.log(`[${requestId}] ❌ OTP expired`);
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
      console.log(`[${requestId}] ❌ Max attempts exceeded`);
      return new Response(
        JSON.stringify({ 
          error: 'Maximum verification attempts exceeded. Please request a new OTP.',
          valid: false,
          max_attempts_exceeded: true 
        }),
        { status: 429, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // **CRITICAL SECURITY: Verify hashed OTP code**
    const isValid = await verifyScrypt(otp_code, otpRecord.otp_code);
    
    if (!isValid) {
      // Increment attempt count
      await supabase
        .from('otp_verifications')
        .update({ 
          attempts: otpRecord.attempts + 1,
          updated_at: new Date().toISOString()
        })
        .eq('id', otpRecord.id);

      const remainingAttempts = otpRecord.max_attempts - (otpRecord.attempts + 1);
      
      console.log(`[${requestId}] ❌ Invalid OTP code, ${remainingAttempts} attempts remaining`);
      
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
      console.error(`[${requestId}] Error marking OTP as used:`, updateError);
      return new Response(
        JSON.stringify({ error: 'Failed to process OTP verification' }),
        { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // If this is signup verification, mark user as verified and create role-specific profile
    if (purpose === 'signup' && otpRecord.user_id) {
      console.log(`[${requestId}] Activating user account for signup verification: ${otpRecord.user_id}`);
      
      // Update user as verified
      const { error: userUpdateError } = await supabase
        .from('users')
        .update({ 
          is_verified: true,
          updated_at: new Date().toISOString()
        })
        .eq('id', otpRecord.user_id);

      if (userUpdateError) {
        console.error(`[${requestId}] Error updating user verification status:`, userUpdateError);
      }

      // Get user info to determine role
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('role, name, email, business_name, store_address, business_type')
        .eq('id', otpRecord.user_id)
        .single();

      if (!userError && userData?.role === 'vendor') {
        console.log(`[${requestId}] Creating vendor profile for verified user`);
        
        // Create vendor profile with Tier 1 defaults
        const vendorData = {
          user_id: otpRecord.user_id,
          business_name: userData.business_name || userData.name || userData.email,
          business_type: userData.business_type || 'General Services',
          contact_person: userData.name || userData.email,
          email: userData.email,
          phone: '',
          address: userData.store_address || '',
          tier: 'tier_1_basic',
          is_verified: true,
          is_active: true,
          rating: 0.0,
          total_sales: 0,
          total_reviews: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        const { error: vendorError } = await supabase
          .from('vendors')
          .insert(vendorData);

        if (vendorError) {
          console.error(`[${requestId}] Error creating vendor profile:`, vendorError);
        } else {
          console.log(`[${requestId}] ✅ Vendor profile created successfully`);
          
          // Send welcome email
          try {
            await supabase.functions.invoke('vendor-welcome-email', {
              body: {
                user_id: otpRecord.user_id,
                email: userData.email,
                business_name: vendorData.business_name
              }
            });
          } catch (emailError) {
            console.error(`[${requestId}] Error sending welcome email:`, emailError);
          }
        }
      }
    }

    console.log(`[${requestId}] ✅ OTP verified successfully`);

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
    console.error(`[${requestId}] ❌ OTP verification error:`, error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json', ...corsHeaders } 
      }
    );
  }
});