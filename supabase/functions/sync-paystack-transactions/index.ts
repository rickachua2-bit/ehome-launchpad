import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const paystackSecret = Deno.env.get('PAYSTACK_SECRET_KEY');
    if (!paystackSecret) {
      throw new Error('Paystack secret key not configured');
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Get request parameters
    const { perPage = 100, page = 1 } = await req.json().catch(() => ({}));

    console.log(`Fetching Paystack transactions: page ${page}, perPage ${perPage}`);

    // Fetch transactions from Paystack
    const paystackResponse = await fetch(
      `https://api.paystack.co/transaction?perPage=${perPage}&page=${page}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${paystackSecret}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!paystackResponse.ok) {
      const errorData = await paystackResponse.json();
      throw new Error(`Paystack API error: ${errorData.message}`);
    }

    const paystackData = await paystackResponse.json();
    
    if (!paystackData.status) {
      throw new Error('Paystack API returned unsuccessful status');
    }

    const transactions = paystackData.data;
    console.log(`Fetched ${transactions.length} transactions from Paystack`);

    let insertedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;

    // Process each transaction
    for (const txn of transactions) {
      try {
        // Only process successful transactions
        if (txn.status !== 'success') {
          console.log(`Skipping transaction ${txn.reference} with status: ${txn.status}`);
          skippedCount++;
          continue;
        }

        // Check if transaction already exists
        const { data: existing } = await supabase
          .from('wallet_transactions')
          .select('id')
          .eq('reference', txn.reference)
          .maybeSingle();

        if (existing) {
          console.log(`Transaction ${txn.reference} already exists`);
          skippedCount++;
          continue;
        }

        // Get or create wallet for the customer
        let walletId = null;
        let userId = null;

        // Try to find user by email if available
        if (txn.customer?.email) {
          const { data: userData } = await supabase.auth.admin.listUsers();
          const user = userData?.users?.find(u => u.email === txn.customer.email);
          
          if (user) {
            userId = user.id;

            // Get or create wallet
            const { data: wallet, error: walletError } = await supabase
              .from('wallets')
              .select('id')
              .eq('user_id', userId)
              .maybeSingle();

            if (wallet) {
              walletId = wallet.id;
            } else {
              // Create wallet
              const { data: newWallet, error: createError } = await supabase
                .from('wallets')
                .insert({
                  user_id: userId,
                  available_balance: 0,
                  currency: txn.currency || 'NGN',
                })
                .select('id')
                .single();

              if (createError) {
                console.error(`Error creating wallet for user ${userId}:`, createError);
                errorCount++;
                continue;
              }
              walletId = newWallet.id;
            }
          }
        }

        // If we couldn't find a user, skip this transaction
        if (!walletId || !userId) {
          console.log(`Could not find user for transaction ${txn.reference}`);
          skippedCount++;
          continue;
        }

        // Insert transaction
        const amount = txn.amount / 100; // Convert from kobo to naira
        
        const { error: insertError } = await supabase
          .from('wallet_transactions')
          .insert({
            wallet_id: walletId,
            user_id: userId,
            type: 'credit',
            amount: amount,
            description: `Wallet funding via Paystack (${txn.channel || 'card'})`,
            status: 'completed',
            reference: txn.reference,
            payment_method: txn.channel || 'paystack',
            source_type: 'paystack',
            metadata: {
              paystack_id: txn.id,
              channel: txn.channel,
              paid_at: txn.paid_at,
              customer: txn.customer,
              authorization: txn.authorization,
              synced_from_api: true,
            },
            created_at: txn.created_at || txn.paid_at,
            updated_at: new Date().toISOString(),
          });

        if (insertError) {
          console.error(`Error inserting transaction ${txn.reference}:`, insertError);
          errorCount++;
          continue;
        }

        // Update wallet balance
        const { data: currentWallet } = await supabase
          .from('wallets')
          .select('available_balance')
          .eq('id', walletId)
          .single();

        if (currentWallet) {
          const newBalance = (currentWallet.available_balance || 0) + amount;
          const { error: balanceError } = await supabase
            .from('wallets')
            .update({
              available_balance: newBalance,
              updated_at: new Date().toISOString(),
            })
            .eq('id', walletId);

          if (balanceError) {
            console.error(`Error updating wallet balance for ${walletId}:`, balanceError);
          }
        }

        console.log(`Successfully synced transaction ${txn.reference}`);
        insertedCount++;

      } catch (txnError) {
        console.error(`Error processing transaction ${txn.reference}:`, txnError);
        errorCount++;
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Sync completed',
        summary: {
          total_fetched: transactions.length,
          inserted: insertedCount,
          skipped: skippedCount,
          errors: errorCount,
        },
        has_more: paystackData.meta?.pageCount > page,
        next_page: page + 1,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error: any) {
    console.error('Sync error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
