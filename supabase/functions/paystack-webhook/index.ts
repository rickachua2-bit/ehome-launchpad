import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { crypto } from "https://deno.land/std@0.190.0/crypto/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-paystack-signature',
};

serve(async (req) => {
  console.log('Paystack webhook called');
  
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.text();
    const signature = req.headers.get('x-paystack-signature');
    
    console.log('Webhook signature:', signature);

    // Verify webhook signature
    const paystackSecret = Deno.env.get('PAYSTACK_SECRET_KEY');
    if (!paystackSecret) {
      console.error('Paystack secret key not found');
      return new Response('Configuration error', { status: 500 });
    }

    // Create expected signature
    const encoder = new TextEncoder();
    const data = encoder.encode(body);
    const key = encoder.encode(paystackSecret);
    
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      key,
      { name: 'HMAC', hash: 'SHA-512' },
      false,
      ['sign']
    );
    
    const signatureBuffer = await crypto.subtle.sign('HMAC', cryptoKey, data);
    const expectedSignature = Array.from(new Uint8Array(signatureBuffer))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    if (signature !== expectedSignature) {
      console.error('Invalid webhook signature');
      return new Response('Invalid signature', { status: 401 });
    }

    const event = JSON.parse(body);
    console.log('Webhook event:', event.event);
    console.log('Event data:', event.data);

    // Initialize Supabase client with service role key
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    if (event.event === 'charge.success') {
      const { reference, amount, status, metadata } = event.data;
      
      console.log('Processing successful charge:', reference);

      // Find the pending transaction
      const { data: transaction, error: findError } = await supabase
        .from('wallet_transactions')
        .select('*, wallets(*)')
        .eq('reference', reference)
        .eq('status', 'pending')
        .maybeSingle();

      if (findError) {
        console.error('Error finding transaction:', findError);
        return new Response('Transaction lookup failed', { status: 500 });
      }

      if (!transaction) {
        console.log('Transaction not found or already processed:', reference);
        return new Response('Transaction not found', { status: 404 });
      }

      console.log('Found transaction:', transaction.id);

      // Update transaction status
      const { error: updateError } = await supabase
        .from('wallet_transactions')
        .update({
          status: 'completed',
          updated_at: new Date().toISOString(),
          metadata: {
            ...transaction.metadata,
            paystack_response: event.data
          }
        })
        .eq('id', transaction.id);

      if (updateError) {
        console.error('Error updating transaction:', updateError);
        return new Response('Failed to update transaction', { status: 500 });
      }

      // Update wallet balance
      const newBalance = (transaction.wallets?.available_balance || 0) + (amount / 100);
      const { error: walletError } = await supabase
        .from('wallets')
        .update({
          available_balance: newBalance,
          updated_at: new Date().toISOString()
        })
        .eq('id', transaction.wallet_id);

      if (walletError) {
        console.error('Error updating wallet balance:', walletError);
        return new Response('Failed to update wallet', { status: 500 });
      }

      console.log(`Wallet ${transaction.wallet_id} balance updated to ₦${newBalance}`);

      return new Response('OK', { status: 200 });
    }

    // Handle other events as needed
    console.log('Unhandled event type:', event.event);
    return new Response('Event received', { status: 200 });

  } catch (error: any) {
    console.error('Webhook processing error:', error);
    return new Response(
      JSON.stringify({ error: error.message }), 
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
});