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
    console.log('Starting payment reminder processing...');

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const today = new Date();
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(today.getDate() + 3);
    
    const oneDayFromNow = new Date();
    oneDayFromNow.setDate(today.getDate() + 1);

    // Get contracts with auto-debit enabled that are due in 3 days
    const { data: threeDayReminders, error: threeDayError } = await supabase
      .from('rent_to_own_contracts')
      .select(`
        id, user_id, monthly_rent, next_payment_due, auto_debit_enabled,
        properties!inner(title)
      `)
      .eq('auto_debit_enabled', true)
      .eq('status', 'active')
      .eq('next_payment_due', threeDaysFromNow.toISOString().split('T')[0]);

    const { data: threeDayPayToOwnReminders, error: threeDayPayToOwnError } = await supabase
      .from('pay_to_own_contracts')
      .select(`
        id, user_id, installment_amount, next_payment_due, auto_debit_enabled,
        properties!inner(title)
      `)
      .eq('auto_debit_enabled', true)
      .eq('status', 'active')
      .eq('next_payment_due', threeDaysFromNow.toISOString().split('T')[0]);

    // Get contracts with auto-debit enabled that are due in 1 day
    const { data: oneDayReminders, error: oneDayError } = await supabase
      .from('rent_to_own_contracts')
      .select(`
        id, user_id, monthly_rent, next_payment_due, auto_debit_enabled,
        properties!inner(title)
      `)
      .eq('auto_debit_enabled', true)
      .eq('status', 'active')
      .eq('next_payment_due', oneDayFromNow.toISOString().split('T')[0]);

    const { data: oneDayPayToOwnReminders, error: oneDayPayToOwnError } = await supabase
      .from('pay_to_own_contracts')
      .select(`
        id, user_id, installment_amount, next_payment_due, auto_debit_enabled,
        properties!inner(title)
      `)
      .eq('auto_debit_enabled', true)
      .eq('status', 'active')
      .eq('next_payment_due', oneDayFromNow.toISOString().split('T')[0]);

    if (threeDayError || threeDayPayToOwnError || oneDayError || oneDayPayToOwnError) {
      throw new Error('Error fetching contracts for reminders');
    }

    const results = {
      threeDayReminders: 0,
      oneDayReminders: 0,
      errors: [] as string[]
    };

    // Process 3-day reminders for rent-to-own contracts
    if (threeDayReminders) {
      for (const contract of threeDayReminders) {
        try {
          await supabase
            .from('payment_notifications')
            .insert({
              user_id: contract.user_id,
              contract_id: contract.id,
              contract_type: 'rent_to_own',
              notification_type: 'reminder_3_days',
              title: 'Payment Reminder - 3 Days',
              message: `Your rent payment of ₦${contract.monthly_rent.toLocaleString()} for ${contract.properties.title} will be auto-debited in 3 days (${new Date(contract.next_payment_due).toLocaleDateString()}).`,
              scheduled_for: new Date().toISOString(),
              sent_at: new Date().toISOString(),
              metadata: {
                amount: contract.monthly_rent,
                property_title: contract.properties.title,
                due_date: contract.next_payment_due
              },
            });

          results.threeDayReminders++;
        } catch (error) {
          results.errors.push(`3-day reminder for rent-to-own contract ${contract.id}: ${error.message}`);
        }
      }
    }

    // Process 3-day reminders for pay-to-own contracts
    if (threeDayPayToOwnReminders) {
      for (const contract of threeDayPayToOwnReminders) {
        try {
          await supabase
            .from('payment_notifications')
            .insert({
              user_id: contract.user_id,
              contract_id: contract.id,
              contract_type: 'pay_to_own',
              notification_type: 'reminder_3_days',
              title: 'Payment Reminder - 3 Days',
              message: `Your installment payment of ₦${contract.installment_amount.toLocaleString()} for ${contract.properties.title} will be auto-debited in 3 days (${new Date(contract.next_payment_due).toLocaleDateString()}).`,
              scheduled_for: new Date().toISOString(),
              sent_at: new Date().toISOString(),
              metadata: {
                amount: contract.installment_amount,
                property_title: contract.properties.title,
                due_date: contract.next_payment_due
              },
            });

          results.threeDayReminders++;
        } catch (error) {
          results.errors.push(`3-day reminder for pay-to-own contract ${contract.id}: ${error.message}`);
        }
      }
    }

    // Process 1-day reminders for rent-to-own contracts
    if (oneDayReminders) {
      for (const contract of oneDayReminders) {
        try {
          await supabase
            .from('payment_notifications')
            .insert({
              user_id: contract.user_id,
              contract_id: contract.id,
              contract_type: 'rent_to_own',
              notification_type: 'reminder_1_day',
              title: 'Payment Reminder - Tomorrow',
              message: `Your rent payment of ₦${contract.monthly_rent.toLocaleString()} for ${contract.properties.title} will be auto-debited tomorrow (${new Date(contract.next_payment_due).toLocaleDateString()}). Please ensure sufficient wallet balance.`,
              scheduled_for: new Date().toISOString(),
              sent_at: new Date().toISOString(),
              metadata: {
                amount: contract.monthly_rent,
                property_title: contract.properties.title,
                due_date: contract.next_payment_due
              },
            });

          results.oneDayReminders++;
        } catch (error) {
          results.errors.push(`1-day reminder for rent-to-own contract ${contract.id}: ${error.message}`);
        }
      }
    }

    // Process 1-day reminders for pay-to-own contracts
    if (oneDayPayToOwnReminders) {
      for (const contract of oneDayPayToOwnReminders) {
        try {
          await supabase
            .from('payment_notifications')
            .insert({
              user_id: contract.user_id,
              contract_id: contract.id,
              contract_type: 'pay_to_own',
              notification_type: 'reminder_1_day',
              title: 'Payment Reminder - Tomorrow',
              message: `Your installment payment of ₦${contract.installment_amount.toLocaleString()} for ${contract.properties.title} will be auto-debited tomorrow (${new Date(contract.next_payment_due).toLocaleDateString()}). Please ensure sufficient wallet balance.`,
              scheduled_for: new Date().toISOString(),
              sent_at: new Date().toISOString(),
              metadata: {
                amount: contract.installment_amount,
                property_title: contract.properties.title,
                due_date: contract.next_payment_due
              },
            });

          results.oneDayReminders++;
        } catch (error) {
          results.errors.push(`1-day reminder for pay-to-own contract ${contract.id}: ${error.message}`);
        }
      }
    }

    console.log('Payment reminder processing completed:', results);

    return new Response(JSON.stringify({
      success: true,
      message: 'Payment reminder processing completed',
      results
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error in payment reminder processing:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});