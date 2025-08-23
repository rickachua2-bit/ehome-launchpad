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
    console.log('Starting smart payment reminder processing...');

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const today = new Date();
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(today.getDate() + 7);
    
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(today.getDate() + 3);
    
    const oneDayFromNow = new Date();
    oneDayFromNow.setDate(today.getDate() + 1);

    const oneDayAfterDue = new Date();
    oneDayAfterDue.setDate(today.getDate() - 1);

    const threeDaysAfterDue = new Date();
    threeDaysAfterDue.setDate(today.getDate() - 3);

    const sevenDaysAfterDue = new Date();
    sevenDaysAfterDue.setDate(today.getDate() - 7);

    const results = {
      sevenDayReminders: 0,
      threeDayReminders: 0,
      dueTodayReminders: 0,
      oneDayOverdueReminders: 0,
      threeDayOverdueReminders: 0,
      sevenDayOverdueReminders: 0,
      errors: [] as string[]
    };

    // Helper function to create notifications
    const createNotification = async (
      userId: string,
      contractId: string,
      contractType: string,
      notificationType: string,
      title: string,
      message: string,
      metadata: Record<string, any>
    ) => {
      await supabase
        .from('payment_notifications')
        .insert({
          user_id: userId,
          contract_id: contractId,
          contract_type: contractType,
          notification_type: notificationType,
          title,
          message,
          sent_at: new Date().toISOString(),
          metadata,
        });
    };

    // 7-day advance reminders
    const sevenDayContracts = await supabase
      .from('rent_to_own_contracts')
      .select('id, user_id, monthly_rent, next_payment_due, properties!inner(title)')
      .eq('status', 'active')
      .eq('next_payment_due', sevenDaysFromNow.toISOString().split('T')[0]);

    const sevenDayPayToOwnContracts = await supabase
      .from('pay_to_own_contracts') 
      .select('id, user_id, installment_amount, next_payment_due, properties!inner(title)')
      .eq('status', 'active')
      .eq('next_payment_due', sevenDaysFromNow.toISOString().split('T')[0]);

    // Process 7-day reminders
    if (sevenDayContracts.data) {
      for (const contract of sevenDayContracts.data) {
        try {
          await createNotification(
            contract.user_id,
            contract.id,
            'rent_to_own',
            'reminder_7_days',
            'Payment Due in 7 Days',
            `Your rent payment of ₦${contract.monthly_rent.toLocaleString()} for ${contract.properties.title} is due in 7 days (${new Date(contract.next_payment_due).toLocaleDateString()}).`,
            {
              amount: contract.monthly_rent,
              property_title: contract.properties.title,
              due_date: contract.next_payment_due,
              days_remaining: 7
            }
          );
          results.sevenDayReminders++;
        } catch (error) {
          results.errors.push(`7-day reminder error: ${error.message}`);
        }
      }
    }

    if (sevenDayPayToOwnContracts.data) {
      for (const contract of sevenDayPayToOwnContracts.data) {
        try {
          await createNotification(
            contract.user_id,
            contract.id,
            'pay_to_own',
            'reminder_7_days',
            'Payment Due in 7 Days',
            `Your installment payment of ₦${contract.installment_amount.toLocaleString()} for ${contract.properties.title} is due in 7 days (${new Date(contract.next_payment_due).toLocaleDateString()}).`,
            {
              amount: contract.installment_amount,
              property_title: contract.properties.title,
              due_date: contract.next_payment_due,
              days_remaining: 7
            }
          );
          results.sevenDayReminders++;
        } catch (error) {
          results.errors.push(`7-day reminder error: ${error.message}`);
        }
      }
    }

    // 3-day advance reminders (auto-debit warning)
    const threeDayContracts = await supabase
      .from('rent_to_own_contracts')
      .select('id, user_id, monthly_rent, next_payment_due, auto_debit_enabled, properties!inner(title)')
      .eq('status', 'active')
      .eq('next_payment_due', threeDaysFromNow.toISOString().split('T')[0]);

    const threeDayPayToOwnContracts = await supabase
      .from('pay_to_own_contracts')
      .select('id, user_id, installment_amount, next_payment_due, auto_debit_enabled, properties!inner(title)')
      .eq('status', 'active')
      .eq('next_payment_due', threeDaysFromNow.toISOString().split('T')[0]);

    // Process 3-day reminders
    if (threeDayContracts.data) {
      for (const contract of threeDayContracts.data) {
        try {
          const message = contract.auto_debit_enabled 
            ? `Auto-debit will run on ${new Date(contract.next_payment_due).toLocaleDateString()} for ₦${contract.monthly_rent.toLocaleString()}. Please ensure funds are available.`
            : `Your rent payment of ₦${contract.monthly_rent.toLocaleString()} for ${contract.properties.title} is due in 3 days.`;
            
          await createNotification(
            contract.user_id,
            contract.id,
            'rent_to_own',
            'reminder_3_days',
            contract.auto_debit_enabled ? 'Auto-Debit Reminder - 3 Days' : 'Payment Due in 3 Days',
            message,
            {
              amount: contract.monthly_rent,
              property_title: contract.properties.title,
              due_date: contract.next_payment_due,
              days_remaining: 3,
              auto_debit_enabled: contract.auto_debit_enabled
            }
          );
          results.threeDayReminders++;
        } catch (error) {
          results.errors.push(`3-day reminder error: ${error.message}`);
        }
      }
    }

    if (threeDayPayToOwnContracts.data) {
      for (const contract of threeDayPayToOwnContracts.data) {
        try {
          const message = contract.auto_debit_enabled 
            ? `Auto-debit will run on ${new Date(contract.next_payment_due).toLocaleDateString()} for ₦${contract.installment_amount.toLocaleString()}. Please ensure funds are available.`
            : `Your installment payment of ₦${contract.installment_amount.toLocaleString()} for ${contract.properties.title} is due in 3 days.`;
            
          await createNotification(
            contract.user_id,
            contract.id,
            'pay_to_own',
            'reminder_3_days',
            contract.auto_debit_enabled ? 'Auto-Debit Reminder - 3 Days' : 'Payment Due in 3 Days',
            message,
            {
              amount: contract.installment_amount,
              property_title: contract.properties.title,
              due_date: contract.next_payment_due,
              days_remaining: 3,
              auto_debit_enabled: contract.auto_debit_enabled
            }
          );
          results.threeDayReminders++;
        } catch (error) {
          results.errors.push(`3-day reminder error: ${error.message}`);
        }
      }
    }

    // Due today reminders
    const dueTodayContracts = await supabase
      .from('rent_to_own_contracts')
      .select('id, user_id, monthly_rent, next_payment_due, properties!inner(title)')
      .eq('status', 'active')
      .eq('next_payment_due', today.toISOString().split('T')[0]);

    const dueTodayPayToOwnContracts = await supabase
      .from('pay_to_own_contracts')
      .select('id, user_id, installment_amount, next_payment_due, properties!inner(title)')
      .eq('status', 'active')
      .eq('next_payment_due', today.toISOString().split('T')[0]);

    // Process due today reminders
    if (dueTodayContracts.data) {
      for (const contract of dueTodayContracts.data) {
        try {
          await createNotification(
            contract.user_id,
            contract.id,
            'rent_to_own',
            'due_today',
            'Payment Due Today',
            `Your rent payment of ₦${contract.monthly_rent.toLocaleString()} for ${contract.properties.title} is due today.`,
            {
              amount: contract.monthly_rent,
              property_title: contract.properties.title,
              due_date: contract.next_payment_due,
              urgency: 'high'
            }
          );
          results.dueTodayReminders++;
        } catch (error) {
          results.errors.push(`Due today reminder error: ${error.message}`);
        }
      }
    }

    if (dueTodayPayToOwnContracts.data) {
      for (const contract of dueTodayPayToOwnContracts.data) {
        try {
          await createNotification(
            contract.user_id,
            contract.id,
            'pay_to_own',
            'due_today',
            'Payment Due Today',
            `Your installment payment of ₦${contract.installment_amount.toLocaleString()} for ${contract.properties.title} is due today.`,
            {
              amount: contract.installment_amount,
              property_title: contract.properties.title,
              due_date: contract.next_payment_due,
              urgency: 'high'
            }
          );
          results.dueTodayReminders++;
        } catch (error) {
          results.errors.push(`Due today reminder error: ${error.message}`);
        }
      }
    }

    // 1 day overdue reminders
    const oneDayOverdueContracts = await supabase
      .from('rent_to_own_contracts')
      .select('id, user_id, monthly_rent, next_payment_due, properties!inner(title)')
      .eq('status', 'active')
      .eq('next_payment_due', oneDayAfterDue.toISOString().split('T')[0]);

    const oneDayOverduePayToOwnContracts = await supabase
      .from('pay_to_own_contracts')
      .select('id, user_id, installment_amount, next_payment_due, properties!inner(title)')
      .eq('status', 'active')
      .eq('next_payment_due', oneDayAfterDue.toISOString().split('T')[0]);

    // Process 1 day overdue reminders
    if (oneDayOverdueContracts.data) {
      for (const contract of oneDayOverdueContracts.data) {
        try {
          await createNotification(
            contract.user_id,
            contract.id,
            'rent_to_own',
            'overdue_1_day',
            'Payment Overdue - Late Fee Warning',
            `Payment failed. Your rent of ₦${contract.monthly_rent.toLocaleString()} for ${contract.properties.title} was due yesterday. A late fee will apply if not resolved within 24 hours.`,
            {
              amount: contract.monthly_rent,
              property_title: contract.properties.title,
              due_date: contract.next_payment_due,
              days_overdue: 1,
              urgency: 'critical'
            }
          );
          results.oneDayOverdueReminders++;
        } catch (error) {
          results.errors.push(`1-day overdue reminder error: ${error.message}`);
        }
      }
    }

    if (oneDayOverduePayToOwnContracts.data) {
      for (const contract of oneDayOverduePayToOwnContracts.data) {
        try {
          await createNotification(
            contract.user_id,
            contract.id,
            'pay_to_own',
            'overdue_1_day',
            'Payment Overdue - Late Fee Warning',
            `Payment failed. Your installment of ₦${contract.installment_amount.toLocaleString()} for ${contract.properties.title} was due yesterday. A late fee will apply if not resolved within 24 hours.`,
            {
              amount: contract.installment_amount,
              property_title: contract.properties.title,
              due_date: contract.next_payment_due,
              days_overdue: 1,
              urgency: 'critical'
            }
          );
          results.oneDayOverdueReminders++;
        } catch (error) {
          results.errors.push(`1-day overdue reminder error: ${error.message}`);
        }
      }
    }

    // 7 days overdue - final notice
    const sevenDaysOverdueContracts = await supabase
      .from('rent_to_own_contracts')
      .select('id, user_id, monthly_rent, next_payment_due, properties!inner(title)')
      .eq('status', 'active')
      .eq('next_payment_due', sevenDaysAfterDue.toISOString().split('T')[0]);

    const sevenDaysOverduePayToOwnContracts = await supabase
      .from('pay_to_own_contracts')
      .select('id, user_id, installment_amount, next_payment_due, properties!inner(title)')
      .eq('status', 'active')
      .eq('next_payment_due', sevenDaysAfterDue.toISOString().split('T')[0]);

    // Process 7 days overdue final notices
    if (sevenDaysOverdueContracts.data) {
      for (const contract of sevenDaysOverdueContracts.data) {
        try {
          await createNotification(
            contract.user_id,
            contract.id,
            'rent_to_own',
            'overdue_7_days_final',
            'FINAL NOTICE - Contract at Risk',
            `FINAL NOTICE: Your payment of ₦${contract.monthly_rent.toLocaleString()} for ${contract.properties.title} is 7 days overdue. Please pay immediately or your contract will be flagged for default.`,
            {
              amount: contract.monthly_rent,
              property_title: contract.properties.title,
              due_date: contract.next_payment_due,
              days_overdue: 7,
              urgency: 'emergency',
              action_required: 'immediate_payment'
            }
          );
          results.sevenDayOverdueReminders++;
        } catch (error) {
          results.errors.push(`7-day overdue reminder error: ${error.message}`);
        }
      }
    }

    if (sevenDaysOverduePayToOwnContracts.data) {
      for (const contract of sevenDaysOverduePayToOwnContracts.data) {
        try {
          await createNotification(
            contract.user_id,
            contract.id,
            'pay_to_own',
            'overdue_7_days_final',
            'FINAL NOTICE - Contract at Risk',
            `FINAL NOTICE: Your installment of ₦${contract.installment_amount.toLocaleString()} for ${contract.properties.title} is 7 days overdue. Please pay immediately or your contract will be flagged for default.`,
            {
              amount: contract.installment_amount,
              property_title: contract.properties.title,
              due_date: contract.next_payment_due,
              days_overdue: 7,
              urgency: 'emergency',
              action_required: 'immediate_payment'
            }
          );
          results.sevenDayOverdueReminders++;
        } catch (error) {
          results.errors.push(`7-day overdue reminder error: ${error.message}`);
        }
      }
    }

    console.log('Smart payment reminder processing completed:', results);

    return new Response(JSON.stringify({
      success: true,
      message: 'Smart payment reminder processing completed',
      results
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error in smart payment reminder processing:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});