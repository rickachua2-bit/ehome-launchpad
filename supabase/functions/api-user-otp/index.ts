import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const url = new URL(req.url);
    const action = url.searchParams.get('action'); // 'send' or 'verify'

    const body = await req.json();

    console.log('API User OTP request - action:', action);

    if (action === 'send') {
      const { email, purpose = 'verification' } = body;

      if (!email) {
        return new Response(
          JSON.stringify({ error: 'email is required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Check if user exists
      const { data: user } = await supabase
        .from('users')
        .select('id, name')
        .eq('email', email.toLowerCase().trim())
        .single();

      // Generate OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();

      // Get OTP settings
      const { data: settings } = await supabase
        .from('custom_auth_settings')
        .select('otp_expiry_minutes')
        .single();

      const expiryMinutes = settings?.otp_expiry_minutes || 10;
      const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

      // Store OTP
      const { error: otpError } = await supabase
        .from('otp_codes')
        .insert({
          user_id: user?.id || null,
          email: email.toLowerCase().trim(),
          otp_code: otp,
          purpose,
          expires_at: expiresAt.toISOString(),
          max_attempts: 3,
        });

      if (otpError) {
        return new Response(
          JSON.stringify({ error: 'Failed to generate OTP' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Send OTP via email
      try {
        await supabase.functions.invoke('otp-smtp-sender', {
          body: {
            email: email.toLowerCase().trim(),
            otp,
            purpose,
            userName: user?.name || 'User',
          },
        });
      } catch (emailError) {
        console.error('Email sending error:', emailError);
        // Don't fail if email fails, OTP is still stored
      }

      return new Response(
        JSON.stringify({
          success: true,
          message: 'OTP sent to email',
          expires_in_minutes: expiryMinutes,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (action === 'verify') {
      const { email, otp, purpose = 'verification' } = body;

      if (!email || !otp) {
        return new Response(
          JSON.stringify({ error: 'email and otp are required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Find valid OTP
      const { data: otpRecord, error: otpError } = await supabase
        .from('otp_codes')
        .select('*')
        .eq('email', email.toLowerCase().trim())
        .eq('otp_code', otp)
        .eq('purpose', purpose)
        .eq('is_used', false)
        .gte('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (otpError || !otpRecord) {
        // Increment attempts if OTP exists but is wrong
        await supabase
          .from('otp_codes')
          .update({ attempts: supabase.rpc('increment_otp_attempts') })
          .eq('email', email.toLowerCase().trim())
          .eq('purpose', purpose)
          .eq('is_used', false);

        return new Response(
          JSON.stringify({ error: 'Invalid or expired OTP' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Mark OTP as used
      await supabase
        .from('otp_codes')
        .update({ is_used: true })
        .eq('id', otpRecord.id);

      // If verification purpose, update user's verified status
      if (purpose === 'verification' && otpRecord.user_id) {
        await supabase
          .from('users')
          .update({ is_verified: true })
          .eq('id', otpRecord.user_id);
      }

      // Log successful verification
      await supabase
        .from('otp_events')
        .insert({
          user_id: otpRecord.user_id,
          email: email.toLowerCase().trim(),
          event_type: 'verified',
          purpose,
        });

      return new Response(
        JSON.stringify({ success: true, message: 'OTP verified successfully' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Invalid action. Use ?action=send or ?action=verify' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Server error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
