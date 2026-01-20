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
    const token = url.searchParams.get('token');
    const action = url.searchParams.get('action'); // initiate, verify

    if (!token) {
      return new Response(
        JSON.stringify({ error: 'Authentication token is required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate token
    const { data: session, error: sessionError } = await supabase
      .from('user_sessions')
      .select('user_id, expires_at')
      .eq('session_token', token)
      .single();

    if (sessionError || !session || new Date(session.expires_at) < new Date()) {
      return new Response(
        JSON.stringify({ error: 'Invalid or expired token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json();

    if (action === 'initiate') {
      const { amount, payment_method } = body;

      if (!amount || amount < 100) {
        return new Response(
          JSON.stringify({ error: 'Minimum amount is 100' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Get user details
      const { data: user } = await supabase
        .from('users')
        .select('email, name')
        .eq('id', session.user_id)
        .single();

      // Create pending transaction
      const reference = `WF-${Date.now()}-${session.user_id.substring(0, 8)}`;
      
      const { data: transaction, error } = await supabase
        .from('wallet_transactions')
        .insert({
          user_id: session.user_id,
          transaction_type: 'credit',
          amount,
          status: 'pending',
          reference,
          description: 'Wallet funding',
          payment_method: payment_method || 'card'
        })
        .select()
        .single();

      if (error) {
        return new Response(
          JSON.stringify({ error: error.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Return payment initialization data
      return new Response(
        JSON.stringify({ 
          success: true, 
          transaction,
          payment_data: {
            reference,
            amount,
            email: user?.email,
            callback_url: `${Deno.env.get('SUPABASE_URL')}/functions/v1/api-user-wallet-fund?action=verify&token=${token}`
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (action === 'verify') {
      const { reference, payment_reference } = body;

      if (!reference) {
        return new Response(
          JSON.stringify({ error: 'Transaction reference is required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Get transaction
      const { data: transaction, error: txError } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('reference', reference)
        .eq('user_id', session.user_id)
        .eq('status', 'pending')
        .single();

      if (txError || !transaction) {
        return new Response(
          JSON.stringify({ error: 'Transaction not found or already processed' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Update transaction
      await supabase
        .from('wallet_transactions')
        .update({ 
          status: 'completed',
          payment_reference,
          updated_at: new Date().toISOString()
        })
        .eq('id', transaction.id);

      // Get wallet
      const { data: wallet } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', session.user_id)
        .single();

      if (wallet) {
        // Update wallet balance
        await supabase
          .from('wallets')
          .update({ 
            balance: wallet.balance + transaction.amount,
            available_balance: wallet.available_balance + transaction.amount,
            updated_at: new Date().toISOString()
          })
          .eq('id', wallet.id);
      } else {
        // Create wallet
        await supabase
          .from('wallets')
          .insert({
            user_id: session.user_id,
            balance: transaction.amount,
            available_balance: transaction.amount,
            currency: 'NGN'
          });
      }

      return new Response(
        JSON.stringify({ success: true, message: 'Wallet funded successfully' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Invalid action. Use ?action=initiate or ?action=verify' }),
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
