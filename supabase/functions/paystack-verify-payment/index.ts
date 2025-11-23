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
    const { reference, manual_user_id } = await req.json();
    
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
    if (manual_user_id) {
      console.log('Manual user ID provided:', manual_user_id);
    }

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

    // Find the pending transaction or create one if manual_user_id is provided
    let transaction = null;
    let walletData = null;

    const { data: existingTxn, error: findError } = await supabase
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

    if (existingTxn) {
      transaction = existingTxn;
      walletData = existingTxn.wallets;
    } else if (manual_user_id) {
      // Create transaction for manual sync
      console.log('Creating new transaction for manual sync');
      
      // Get or create wallet for user
      const { data: wallet } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', manual_user_id)
        .maybeSingle();

      if (!wallet) {
        // Create wallet
        const { data: newWallet, error: walletError } = await supabase
          .from('wallets')
          .insert({
            user_id: manual_user_id,
            available_balance: 0,
            balance: 0,
            currency: verifyData.data.currency || 'NGN',
          })
          .select()
          .single();

        if (walletError) {
          console.error('Error creating wallet:', walletError);
          return new Response(
            JSON.stringify({ error: 'Failed to create wallet' }),
            { 
              status: 500, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }
        walletData = newWallet;
      } else {
        walletData = wallet;
      }

      // Create transaction record with completed status since payment is verified
      const amount = verifyData.data.amount / 100;
      const { data: newTxn, error: createError } = await supabase
        .from('wallet_transactions')
        .insert({
          wallet_id: walletData.id,
          user_id: manual_user_id,
          transaction_type: 'credit',
          amount: amount,
          description: `Wallet funding via Paystack (${verifyData.data.channel || 'card'}) - Manual Sync`,
          status: 'completed',
          reference: reference,
          payment_method: verifyData.data.channel || 'paystack',
          source_type: 'paystack',
          metadata: {
            paystack_response: verifyData.data,
            manual_sync: true,
            synced_at: new Date().toISOString()
          }
        })
        .select('*, wallets(*)')
        .single();

      if (createError) {
        console.error('Error creating transaction:', createError);
        return new Response(
          JSON.stringify({ error: 'Failed to create transaction' }),
          { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      transaction = newTxn;
      walletData = newTxn.wallets;
    }

    if (!transaction) {
      console.log('Transaction not found:', reference);
      return new Response(
        JSON.stringify({ error: 'Transaction not found. Provide manual_user_id to create it.' }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Check if already completed
    if (transaction.status === 'completed') {
      console.log('Transaction already completed:', reference);
      
      // Still return success so balance reflects correctly
      return new Response(
        JSON.stringify({ 
          success: true,
          message: 'Payment already processed',
          transaction_id: transaction.id,
          amount: transaction.amount,
          new_balance: walletData?.available_balance || 0
        }),
        { 
          status: 200, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    console.log('Found pending transaction, updating to completed:', transaction.id);

    // Update transaction status to completed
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
    const currentBalance = (walletData?.available_balance ?? walletData?.balance ?? 0) as number;
    const newBalance = currentBalance + amount;
    
    const { error: walletError } = await supabase
      .from('wallets')
      .update({
        available_balance: newBalance,
        balance: newBalance,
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
