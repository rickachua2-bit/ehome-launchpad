import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PaystackChargeResponse {
  status: boolean;
  message: string;
  data?: {
    id: string;
    status: 'success' | 'failed';
    reference: string;
    amount: number;
    gateway_response: string;
  };
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting auto-debit processing...');

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get due payments for auto-debit
    const { data: duePayments, error: paymentsError } = await supabase
      .rpc('get_due_payments_for_auto_debit');

    if (paymentsError) {
      console.error('Error fetching due payments:', paymentsError);
      throw paymentsError;
    }

    console.log(`Found ${duePayments?.length || 0} payments due for auto-debit`);

    const results = {
      processed: 0,
      successful: 0,
      failed: 0,
      errors: [] as string[]
    };

    if (!duePayments || duePayments.length === 0) {
      return new Response(JSON.stringify({
        success: true,
        message: 'No payments due for auto-debit',
        results
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    // Process each payment
    for (const payment of duePayments) {
      try {
        results.processed++;
        console.log(`Processing payment for contract ${payment.contract_id}`);

        let paymentSuccess = false;
        let paymentMethod = 'wallet';
        let failureReason = '';

        // Get user's wallet and auto-debit settings
        const { data: wallet } = await supabase
          .from('wallets')
          .select('*')
          .eq('user_id', payment.user_id)
          .single();

        const { data: autoDebitSettings } = await supabase
          .from('auto_debit_settings')
          .select('*')
          .eq('user_id', payment.user_id)
          .single();

        // Try wallet payment first
        if (wallet && wallet.balance >= payment.amount) {
          console.log(`Attempting wallet payment for user ${payment.user_id}`);
          
          const newBalance = wallet.balance - payment.amount;
          
          // Update wallet balance
          const { error: walletError } = await supabase
            .from('wallets')
            .update({ balance: newBalance })
            .eq('user_id', payment.user_id);

          if (!walletError) {
            // Record wallet transaction
            await supabase
              .from('wallet_transactions')
              .insert({
                wallet_id: wallet.id,
                user_id: payment.user_id,
                transaction_type: 'debit',
                amount: payment.amount,
                description: `Auto-debit payment for ${payment.contract_type} contract`,
                status: 'completed',
                payment_method: 'wallet',
              });

            paymentSuccess = true;
            paymentMethod = 'wallet';
          } else {
            failureReason = 'Wallet debit failed';
          }
        } else if (payment.paystack_authorization_code) {
          console.log(`Attempting card payment for user ${payment.user_id}`);
          
          // Try Paystack authorization charge
          const paystackResponse = await fetch('https://api.paystack.co/transaction/charge_authorization', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${Deno.env.get('PAYSTACK_SECRET_KEY')}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              authorization_code: payment.paystack_authorization_code,
              email: `user_${payment.user_id}@ehomes.com`, // This should come from user profile
              amount: payment.amount * 100, // Paystack expects kobo
              reference: `auto_debit_${payment.contract_id}_${Date.now()}`,
            }),
          });

          const paystackData: PaystackChargeResponse = await paystackResponse.json();
          
          if (paystackData.status && paystackData.data?.status === 'success') {
            paymentSuccess = true;
            paymentMethod = 'card';
          } else {
            failureReason = paystackData.message || 'Card payment failed';
          }
        } else {
          failureReason = 'No valid payment method available';
        }

        // Record payment in contract_payments table
        const paymentRecord = {
          contract_id: payment.contract_id,
          contract_type: payment.contract_type,
          amount: payment.amount,
          payment_date: new Date().toISOString().split('T')[0],
          due_date: payment.due_date,
          payment_method: paymentMethod,
          payment_status: paymentSuccess ? 'completed' : 'failed',
          is_auto_debit: true,
          auto_debit_attempt_count: 1,
          auto_debit_failure_reason: paymentSuccess ? null : failureReason,
        };

        await supabase
          .from('contract_payments')
          .insert(paymentRecord);

        if (paymentSuccess) {
          results.successful++;
          
          // Update contract with successful payment
          const tableName = payment.contract_type === 'rent_to_own' ? 'rent_to_own_contracts' : 'pay_to_own_contracts';
          
          // Calculate next payment date
          const nextPaymentDate = new Date(payment.due_date);
          nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1);

          if (payment.contract_type === 'rent_to_own') {
            const { data: contract } = await supabase
              .from('rent_to_own_contracts')
              .select('*')
              .eq('id', payment.contract_id)
              .single();

            if (contract) {
              const newTotalPaid = contract.total_paid + contract.equity_portion;
              const newEquityPercentage = (newTotalPaid / contract.property_value) * 100;
              
              await supabase
                .from('rent_to_own_contracts')
                .update({
                  total_paid: newTotalPaid,
                  equity_percentage: newEquityPercentage,
                  next_payment_due: nextPaymentDate.toISOString().split('T')[0],
                  last_auto_debit_attempt: new Date().toISOString(),
                  auto_debit_failures: 0,
                  status: newEquityPercentage >= 100 ? 'completed' : 'active',
                })
                .eq('id', payment.contract_id);
            }
          } else {
            const { data: contract } = await supabase
              .from('pay_to_own_contracts')
              .select('*')
              .eq('id', payment.contract_id)
              .single();

            if (contract) {
              const newTotalPaid = contract.total_paid + payment.amount;
              const newInstallmentsPaid = contract.installments_paid + 1;
              const newRemainingBalance = contract.property_value - newTotalPaid;
              
              await supabase
                .from('pay_to_own_contracts')
                .update({
                  total_paid: newTotalPaid,
                  installments_paid: newInstallmentsPaid,
                  remaining_balance: newRemainingBalance,
                  next_payment_due: nextPaymentDate.toISOString().split('T')[0],
                  last_auto_debit_attempt: new Date().toISOString(),
                  auto_debit_failures: 0,
                  status: newInstallmentsPaid >= contract.total_installments ? 'completed' : 'active',
                })
                .eq('id', payment.contract_id);
            }
          }

          // Create success notification
          await supabase
            .from('payment_notifications')
            .insert({
              user_id: payment.user_id,
              contract_id: payment.contract_id,
              contract_type: payment.contract_type,
              notification_type: 'success',
              title: 'Auto-Debit Payment Successful',
              message: `Your payment of ₦${payment.amount.toLocaleString()} has been automatically processed.`,
              sent_at: new Date().toISOString(),
              metadata: { payment_method: paymentMethod, amount: payment.amount },
            });

        } else {
          results.failed++;
          
          // Update contract with failed attempt
          const tableName = payment.contract_type === 'rent_to_own' ? 'rent_to_own_contracts' : 'pay_to_own_contracts';
          
          await supabase
            .from(tableName)
            .update({
              last_auto_debit_attempt: new Date().toISOString(),
              auto_debit_failures: supabase.raw('auto_debit_failures + 1'),
            })
            .eq('id', payment.contract_id);

          // Create failure notification
          await supabase
            .from('payment_notifications')
            .insert({
              user_id: payment.user_id,
              contract_id: payment.contract_id,
              contract_type: payment.contract_type,
              notification_type: 'failure',
              title: 'Auto-Debit Payment Failed',
              message: `Your auto-debit payment of ₦${payment.amount.toLocaleString()} failed. ${failureReason}. Please pay manually to avoid late fees.`,
              sent_at: new Date().toISOString(),
              metadata: { failure_reason: failureReason, amount: payment.amount },
            });
        }

        console.log(`Payment ${paymentSuccess ? 'successful' : 'failed'} for contract ${payment.contract_id}`);

      } catch (error) {
        console.error(`Error processing payment for contract ${payment.contract_id}:`, error);
        results.errors.push(`Contract ${payment.contract_id}: ${error.message}`);
        results.failed++;
      }
    }

    console.log('Auto-debit processing completed:', results);

    return new Response(JSON.stringify({
      success: true,
      message: 'Auto-debit processing completed',
      results
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error in auto-debit processing:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});