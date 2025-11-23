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
      const { reference, amount, status, metadata, customer } = event.data;
      
      console.log('Processing successful charge:', reference);
      console.log('Amount (kobo):', amount);
      console.log('Customer:', customer?.email);

      // Find the transaction (pending or completed)
      let { data: transaction, error: findError } = await supabase
        .from('wallet_transactions')
        .select('*, user_wallets!wallet_id(*)')
        .eq('reference', reference)
        .maybeSingle();

      if (findError) {
        console.error('Error finding transaction:', findError);
        return new Response('Transaction lookup failed', { status: 500 });
      }

      let walletData = transaction?.user_wallets;

      // If transaction doesn't exist, create it automatically
      if (!transaction && metadata?.user_id) {
        console.log('Transaction not found, creating automatically for user:', metadata.user_id);

        // Get or create wallet - prefer wallet_id from metadata if provided
        let { data: wallet } = metadata?.wallet_id 
          ? await supabase
              .from('user_wallets')
              .select('*')
              .eq('id', metadata.wallet_id)
              .maybeSingle()
          : await supabase
              .from('user_wallets')
              .select('*')
              .eq('user_id', metadata.user_id)
              .maybeSingle();

        if (!wallet) {
          console.log('Creating new wallet for user:', metadata.user_id);
          const { data: newWallet, error: walletCreateError } = await supabase
            .from('user_wallets')
            .insert({
              user_id: metadata.user_id,
              available_balance: 0,
              escrow_balance: 0,
              currency: 'NGN'
            })
            .select()
            .single();

          if (walletCreateError) {
            console.error('Error creating wallet:', walletCreateError);
            return new Response('Failed to create wallet', { status: 500 });
          }
          wallet = newWallet;
        }

        walletData = wallet;

        // Create the transaction record
        const amountInNaira = amount / 100;
        const { data: newTxn, error: createError } = await supabase
          .from('wallet_transactions')
          .insert({
            user_id: metadata.user_id,
            wallet_id: wallet.id,
            transaction_type: 'credit',
            amount: amountInNaira,
            description: `Wallet funding via Paystack (${event.data.channel || 'card'}) - Auto-captured`,
            reference: reference,
            status: 'completed',
            payment_method: event.data.channel || 'paystack',
            source_type: 'paystack',
            metadata: {
              paystack_response: event.data,
              auto_created: true,
              webhook_captured: true,
              captured_at: new Date().toISOString()
            }
          })
          .select('*, user_wallets!wallet_id(*)')
          .single();

        if (createError) {
          console.error('Error creating transaction:', createError);
          return new Response('Failed to create transaction', { status: 500 });
        }

        transaction = newTxn;
        walletData = newTxn.user_wallets;
        console.log('Transaction auto-created:', transaction.id);
      }

      if (!transaction) {
        console.error('Could not find or create transaction for reference:', reference);
        return new Response('Transaction processing failed', { status: 400 });
      }

      // Skip if already completed
      if (transaction.status === 'completed' && !transaction.metadata?.auto_created) {
        console.log('Transaction already completed:', transaction.id);
        return new Response('Already processed', { status: 200 });
      }

      console.log('Found/created transaction:', transaction.id);

      // Update transaction status to completed if it was pending
      if (transaction.status === 'pending') {
        const { error: updateError } = await supabase
          .from('wallet_transactions')
          .update({
            status: 'completed',
            updated_at: new Date().toISOString(),
            metadata: {
              ...transaction.metadata,
              paystack_response: event.data,
              webhook_completed: true,
              completed_at: new Date().toISOString()
            }
          })
          .eq('id', transaction.id);

        if (updateError) {
          console.error('Error updating transaction:', updateError);
          return new Response('Failed to update transaction', { status: 500 });
        }
      }

      // Update wallet balance
      const currentBalance = (walletData?.available_balance ?? 0) as number;
      const amountInNaira = amount / 100;
      const newBalance = currentBalance + amountInNaira;
      
      console.log('Current balance:', currentBalance, 'Adding:', amountInNaira, 'New balance:', newBalance);

      const { error: walletError } = await supabase
        .from('user_wallets')
        .update({
          available_balance: newBalance,
          updated_at: new Date().toISOString()
        })
        .eq('id', transaction.wallet_id);

      if (walletError) {
        console.error('Error updating wallet balance:', walletError);
        return new Response('Failed to update wallet', { status: 500 });
      }

      console.log(`✅ Wallet ${transaction.wallet_id} balance updated to ₦${newBalance}`);
      console.log(`✅ Transaction ${transaction.id} completed successfully`);

      // Send transaction email notification
      try {
        console.log('Sending transaction email notification...');
        
        // Get user details
        const { data: userData } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('user_id', transaction.user_id)
          .single();

        await supabase.functions.invoke('send-transaction-email', {
          body: {
            transactionId: transaction.id,
            userId: transaction.user_id,
            userName: userData?.full_name || 'User',
            userEmail: customer?.email || metadata?.email,
            transactionType: 'credit',
            amount: amountInNaira,
            description: `Wallet funding via Paystack (${event.data.channel || 'card'})`,
            reference: reference,
            status: 'completed',
            paymentMethod: event.data.channel || 'paystack',
            balanceAfter: newBalance,
            category: 'wallet_funding',
          }
        });
        
        console.log('✅ Email notification sent');
      } catch (emailError) {
        console.error('Email notification failed (non-critical):', emailError);
        // Don't fail the webhook if email fails
      }

      return new Response('OK', { status: 200 });
    }

    // Handle transfer success event
    if (event.event === 'transfer.success') {
      const { reference, amount, recipient, transfer_code } = event.data;
      
      console.log('Processing successful transfer:', reference);

      // Find withdrawal request by transfer reference
      const { data: withdrawal, error: withdrawalError } = await supabase
        .from('withdrawal_requests')
        .select('*')
        .eq('metadata->>transfer_reference', reference)
        .maybeSingle();

      if (withdrawalError) {
        console.error('Error finding withdrawal:', withdrawalError);
        return new Response('Withdrawal lookup failed', { status: 500 });
      }

      if (withdrawal && withdrawal.status !== 'completed') {
        console.log('Updating withdrawal status to completed:', withdrawal.id);
        
        // Update withdrawal request status
        const { error: updateError } = await supabase
          .from('withdrawal_requests')
          .update({
            status: 'completed',
            processed_date: new Date().toISOString(),
            metadata: {
              ...withdrawal.metadata,
              paystack_transfer_success: event.data,
              completed_at: new Date().toISOString()
            }
          })
          .eq('id', withdrawal.id);

        if (updateError) {
          console.error('Error updating withdrawal:', updateError);
        }

        // Send success email
        try {
          const { data: userData } = await supabase.auth.admin.getUserById(withdrawal.user_id);
          
          await supabase.functions.invoke('smtp-email-sender', {
            body: {
              to: userData.user?.email,
              subject: 'Withdrawal Completed - eHomes',
              template: 'withdrawal_completed',
              data: {
                amount: withdrawal.amount,
                net_amount: withdrawal.net_amount,
                processing_fee: withdrawal.processing_fee,
                bank_details: withdrawal.bank_details,
                reference: reference,
                status: 'completed'
              }
            }
          });
          console.log('✅ Completion email sent');
        } catch (emailError) {
          console.error('Email notification failed (non-critical):', emailError);
        }

        console.log('✅ Withdrawal completed successfully');
      }

      return new Response('OK', { status: 200 });
    }

    // Handle transfer failed event
    if (event.event === 'transfer.failed' || event.event === 'transfer.reversed') {
      const { reference, amount } = event.data;
      
      console.log('Processing failed/reversed transfer:', reference);

      // Find withdrawal request
      const { data: withdrawal, error: withdrawalError } = await supabase
        .from('withdrawal_requests')
        .select('*')
        .eq('metadata->>transfer_reference', reference)
        .maybeSingle();

      if (withdrawalError || !withdrawal) {
        console.error('Error finding withdrawal:', withdrawalError);
        return new Response('Withdrawal lookup failed', { status: 500 });
      }

      console.log('Refunding withdrawal:', withdrawal.id);

      // Update withdrawal status to failed
      const { error: updateError } = await supabase
        .from('withdrawal_requests')
        .update({
          status: 'failed',
          metadata: {
            ...withdrawal.metadata,
            paystack_transfer_failure: event.data,
            failed_at: new Date().toISOString()
          }
        })
        .eq('id', withdrawal.id);

      if (updateError) {
        console.error('Error updating withdrawal:', updateError);
      }

      // Refund user's wallet
      const { data: wallet } = await supabase
        .from('user_wallets')
        .select('available_balance, escrow_balance')
        .eq('id', withdrawal.wallet_id)
        .single();

      if (wallet) {
        const refundAmount = withdrawal.amount;
        const newBalance = (wallet.available_balance ?? 0) + refundAmount;

        const { error: refundError } = await supabase
          .from('user_wallets')
          .update({
            available_balance: newBalance,
            updated_at: new Date().toISOString()
          })
          .eq('id', withdrawal.wallet_id);

        if (refundError) {
          console.error('Error refunding wallet:', refundError);
        } else {
          // Create refund transaction
          await supabase
            .from('wallet_transactions')
            .insert({
              wallet_id: withdrawal.wallet_id,
              user_id: withdrawal.user_id,
              amount: refundAmount,
              transaction_type: 'credit',
              description: `Withdrawal refund - Transfer failed`,
              reference: `REFUND-${reference}`,
              status: 'completed',
              payment_method: 'system_refund',
              source_type: 'refund',
              metadata: {
                original_withdrawal_id: withdrawal.id,
                reason: 'transfer_failed'
              }
            });

          console.log('✅ Wallet refunded:', refundAmount);
        }
      }

      // Send failure email
      try {
        const { data: userData } = await supabase.auth.admin.getUserById(withdrawal.user_id);
        
        await supabase.functions.invoke('smtp-email-sender', {
          body: {
            to: userData.user?.email,
            subject: 'Withdrawal Failed - Refunded - eHomes',
            template: 'withdrawal_failed',
            data: {
              amount: withdrawal.amount,
              bank_details: withdrawal.bank_details,
              reference: reference,
              reason: event.data.reason || 'Transfer failed',
              status: 'failed'
            }
          }
        });
        console.log('✅ Failure notification sent');
      } catch (emailError) {
        console.error('Email notification failed (non-critical):', emailError);
      }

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