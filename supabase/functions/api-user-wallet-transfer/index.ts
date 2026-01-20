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
    const { recipient_email, amount, note } = body;

    if (!recipient_email || !amount) {
      return new Response(
        JSON.stringify({ error: 'Recipient email and amount are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (amount < 100) {
      return new Response(
        JSON.stringify({ error: 'Minimum transfer amount is 100' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get sender wallet
    const { data: senderWallet } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', session.user_id)
      .single();

    if (!senderWallet || senderWallet.available_balance < amount) {
      return new Response(
        JSON.stringify({ error: 'Insufficient balance' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Find recipient
    const { data: recipient } = await supabase
      .from('users')
      .select('id, name, email')
      .eq('email', recipient_email.toLowerCase().trim())
      .single();

    if (!recipient) {
      return new Response(
        JSON.stringify({ error: 'Recipient not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (recipient.id === session.user_id) {
      return new Response(
        JSON.stringify({ error: 'Cannot transfer to yourself' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get or create recipient wallet
    let { data: recipientWallet } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', recipient.id)
      .single();

    if (!recipientWallet) {
      const { data: newWallet } = await supabase
        .from('wallets')
        .insert({
          user_id: recipient.id,
          balance: 0,
          available_balance: 0,
          currency: 'NGN'
        })
        .select()
        .single();
      recipientWallet = newWallet;
    }

    const reference = `TR-${Date.now()}-${session.user_id.substring(0, 8)}`;

    // Debit sender
    await supabase
      .from('wallets')
      .update({
        balance: senderWallet.balance - amount,
        available_balance: senderWallet.available_balance - amount,
        updated_at: new Date().toISOString()
      })
      .eq('id', senderWallet.id);

    // Credit recipient
    await supabase
      .from('wallets')
      .update({
        balance: recipientWallet!.balance + amount,
        available_balance: recipientWallet!.available_balance + amount,
        updated_at: new Date().toISOString()
      })
      .eq('id', recipientWallet!.id);

    // Create debit transaction
    await supabase
      .from('wallet_transactions')
      .insert({
        user_id: session.user_id,
        transaction_type: 'debit',
        amount,
        status: 'completed',
        reference,
        description: `Transfer to ${recipient.name || recipient.email}`,
        recipient_id: recipient.id,
        note
      });

    // Create credit transaction
    await supabase
      .from('wallet_transactions')
      .insert({
        user_id: recipient.id,
        transaction_type: 'credit',
        amount,
        status: 'completed',
        reference: `${reference}-R`,
        description: `Transfer received`,
        sender_id: session.user_id,
        note
      });

    // Get sender info for notification
    const { data: sender } = await supabase
      .from('users')
      .select('name, email')
      .eq('id', session.user_id)
      .single();

    // Create notification for recipient
    await supabase
      .from('user_notifications')
      .insert({
        user_id: recipient.id,
        title: 'Transfer Received',
        message: `You received ₦${amount.toLocaleString()} from ${sender?.name || sender?.email}`,
        type: 'wallet',
        is_read: false
      });

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Transfer completed successfully',
        reference
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Server error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
