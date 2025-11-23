import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  console.log('Payment verification function called');
  
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { reference } = await req.json();
    
    if (!reference) {
      return new Response(
        JSON.stringify({ error: 'Payment reference is required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    console.log('Verifying payment reference:', reference);

    // Verify payment with Paystack
    const paystackSecret = Deno.env.get('PAYSTACK_SECRET_KEY');
    if (!paystackSecret) {
      throw new Error('Paystack secret key not configured');
    }

    const verifyResponse = await fetch(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${paystackSecret}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const verifyData = await verifyResponse.json();
    console.log('Paystack verification response:', verifyData);

    if (!verifyData.status || verifyData.data.status !== 'success') {
      return new Response(
        JSON.stringify({ 
          error: 'Payment verification failed',
          status: verifyData.data?.status || 'unknown'
        }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Initialize Supabase client with service role key
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Find the pending transaction
    const { data: transaction, error: findError } = await supabase
      .from('wallet_transactions')
      .select('*, wallets(*)')
      .eq('reference', reference)
      .maybeSingle();

    if (findError) {
      console.error('Error finding transaction:', findError);
      return new Response(
        JSON.stringify({ error: 'Transaction lookup failed' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    if (!transaction) {
      console.log('Transaction not found:', reference);
      return new Response(
        JSON.stringify({ error: 'Transaction not found' }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Check if already completed
    if (transaction.status === 'completed') {
      console.log('Transaction already completed:', reference);
      return new Response(
        JSON.stringify({ 
          message: 'Payment already processed',
          transaction_id: transaction.id,
          amount: transaction.amount
        }),
        { 
          status: 200, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    console.log('Found pending transaction:', transaction.id);

    // Update transaction status
    const { error: updateError } = await supabase
      .from('wallet_transactions')
      .update({
        status: 'completed',
        updated_at: new Date().toISOString(),
        metadata: {
          ...transaction.metadata,
          paystack_response: verifyData.data,
          verified_at: new Date().toISOString()
        }
      })
      .eq('id', transaction.id);

    if (updateError) {
      console.error('Error updating transaction:', updateError);
      return new Response(
        JSON.stringify({ error: 'Failed to update transaction' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Update wallet balance
    const amount = verifyData.data.amount / 100; // Convert from kobo to naira
    const newBalance = (transaction.wallets?.available_balance || 0) + amount;
    
    const { error: walletError } = await supabase
      .from('wallets')
      .update({
        available_balance: newBalance,
        updated_at: new Date().toISOString()
      })
      .eq('id', transaction.wallet_id);

    if (walletError) {
      console.error('Error updating wallet balance:', walletError);
      return new Response(
        JSON.stringify({ error: 'Failed to update wallet' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    console.log(`Wallet ${transaction.wallet_id} balance updated to ₦${newBalance}`);

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Payment verified and wallet updated',
        transaction_id: transaction.id,
        amount: amount,
        new_balance: newBalance
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error: any) {
    console.error('Error in payment verification:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Internal server error',
        details: error.toString()
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
