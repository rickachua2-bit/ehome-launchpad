import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { developerId, month, year, forceRegenerate = false } = await req.json();

    console.log(`Generating statement for developer ${developerId}, month ${month}, year ${year}`);

    // Check if statement already exists
    const { data: existingStatement } = await supabase
      .from('developer_monthly_statements')
      .select('*')
      .eq('developer_id', developerId)
      .eq('statement_month', month)
      .eq('statement_year', year)
      .single();

    if (existingStatement && !forceRegenerate) {
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Statement already exists',
          statement: existingStatement 
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get developer profile info
    const { data: developerProfile } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', developerId)
      .single();

    if (!developerProfile) {
      throw new Error('Developer profile not found');
    }

    // Calculate date ranges for the month
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);
    const startDateStr = startDate.toISOString().split('T')[0];
    const endDateStr = endDate.toISOString().split('T')[0];

    console.log(`Calculating data for period: ${startDateStr} to ${endDateStr}`);

    // Get earnings data from escrow releases
    const { data: escrowReleases } = await supabase
      .from('escrow_releases')
      .select(`
        *,
        inspection_bookings!inner(
          agent_id,
          properties!inner(
            agent_id
          )
        )
      `)
      .gte('created_at', startDateStr)
      .lte('created_at', endDateStr)
      .eq('inspection_bookings.properties.agent_id', developerId);

    // Calculate earnings summary
    const totalEarnings = escrowReleases?.reduce((sum, release) => sum + (release.net_amount || 0), 0) || 0;
    const totalEscrowReleased = escrowReleases?.reduce((sum, release) => sum + (release.amount || 0), 0) || 0;
    const platformCommissionPaid = escrowReleases?.reduce((sum, release) => sum + (release.platform_commission || 0), 0) || 0;
    const netEarnings = totalEarnings;

    // Get active contracts data
    const { data: activeRentToOwn } = await supabase
      .from('rent_to_own_contracts')
      .select('*, properties!inner(*)')
      .eq('properties.agent_id', developerId)
      .in('status', ['active', 'in_progress']);

    const { data: activePayToOwn } = await supabase
      .from('pay_to_own_contracts')
      .select('*, properties!inner(*)')
      .eq('properties.agent_id', developerId)
      .in('status', ['active', 'in_progress']);

    const totalPropertyValue = [
      ...(activeRentToOwn || []),
      ...(activePayToOwn || [])
    ].reduce((sum, contract) => sum + (contract.property_value || 0), 0);

    // Count contracts over 50% completion
    const contractsOver50Percent = [
      ...(activeRentToOwn || []).filter(c => c.equity_percentage >= 50),
      ...(activePayToOwn || []).filter(c => (c.installments_paid / c.total_installments) >= 0.5)
    ].length;

    // Get payment data for the month
    const { data: monthlyPayments } = await supabase
      .from('contract_payments')
      .select(`
        *,
        rent_to_own_contracts(*, properties!inner(*)),
        pay_to_own_contracts(*, properties!inner(*))
      `)
      .gte('payment_date', startDateStr)
      .lte('payment_date', endDateStr)
      .eq('payment_status', 'completed');

    // Get defaults and disputes data
    const { data: overduePayments } = await supabase
      .from('contract_payments')
      .select(`
        *,
        rent_to_own_contracts(*, properties!inner(*)),
        pay_to_own_contracts(*, properties!inner(*))
      `)
      .eq('payment_status', 'overdue')
      .gte('due_date', startDateStr)
      .lte('due_date', endDateStr);

    const { data: disputes } = await supabase
      .from('inspection_disputes')
      .select(`
        *,
        inspection_bookings!inner(
          properties!inner(
            agent_id
          )
        )
      `)
      .eq('inspection_bookings.properties.agent_id', developerId)
      .gte('created_at', startDateStr)
      .lte('created_at', endDateStr)
      .eq('status', 'open');

    // Get property status changes
    const { data: propertyChanges } = await supabase
      .from('property_status_logs')
      .select('*, properties!inner(*)')
      .eq('properties.agent_id', developerId)
      .gte('created_at', startDateStr)
      .lte('created_at', endDateStr);

    const propertiesRented = propertyChanges?.filter(p => p.new_status === 'rented').length || 0;
    const propertiesSold = propertyChanges?.filter(p => p.new_status === 'sold').length || 0;
    const propertiesFlagged = propertyChanges?.filter(p => p.new_status === 'unavailable').length || 0;

    // Get trust badge info
    const { data: trustRating } = await supabase
      .from('agent_trust_ratings')
      .select('*')
      .eq('agent_id', developerId)
      .single();

    // Create or update the statement
    const statementData = {
      developer_id: developerId,
      statement_month: month,
      statement_year: year,
      total_earnings: totalEarnings,
      total_escrow_released: totalEscrowReleased,
      net_earnings: netEarnings,
      platform_commission_paid: platformCommissionPaid,
      active_rent_to_own_contracts: activeRentToOwn?.length || 0,
      active_pay_to_own_contracts: activePayToOwn?.length || 0,
      total_property_value_managed: totalPropertyValue,
      contracts_over_50_percent: contractsOver50Percent,
      users_with_missed_payments: overduePayments?.filter(p => p.days_overdue > 30).length || 0,
      users_with_late_payments: overduePayments?.filter(p => p.days_overdue > 0 && p.days_overdue <= 30).length || 0,
      open_disputes: disputes?.length || 0,
      properties_rented_this_month: propertiesRented,
      properties_sold_this_month: propertiesSold,
      properties_flagged_unavailable: propertiesFlagged,
      trust_badge_level: trustRating?.badge_level || 'new',
      trust_score: trustRating?.trust_score || 0,
      badge_maintained: true,
      generation_status: 'completed'
    };

    let statementId;
    if (existingStatement) {
      const { data: updatedStatement } = await supabase
        .from('developer_monthly_statements')
        .update(statementData)
        .eq('id', existingStatement.id)
        .select('*')
        .single();
      statementId = updatedStatement?.id;
    } else {
      const { data: newStatement } = await supabase
        .from('developer_monthly_statements')
        .insert(statementData)
        .select('*')
        .single();
      statementId = newStatement?.id;
    }

    // Insert payment line items
    if (statementId && monthlyPayments?.length > 0) {
      const paymentItems = monthlyPayments.map(payment => ({
        statement_id: statementId,
        property_title: payment.rent_to_own_contracts?.properties?.title || 
                      payment.pay_to_own_contracts?.properties?.title || 'Unknown Property',
        buyer_name: 'User', // You might need to join with profiles table
        buyer_user_id: payment.rent_to_own_contracts?.user_id || payment.pay_to_own_contracts?.user_id,
        contract_id: payment.contract_id,
        contract_type: payment.contract_type,
        amount_paid: payment.amount,
        commission_deducted: payment.amount * 0.1, // Assuming 10% commission
        net_credited: payment.amount * 0.9,
        payment_status: payment.days_overdue > 0 ? 'late' : 'on_time',
        days_late: payment.days_overdue || 0,
        payment_date: payment.payment_date
      }));

      await supabase
        .from('statement_payment_items')
        .delete()
        .eq('statement_id', statementId);

      await supabase
        .from('statement_payment_items')
        .insert(paymentItems);
    }

    // Insert defaults and disputes
    if (statementId && (overduePayments?.length > 0 || disputes?.length > 0)) {
      const defaultsAndDisputes = [
        ...(overduePayments?.map(payment => ({
          statement_id: statementId,
          issue_type: payment.days_overdue > 30 ? 'missed_payment' : 'late_payment',
          property_title: payment.rent_to_own_contracts?.properties?.title || 
                         payment.pay_to_own_contracts?.properties?.title || 'Unknown Property',
          user_name: 'User',
          user_id: payment.rent_to_own_contracts?.user_id || payment.pay_to_own_contracts?.user_id,
          amount_overdue: payment.amount,
          days_overdue: payment.days_overdue,
          action_required: 'Follow up on payment'
        })) || []),
        ...(disputes?.map(dispute => ({
          statement_id: statementId,
          issue_type: 'dispute',
          property_title: 'Property in Dispute',
          user_name: 'User',
          user_id: dispute.raised_by,
          dispute_description: dispute.description,
          action_required: 'Resolve dispute'
        })) || [])
      ];

      if (defaultsAndDisputes.length > 0) {
        await supabase
          .from('statement_defaults_disputes')
          .delete()
          .eq('statement_id', statementId);

        await supabase
          .from('statement_defaults_disputes')
          .insert(defaultsAndDisputes);
      }
    }

    // Insert property changes
    if (statementId && propertyChanges?.length > 0) {
      const propertyChangeItems = propertyChanges.map(change => ({
        statement_id: statementId,
        property_id: change.property_id,
        property_title: change.properties?.title || 'Unknown Property',
        change_type: change.new_status === 'rented' ? 'rented' : 
                    change.new_status === 'sold' ? 'sold' : 'flagged_unavailable',
        change_date: change.created_at.split('T')[0],
        previous_status: change.previous_status,
        new_status: change.new_status,
        trust_impact: 'neutral',
        revenue_impact: 0
      }));

      await supabase
        .from('statement_property_changes')
        .delete()
        .eq('statement_id', statementId);

      await supabase
        .from('statement_property_changes')
        .insert(propertyChangeItems);
    }

    console.log('Statement generation completed successfully');

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Statement generated successfully',
        statementId: statementId,
        summary: statementData
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error generating statement:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});