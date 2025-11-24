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

    console.log('Starting insurance payment reminders job...');

    // Calculate reminder dates
    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    const oneDayFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    // Fetch policies due for payment
    const { data: policies, error: fetchError } = await supabase
      .from('user_insurance_policies')
      .select(`
        *,
        users:user_id (email, phone),
        insurance_plans:plan_id (name)
      `)
      .eq('status', 'active')
      .not('next_payment_date', 'is', null)
      .lte('next_payment_date', sevenDaysFromNow.toISOString());

    if (fetchError) {
      console.error('Error fetching policies:', fetchError);
      throw fetchError;
    }

    console.log(`Found ${policies?.length || 0} policies due for payment`);

    let remindersSent = 0;

    for (const policy of policies || []) {
      const nextPaymentDate = new Date(policy.next_payment_date);
      const daysUntilPayment = Math.floor(
        (nextPaymentDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)
      );

      // Determine reminder type
      let reminderType = '';
      if (daysUntilPayment <= 1) {
        reminderType = '1_day_before';
      } else if (daysUntilPayment <= 3) {
        reminderType = '3_days_before';
      } else if (daysUntilPayment <= 7) {
        reminderType = '7_days_before';
      } else {
        continue; // Skip if not within reminder window
      }

      // Check if reminder already sent
      const { data: existingReminder } = await supabase
        .from('insurance_payment_reminders')
        .select('id')
        .eq('policy_id', policy.id)
        .eq('reminder_type', reminderType)
        .single();

      if (existingReminder) {
        console.log(`Reminder already sent for policy ${policy.id}`);
        continue;
      }

      // Create reminder message
      const message = `Your ${policy.insurance_plans?.name} insurance payment of ₦${policy.premium_amount} is due in ${daysUntilPayment} day(s). Please ensure sufficient wallet balance for auto-renewal.`;

      // Log reminder (in production, this would send SMS/email)
      const { error: reminderError } = await supabase
        .from('insurance_payment_reminders')
        .insert({
          policy_id: policy.id,
          reminder_type: reminderType,
          channel: 'sms,email',
        });

      if (reminderError) {
        console.error(`Error creating reminder for policy ${policy.id}:`, reminderError);
        continue;
      }

      console.log(`Reminder sent for policy ${policy.id}: ${reminderType}`);
      remindersSent++;

      // TODO: Integrate with actual SMS/Email service
      // For now, we just log the reminder
      console.log(`Would send to ${policy.users?.email}: ${message}`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Payment reminders processed: ${remindersSent} sent`,
        remindersSent,
        totalPolicies: policies?.length || 0,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in insurance-payment-reminders:', error);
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