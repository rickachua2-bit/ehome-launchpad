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

        // First, check if transaction already has metadata with user_id
        const { data: existingTxn } = await supabase
          .from('wallet_transactions')
          .select('user_id, wallet_id')
          .eq('reference', txn.reference)
          .maybeSingle();

        if (existingTxn) {
          userId = existingTxn.user_id;
          walletId = existingTxn.wallet_id;
          console.log(`Found existing transaction for ${txn.reference}, will update instead`);
        }

        // If not found in transactions, try to find user by email
        if (!userId && txn.customer?.email) {
          const { data: userData } = await supabase.auth.admin.listUsers();
          const user = userData?.users?.find(u => u.email?.toLowerCase() === txn.customer.email?.toLowerCase());
          
          if (user) {
            userId = user.id;
            console.log(`Matched user by email: ${txn.customer.email} -> ${userId}`);

            // Get or create wallet
            const { data: wallet } = await supabase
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
              console.log(`Created new wallet ${walletId} for user ${userId}`);
            }
          } else {
            console.log(`No user found for email: ${txn.customer.email}`);
          }
        }

        // If we couldn't find a user, skip this transaction
        if (!walletId || !userId) {
          console.log(`Skipping transaction ${txn.reference} - no matching user (email: ${txn.customer?.email || 'none'})`);
          skippedCount++;
          continue;
        }

        // Insert or update transaction
        const amount = txn.amount / 100; // Convert from kobo to naira
        
        const transactionData = {
          wallet_id: walletId,
          user_id: userId,
          type: 'credit' as const,
          amount: amount,
          description: `Wallet funding via Paystack (${txn.channel || 'card'})`,
          status: 'completed' as const,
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
            sync_timestamp: new Date().toISOString(),
          },
          created_at: txn.created_at || txn.paid_at,
          updated_at: new Date().toISOString(),
        };

        // Use upsert to handle both insert and update
        const { error: upsertError } = await supabase
          .from('wallet_transactions')
          .upsert(transactionData, {
            onConflict: 'reference',
            ignoreDuplicates: false,
          });

        if (upsertError) {
          console.error(`Error upserting transaction ${txn.reference}:`, upsertError);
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

        console.log(`Successfully synced transaction ${txn.reference} for user ${userId} (₦${amount})`);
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
