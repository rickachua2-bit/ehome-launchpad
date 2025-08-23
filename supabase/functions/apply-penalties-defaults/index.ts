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
    console.log('Starting penalty application and default escalation...');

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const today = new Date();
    
    // Get penalty settings
    const { data: penaltySettings } = await supabase
      .from('penalty_settings')
      .select('*')
      .eq('is_active', true)
      .single();

    const weeklyPenaltyRate = penaltySettings?.weekly_penalty_rate || 0.02;
    const day3FixedFee = penaltySettings?.day3_fixed_fee || 0;
    const autoEscalateDays = penaltySettings?.auto_escalate_days || 30;

    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(today.getDate() - 3);

    const defaultThresholdDate = new Date();
    defaultThresholdDate.setDate(today.getDate() - autoEscalateDays);

    const results = {
      penaltiesApplied: 0,
      contractsDefaulted: 0,
      adminAlertsCreated: 0,
      errors: [] as string[]
    };

    // Helper function to apply penalty
    const applyPenalty = async (
      userId: string,
      contractId: string,
      contractType: string,
      dueDate: string,
      baseAmount: number,
      daysOverdue: number,
      propertyTitle: string
    ) => {
      // Calculate penalty amount
      const weeksPastDue = Math.ceil(daysOverdue / 7);
      const penaltyAmount = Math.max(
        baseAmount * weeklyPenaltyRate * weeksPastDue,
        day3FixedFee
      );

      // Check if penalty already applied for this due date
      const { data: existingPenalty } = await supabase
        .from('payment_penalties')
        .select('id')
        .eq('contract_id', contractId)
        .eq('due_date', dueDate)
        .single();

      if (existingPenalty) {
        console.log(`Penalty already exists for contract ${contractId} due date ${dueDate}`);
        return false;
      }

      // Apply penalty
      await supabase
        .from('payment_penalties')
        .insert({
          user_id: userId,
          contract_id: contractId,
          contract_type: contractType,
          due_date: dueDate,
          amount: penaltyAmount,
          reason: `Late payment penalty - ${daysOverdue} days overdue`,
          days_overdue: daysOverdue,
        });

      // Create penalty notification
      await supabase
        .from('payment_notifications')
        .insert({
          user_id: userId,
          contract_id: contractId,
          contract_type: contractType,
          notification_type: 'penalty_applied',
          title: 'Late Fee Applied',
          message: `A late fee of ₦${penaltyAmount.toLocaleString()} has been applied to your overdue payment for ${propertyTitle}. Your new balance is ₦${(baseAmount + penaltyAmount).toLocaleString()}.`,
          sent_at: new Date().toISOString(),
          metadata: {
            penalty_amount: penaltyAmount,
            base_amount: baseAmount,
            total_amount: baseAmount + penaltyAmount,
            days_overdue: daysOverdue,
            property_title: propertyTitle
          },
        });

      console.log(`Applied penalty of ₦${penaltyAmount} to contract ${contractId}`);
      return true;
    };

    // Find contracts due 3+ days ago that need penalties
    const overdueRentToOwnContracts = await supabase
      .from('rent_to_own_contracts')
      .select(`
        id, user_id, monthly_rent, next_payment_due, status,
        properties!inner(title)
      `)
      .eq('status', 'active')
      .lte('next_payment_due', threeDaysAgo.toISOString().split('T')[0]);

    const overduePayToOwnContracts = await supabase
      .from('pay_to_own_contracts')
      .select(`
        id, user_id, installment_amount, next_payment_due, status,
        properties!inner(title)
      `)
      .eq('status', 'active')
      .lte('next_payment_due', threeDaysAgo.toISOString().split('T')[0]);

    // Process rent-to-own penalties
    if (overdueRentToOwnContracts.data) {
      for (const contract of overdueRentToOwnContracts.data) {
        try {
          const dueDate = new Date(contract.next_payment_due);
          const daysOverdue = Math.floor(
            (today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)
          );

          if (daysOverdue >= 3) {
            const applied = await applyPenalty(
              contract.user_id,
              contract.id,
              'rent_to_own',
              contract.next_payment_due,
              contract.monthly_rent,
              daysOverdue,
              contract.properties.title
            );
            if (applied) results.penaltiesApplied++;
          }
        } catch (error) {
          results.errors.push(`Penalty application error for rent-to-own ${contract.id}: ${error.message}`);
        }
      }
    }

    // Process pay-to-own penalties
    if (overduePayToOwnContracts.data) {
      for (const contract of overduePayToOwnContracts.data) {
        try {
          const dueDate = new Date(contract.next_payment_due);
          const daysOverdue = Math.floor(
            (today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)
          );

          if (daysOverdue >= 3) {
            const applied = await applyPenalty(
              contract.user_id,
              contract.id,
              'pay_to_own',
              contract.next_payment_due,
              contract.installment_amount,
              daysOverdue,
              contract.properties.title
            );
            if (applied) results.penaltiesApplied++;
          }
        } catch (error) {
          results.errors.push(`Penalty application error for pay-to-own ${contract.id}: ${error.message}`);
        }
      }
    }

    // Find contracts that should be defaulted (30+ days overdue)
    const defaultCandidateRTO = await supabase
      .from('rent_to_own_contracts')
      .select(`
        id, user_id, monthly_rent, next_payment_due, developer_id,
        properties!inner(title)
      `)
      .eq('status', 'active')
      .lte('next_payment_due', defaultThresholdDate.toISOString().split('T')[0]);

    const defaultCandidatePTO = await supabase
      .from('pay_to_own_contracts')
      .select(`
        id, user_id, installment_amount, next_payment_due, developer_id,
        properties!inner(title)
      `)
      .eq('status', 'active')
      .lte('next_payment_due', defaultThresholdDate.toISOString().split('T')[0]);

    // Process defaults for rent-to-own
    if (defaultCandidateRTO.data) {
      for (const contract of defaultCandidateRTO.data) {
        try {
          const dueDate = new Date(contract.next_payment_due);
          const daysOverdue = Math.floor(
            (today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)
          );

          if (daysOverdue >= autoEscalateDays) {
            // Mark contract as defaulted
            await supabase
              .from('rent_to_own_contracts')
              .update({ status: 'defaulted' })
              .eq('id', contract.id);

            // Create user notification
            await supabase
              .from('payment_notifications')
              .insert({
                user_id: contract.user_id,
                contract_id: contract.id,
                contract_type: 'rent_to_own',
                notification_type: 'contract_defaulted',
                title: 'Contract Flagged as Default',
                message: `Your rent-to-own contract for ${contract.properties.title} has been flagged as default due to ${daysOverdue} days of non-payment. Admin intervention is now required.`,
                sent_at: new Date().toISOString(),
                metadata: {
                  days_overdue: daysOverdue,
                  property_title: contract.properties.title,
                  action_required: 'admin_intervention'
                },
              });

            // Create admin notification
            await supabase
              .from('contract_notifications')
              .insert({
                user_id: contract.developer_id, // Notify developer
                contract_id: contract.id,
                contract_type: 'rent_to_own',
                notification_type: 'default_escalation',
                title: 'Contract Default Alert',
                message: `Rent-to-own contract for ${contract.properties.title} has been flagged as default (${daysOverdue} days overdue). Escrow funds frozen. Admin review required.`,
                metadata: {
                  user_id: contract.user_id,
                  days_overdue: daysOverdue,
                  property_title: contract.properties.title,
                  amount_overdue: contract.monthly_rent
                },
              });

            results.contractsDefaulted++;
            results.adminAlertsCreated++;

            console.log(`Contract ${contract.id} flagged as defaulted`);
          }
        } catch (error) {
          results.errors.push(`Default processing error for rent-to-own ${contract.id}: ${error.message}`);
        }
      }
    }

    // Process defaults for pay-to-own
    if (defaultCandidatePTO.data) {
      for (const contract of defaultCandidatePTO.data) {
        try {
          const dueDate = new Date(contract.next_payment_due);
          const daysOverdue = Math.floor(
            (today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)
          );

          if (daysOverdue >= autoEscalateDays) {
            // Mark contract as defaulted
            await supabase
              .from('pay_to_own_contracts')
              .update({ status: 'defaulted' })
              .eq('id', contract.id);

            // Create user notification
            await supabase
              .from('payment_notifications')
              .insert({
                user_id: contract.user_id,
                contract_id: contract.id,
                contract_type: 'pay_to_own',
                notification_type: 'contract_defaulted',
                title: 'Contract Flagged as Default',
                message: `Your pay-to-own contract for ${contract.properties.title} has been flagged as default due to ${daysOverdue} days of non-payment. Admin intervention is now required.`,
                sent_at: new Date().toISOString(),
                metadata: {
                  days_overdue: daysOverdue,
                  property_title: contract.properties.title,
                  action_required: 'admin_intervention'
                },
              });

            // Create admin notification
            await supabase
              .from('contract_notifications')
              .insert({
                user_id: contract.developer_id, // Notify developer
                contract_id: contract.id,
                contract_type: 'pay_to_own',
                notification_type: 'default_escalation',
                title: 'Contract Default Alert',
                message: `Pay-to-own contract for ${contract.properties.title} has been flagged as default (${daysOverdue} days overdue). Escrow funds frozen. Admin review required.`,
                metadata: {
                  user_id: contract.user_id,
                  days_overdue: daysOverdue,
                  property_title: contract.properties.title,
                  amount_overdue: contract.installment_amount
                },
              });

            results.contractsDefaulted++;
            results.adminAlertsCreated++;

            console.log(`Contract ${contract.id} flagged as defaulted`);
          }
        } catch (error) {
          results.errors.push(`Default processing error for pay-to-own ${contract.id}: ${error.message}`);
        }
      }
    }

    console.log('Penalty and default processing completed:', results);

    return new Response(JSON.stringify({
      success: true,
      message: 'Penalty and default processing completed',
      results
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error in penalty and default processing:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});