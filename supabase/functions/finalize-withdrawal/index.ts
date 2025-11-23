import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-app-session-token',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { withdrawalId, otpCode } = await req.json();
    console.log('Finalizing withdrawal with OTP:', { withdrawalId });

    if (!withdrawalId || !otpCode) {
      return new Response(
        JSON.stringify({ success: false, error: 'Withdrawal ID and OTP code are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Use service role client
    const supabaseService = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Authenticate user
    const appSessionToken = req.headers.get('x-app-session-token');
    const authHeader = req.headers.get('Authorization');
    let userId: string | null = null;

    if (appSessionToken) {
      const { data: sessionData } = await supabaseService
        .from('user_sessions')
        .select('user_id')
        .eq('session_token', appSessionToken)
        .gt('expires_at', new Date().toISOString())
        .maybeSingle();

      if (!sessionData) {
        return new Response(
          JSON.stringify({ success: false, error: 'Invalid or expired session' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      userId = sessionData.user_id;
    } else if (authHeader) {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_ANON_KEY') ?? '',
        { global: { headers: { Authorization: authHeader } } }
      );

      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return new Response(
          JSON.stringify({ success: false, error: 'Invalid authentication' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      userId = user.id;
    } else {
      return new Response(
        JSON.stringify({ success: false, error: 'Authentication required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get withdrawal request
    const { data: withdrawal, error: withdrawalError } = await supabaseService
      .from('withdrawal_requests')
      .select('*, wallets!inner(user_id)')
      .eq('id', withdrawalId)
      .eq('status', 'pending_otp')
      .maybeSingle();

    if (withdrawalError || !withdrawal) {
      console.error('Withdrawal not found or not pending OTP:', withdrawalError);
      return new Response(
        JSON.stringify({ success: false, error: 'Withdrawal request not found or already processed' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify user owns this withdrawal
    if (withdrawal.wallets.user_id !== userId) {
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get Paystack secret key
    const paystackSecretKey = Deno.env.get('PAYSTACK_SECRET_KEY');
    if (!paystackSecretKey) {
      console.error('Paystack secret key not configured');
      return new Response(
        JSON.stringify({ success: false, error: 'Payment system not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Finalize transfer with Paystack
    console.log('Finalizing Paystack transfer...');
    const finalizeResponse = await fetch('https://api.paystack.co/transfer/finalize_transfer', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${paystackSecretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        transfer_code: withdrawal.paystack_transfer_code,
        otp: otpCode,
      }),
    });

    const finalizeData = await finalizeResponse.json();
    console.log('Paystack finalize response:', finalizeData);

    if (!finalizeData.status) {
      console.error('Transfer finalization failed:', finalizeData);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: finalizeData.message || 'Invalid OTP or transfer finalization failed'
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Update withdrawal status
    const { error: updateError } = await supabaseService
      .from('withdrawal_requests')
      .update({
        status: 'completed',
        otp_verified: true,
        updated_at: new Date().toISOString()
      })
      .eq('id', withdrawalId);

    if (updateError) {
      console.error('Failed to update withdrawal status:', updateError);
    }

    console.log('✅ Withdrawal finalized successfully');

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Withdrawal completed successfully. Funds will arrive in 2-5 minutes.',
        data: {
          status: 'completed',
          transfer_code: withdrawal.paystack_transfer_code
        }
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Withdrawal finalization error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || 'Withdrawal finalization failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
