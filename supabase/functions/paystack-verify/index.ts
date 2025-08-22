import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { reference } = await req.json();

    if (!reference) {
      throw new Error('Payment reference is required');
    }

    console.log('Verifying Paystack payment:', reference);

    // Verify transaction with Paystack
    const paystackResponse = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('PAYSTACK_SECRET_KEY')}`,
        'Content-Type': 'application/json',
      },
    });

    const paystackResult = await paystackResponse.json();

    if (!paystackResult.status) {
      console.error('Paystack verification failed:', paystackResult);
      throw new Error(paystackResult.message || 'Payment verification failed');
    }

    const transactionData = paystackResult.data;
    console.log('Paystack verification successful:', { 
      reference, 
      status: transactionData.status,
      amount: transactionData.amount 
    });

    // Update transaction in database
    const supabaseService = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    if (transactionData.status === 'success') {
      // Update transaction status
      const { error: updateError } = await supabaseService
        .from('wallet_transactions')
        .update({
          status: 'completed',
          updated_at: new Date().toISOString()
        })
        .eq('payment_reference', reference);

      if (updateError) {
        console.error('Error updating transaction:', updateError);
      }

      // Update wallet balance if user exists
      if (transactionData.metadata?.user_id) {
        const amountInNaira = transactionData.amount / 100; // Convert from kobo to naira
        
        // Get current wallet balance
        const { data: wallet, error: walletError } = await supabaseService
          .from('wallets')
          .select('balance')
          .eq('user_id', transactionData.metadata.user_id)
          .single();

        if (!walletError && wallet) {
          // Update wallet balance
          await supabaseService
            .from('wallets')
            .update({
              balance: wallet.balance + amountInNaira,
              updated_at: new Date().toISOString()
            })
            .eq('user_id', transactionData.metadata.user_id);

          console.log('Wallet balance updated for user:', transactionData.metadata.user_id);
        }
      }
    } else {
      // Update transaction as failed
      await supabaseService
        .from('wallet_transactions')
        .update({
          status: 'failed',
          updated_at: new Date().toISOString()
        })
        .eq('payment_reference', reference);
    }

    return new Response(
      JSON.stringify({
        success: true,
        status: transactionData.status,
        amount: transactionData.amount / 100, // Convert to naira
        currency: transactionData.currency,
        customer: transactionData.customer,
        reference: transactionData.reference,
        paid_at: transactionData.paid_at,
        metadata: transactionData.metadata
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error) {
    console.error('Payment verification error:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    );
  }
});