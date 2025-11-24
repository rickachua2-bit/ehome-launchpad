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

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log('Starting insurance auto-renewal job...');

    const now = new Date();

    // Fetch policies due for renewal
    const { data: policies, error: fetchError } = await supabase
      .from('user_insurance_policies')
      .select(`
        *,
        wallets:user_id (balance)
      `)
      .eq('status', 'active')
      .eq('auto_renewal', true)
      .lte('next_payment_date', now.toISOString());

    if (fetchError) {
      console.error('Error fetching policies:', fetchError);
      throw fetchError;
    }

    console.log(`Found ${policies?.length || 0} policies due for renewal`);

    let renewalsProcessed = 0;
    let renewalsFailed = 0;

    for (const policy of policies || []) {
      console.log(`Processing renewal for policy ${policy.id}`);

      const walletBalance = policy.wallets?.balance || 0;
      const premiumAmount = policy.premium_amount;

      // Check if sufficient balance
      if (walletBalance < premiumAmount) {
        console.log(`Insufficient balance for policy ${policy.id}`);
        
        // TODO: Send insufficient balance notification
        renewalsFailed++;
        continue;
      }

      // Deduct from wallet
      const { error: walletError } = await supabase
        .from('wallets')
        .update({
          balance: walletBalance - premiumAmount,
        })
        .eq('user_id', policy.user_id);

      if (walletError) {
        console.error(`Wallet deduction failed for policy ${policy.id}:`, walletError);
        renewalsFailed++;
        continue;
      }

      // Calculate next payment date
      let nextPaymentDate = new Date(policy.next_payment_date);
      switch (policy.payment_frequency) {
        case 'daily':
          nextPaymentDate.setDate(nextPaymentDate.getDate() + 1);
          break;
        case 'weekly':
          nextPaymentDate.setDate(nextPaymentDate.getDate() + 7);
          break;
        case 'biweekly':
          nextPaymentDate.setDate(nextPaymentDate.getDate() + 14);
          break;
        case 'monthly':
          nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1);
          break;
        case 'annual':
          nextPaymentDate.setFullYear(nextPaymentDate.getFullYear() + 1);
          break;
      }

      // Update policy
      const { error: updateError } = await supabase
        .from('user_insurance_policies')
        .update({
          next_payment_date: nextPaymentDate.toISOString(),
          updated_at: now.toISOString(),
        })
        .eq('id', policy.id);

      if (updateError) {
        console.error(`Policy update failed for ${policy.id}:`, updateError);
        // Refund wallet (rollback)
        await supabase
          .from('wallets')
          .update({
            balance: walletBalance,
          })
          .eq('user_id', policy.user_id);
        
        renewalsFailed++;
        continue;
      }

      // Create wallet transaction
      await supabase.from('wallet_transactions').insert({
        user_id: policy.user_id,
        amount: -premiumAmount,
        transaction_type: 'payment',
        description: `Insurance premium payment (auto-renewal) - Policy #${policy.id.substring(0, 8)}`,
        status: 'completed',
      });

      // Create insurance payment record
      await supabase.from('insurance_payments').insert({
        policy_id: policy.id,
        user_id: policy.user_id,
        amount: premiumAmount,
        payment_method: 'wallet',
        payment_status: 'completed',
        transaction_reference: `AUTO-${policy.id}-${Date.now()}`,
      });

      console.log(`Successfully renewed policy ${policy.id}`);
      renewalsProcessed++;

      // TODO: Send renewal confirmation notification
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Auto-renewals processed: ${renewalsProcessed} succeeded, ${renewalsFailed} failed`,
        renewalsProcessed,
        renewalsFailed,
        totalPolicies: policies?.length || 0,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in insurance-auto-renewal:', error);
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