import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface EscrowAction {
  action: 'confirm_completion' | 'cancel_booking' | 'raise_dispute' | 'admin_override';
  booking_id: string;
  reason?: string;
  dispute_type?: string;
  evidence_urls?: string[];
  admin_decision?: 'release_to_agent' | 'refund_to_user' | 'partial_refund';
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Get authenticated user
    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data } = await supabase.auth.getUser(token);
    const user = data.user;

    if (!user) {
      throw new Error("Unauthorized");
    }

    const { action, booking_id, reason, dispute_type, evidence_urls, admin_decision }: EscrowAction = await req.json();

    console.log(`Processing escrow action: ${action} for booking: ${booking_id} by user: ${user.id}`);

    // Get booking details
    const { data: booking, error: bookingError } = await supabaseAdmin
      .from("inspection_bookings")
      .select("*")
      .eq("id", booking_id)
      .single();

    if (bookingError || !booking) {
      throw new Error("Booking not found");
    }

    // Verify user has permission for this booking
    const isUser = booking.user_id === user.id;
    const isAgent = booking.agent_id === user.id;
    const isAdmin = await checkAdminRole(supabase, user.id);

    if (!isUser && !isAgent && !isAdmin) {
      throw new Error("Not authorized for this booking");
    }

    switch (action) {
      case 'confirm_completion':
        return await handleCompletionConfirmation(supabaseAdmin, booking, user.id, isUser, isAgent);
      
      case 'cancel_booking':
        return await handleCancellation(supabaseAdmin, booking, user.id, reason || '');
      
      case 'raise_dispute':
        return await handleDispute(supabaseAdmin, booking, user.id, dispute_type || 'other', reason || '', evidence_urls || []);
      
      case 'admin_override':
        if (!isAdmin) throw new Error("Admin access required");
        return await handleAdminOverride(supabaseAdmin, booking, user.id, admin_decision!, reason || '');
      
      default:
        throw new Error("Invalid action");
    }

  } catch (error: any) {
    console.error("Escrow management error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});

async function checkAdminRole(supabase: any, userId: string): Promise<boolean> {
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("user_id", userId)
    .single();
  
  return profile?.role === 'admin';
}

async function handleCompletionConfirmation(supabaseAdmin: any, booking: any, userId: string, isUser: boolean, isAgent: boolean) {
  // Update completion confirmation
  const updateData: any = {};
  
  if (isUser) {
    updateData.completion_confirmed_by_user = true;
  } else if (isAgent) {
    updateData.completion_confirmed_by_agent = true;
  }

  const { error: updateError } = await supabaseAdmin
    .from("inspection_bookings")
    .update(updateData)
    .eq("id", booking.id);

  if (updateError) throw updateError;

  // Check if both parties have confirmed or if 24h auto-release time has passed
  const bothConfirmed = (isUser ? true : booking.completion_confirmed_by_user) && 
                       (isAgent ? true : booking.completion_confirmed_by_agent);
  
  const autoReleaseTime = new Date(booking.auto_release_at);
  const now = new Date();
  const autoReleaseReady = now >= autoReleaseTime;

  if (bothConfirmed || (isUser && autoReleaseReady)) {
    // Release escrow to agent
    await releaseEscrowToAgent(supabaseAdmin, booking, bothConfirmed ? 'completion' : 'auto_release');
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      message: bothConfirmed ? "Payment released to agent" : "Completion confirmed. Waiting for agent confirmation or auto-release.",
      escrow_released: bothConfirmed || (isUser && autoReleaseReady)
    }),
    {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    }
  );
}

async function handleCancellation(supabaseAdmin: any, booking: any, userId: string, reason: string) {
  const now = new Date();
  const inspectionDateTime = new Date(`${booking.scheduled_date}T${booking.scheduled_time}`);
  const hoursUntilInspection = (inspectionDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);

  // Get cancellation settings
  const { data: settings } = await supabaseAdmin
    .from("inspection_settings")
    .select("setting_key, setting_value")
    .in("setting_key", ["refund_cancellation_hours", "partial_refund_percentage"]);

  const refundHours = parseFloat(settings?.find((s: any) => s.setting_key === "refund_cancellation_hours")?.setting_value || "24");
  const partialRefundRate = parseFloat(settings?.find((s: any) => s.setting_key === "partial_refund_percentage")?.setting_value || "0.5");

  let refundAmount = 0;
  let refundReason = "";

  // Check if inspection already completed
  if (booking.completion_confirmed_by_user || booking.completion_confirmed_by_agent) {
    refundAmount = 0;
    refundReason = "No refund - inspection already completed";
  }
  // Agent cancellation = full refund
  else if (booking.agent_id === userId) {
    refundAmount = booking.fee_amount;
    refundReason = "Full refund - agent cancellation";
  }
  // User cancellation more than refundHours before = full refund
  else if (hoursUntilInspection > refundHours) {
    refundAmount = booking.fee_amount;
    refundReason = `Full refund - cancelled ${hoursUntilInspection.toFixed(1)}h before inspection`;
  }
  // User cancellation less than refundHours before = partial refund
  else {
    refundAmount = booking.fee_amount * partialRefundRate;
    refundReason = `Partial refund (${Math.round(partialRefundRate * 100)}%) - late cancellation`;
  }

  // Update booking status
  const { error: updateError } = await supabaseAdmin
    .from("inspection_bookings")
    .update({
      booking_status: 'cancelled',
      cancelled_at: now.toISOString(),
      refund_amount: refundAmount,
      refund_reason: refundReason,
      escrow_status: 'cancelled'
    })
    .eq("id", booking.id);

  if (updateError) throw updateError;

  // Process refund if applicable
  if (refundAmount > 0) {
    await processRefund(supabaseAdmin, booking, refundAmount, refundReason);
  }

  // If partial refund, pay remaining to agent
  if (refundAmount < booking.fee_amount && refundAmount > 0) {
    const agentAmount = booking.fee_amount - refundAmount;
    await payAgentCancellationFee(supabaseAdmin, booking, agentAmount);
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      message: `Booking cancelled. ${refundAmount > 0 ? `Refund of ${refundAmount} NGN processed.` : 'No refund applicable.'}`,
      refund_amount: refundAmount,
      refund_reason: refundReason
    }),
    {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    }
  );
}

async function handleDispute(supabaseAdmin: any, booking: any, userId: string, disputeType: string, description: string, evidenceUrls: string[]) {
  // Create dispute record
  const { data: dispute, error: disputeError } = await supabaseAdmin
    .from("inspection_disputes")
    .insert({
      inspection_booking_id: booking.id,
      raised_by: userId,
      dispute_type: disputeType,
      description: description,
      evidence_urls: evidenceUrls,
      status: 'open'
    })
    .select()
    .single();

  if (disputeError) throw disputeError;

  // Update booking to mark dispute raised
  await supabaseAdmin
    .from("inspection_bookings")
    .update({
      dispute_raised: true,
      dispute_reason: description,
      escrow_status: 'disputed'
    })
    .eq("id", booking.id);

  return new Response(
    JSON.stringify({ 
      success: true, 
      message: "Dispute raised successfully. Admin will review and resolve.",
      dispute_id: dispute.id
    }),
    {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    }
  );
}

async function handleAdminOverride(supabaseAdmin: any, booking: any, adminId: string, decision: string, reason: string) {
  let releaseAmount = 0;
  let releaseTo = '';

  switch (decision) {
    case 'release_to_agent':
      releaseAmount = booking.fee_amount;
      releaseTo = 'agent';
      await releaseEscrowToAgent(supabaseAdmin, booking, 'dispute_resolution', adminId);
      break;
    
    case 'refund_to_user':
      releaseAmount = booking.fee_amount;
      releaseTo = 'user';
      await processRefund(supabaseAdmin, booking, releaseAmount, 'Admin decision: ' + reason);
      break;
    
    case 'partial_refund':
      const partialAmount = booking.fee_amount * 0.5; // 50% default
      await processRefund(supabaseAdmin, booking, partialAmount, 'Admin decision: Partial refund');
      await payAgentCancellationFee(supabaseAdmin, booking, booking.fee_amount - partialAmount);
      releaseAmount = partialAmount;
      releaseTo = 'partial';
      break;
  }

  // Update booking and dispute status
  await supabaseAdmin
    .from("inspection_bookings")
    .update({
      escrow_status: 'resolved',
      booking_status: decision === 'release_to_agent' ? 'completed' : 'cancelled'
    })
    .eq("id", booking.id);

  // Update dispute status
  await supabaseAdmin
    .from("inspection_disputes")
    .update({
      status: 'resolved',
      resolution: reason,
      resolved_at: new Date().toISOString(),
      assigned_admin: adminId
    })
    .eq("inspection_booking_id", booking.id);

  return new Response(
    JSON.stringify({ 
      success: true, 
      message: `Admin decision executed: ${decision}`,
      release_amount: releaseAmount,
      released_to: releaseTo
    }),
    {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    }
  );
}

async function releaseEscrowToAgent(supabaseAdmin: any, booking: any, releaseType: string, processedBy?: string) {
  const platformCommission = booking.fee_amount * booking.platform_commission_rate;
  const agentAmount = booking.fee_amount - platformCommission;

  // Add to agent wallet (fix missing agentWallet reference)
  const { data: agentWallet } = await supabaseAdmin
    .from("wallets")
    .select("*")
    .eq("user_id", booking.agent_id)
    .single();

  if (agentWallet) {
    // Add commission calculation to agent wallet update
    await supabaseAdmin
      .from("wallets")
      .update({ 
        balance: agentWallet.balance + agentAmount,
        updated_at: new Date().toISOString()
      })
      .eq("user_id", booking.agent_id);

    // Add commission to platform/admin wallet
    const { data: platformWallet } = await supabaseAdmin
      .from("wallets")
      .select("*")
      .eq("user_id", "00000000-0000-0000-0000-000000000000") // Platform wallet ID
      .single();

    if (platformWallet) {
      await supabaseAdmin
        .from("wallets")
        .update({ 
          balance: platformWallet.balance + platformCommission,
          updated_at: new Date().toISOString()
        })
        .eq("user_id", "00000000-0000-0000-0000-000000000000");
        
      // Create platform commission transaction
      await supabaseAdmin.from("wallet_transactions").insert({
        user_id: "00000000-0000-0000-0000-000000000000",
        transaction_type: 'credit',
        amount: platformCommission,
        description: `Platform commission - ${booking.booking_reference}`,
        reference: booking.booking_reference,
        status: 'completed'
      });
    }
  }

  // Create wallet transaction
  await supabaseAdmin.from("wallet_transactions").insert({
    user_id: booking.agent_id,
    transaction_type: 'credit',
    amount: agentAmount,
    description: `Inspection fee released - ${booking.booking_reference}`,
    reference: booking.booking_reference,
    status: 'completed'
  });

  // Create escrow release record
  await supabaseAdmin.from("escrow_releases").insert({
    inspection_booking_id: booking.id,
    escrow_transaction_id: booking.escrow_transaction_id,
    release_type: releaseType,
    released_to: 'agent',
    amount: booking.fee_amount,
    platform_commission: platformCommission,
    net_amount: agentAmount,
    processed_by: processedBy,
    reason: `${releaseType} - payment released to agent`,
    metadata: { booking_reference: booking.booking_reference }
  });

  // Update booking status
  await supabaseAdmin
    .from("inspection_bookings")
    .update({
      escrow_status: 'released',
      booking_status: 'completed',
      completed_at: new Date().toISOString()
    })
    .eq("id", booking.id);

  // Auto-update property status when escrow is released
  // Mark property as needing status verification after transaction completion
  await supabaseAdmin.rpc('update_property_status_with_log', {
    target_property_id: booking.property_id,
    new_status: 'pending_verification',
    updated_by_user: null,
    update_source: 'escrow_auto',
    reason: `Escrow released for inspection booking ${booking.booking_reference} - property may need status update`
  });
}

async function processRefund(supabaseAdmin: any, booking: any, refundAmount: number, reason: string) {
  // Add back to user wallet
  const { data: userWallet } = await supabaseAdmin
    .from("wallets")
    .select("*")
    .eq("user_id", booking.user_id)
    .single();

  if (userWallet) {
    await supabaseAdmin
      .from("wallets")
      .update({ 
        balance: userWallet.balance + refundAmount,
        updated_at: new Date().toISOString()
      })
      .eq("user_id", booking.user_id);
  }

  // Create wallet transaction
  await supabaseAdmin.from("wallet_transactions").insert({
    user_id: booking.user_id,
    transaction_type: 'credit',
    amount: refundAmount,
    description: `Refund for inspection booking - ${booking.booking_reference}`,
    reference: booking.booking_reference,
    status: 'completed'
  });

  // Create escrow release record
  await supabaseAdmin.from("escrow_releases").insert({
    inspection_booking_id: booking.id,
    escrow_transaction_id: booking.escrow_transaction_id,
    release_type: 'cancellation_refund',
    released_to: 'user',
    amount: refundAmount,
    platform_commission: 0,
    net_amount: refundAmount,
    reason: reason,
    metadata: { booking_reference: booking.booking_reference }
  });

  // Update booking refund info
  await supabaseAdmin
    .from("inspection_bookings")
    .update({
      refund_processed_at: new Date().toISOString()
    })
    .eq("id", booking.id);
}

async function payAgentCancellationFee(supabaseAdmin: any, booking: any, amount: number) {
  // Add to agent wallet
  const { data: agentWallet } = await supabaseAdmin
    .from("wallets")
    .select("*")
    .eq("user_id", booking.agent_id)
    .single();

  if (agentWallet) {
    const platformCommission = booking.fee_amount * booking.platform_commission_rate;
    const netAgentAmount = amount - platformCommission;
    
    await supabaseAdmin
      .from("wallets")
      .update({ 
        balance: agentWallet.balance + netAgentAmount,
        updated_at: new Date().toISOString()
      })
      .eq("user_id", booking.agent_id);
      
    // Add commission to platform wallet
    const { data: platformWallet } = await supabaseAdmin
      .from("wallets")
      .select("*")
      .eq("user_id", "00000000-0000-0000-0000-000000000000")
      .single();

    if (platformWallet) {
      await supabaseAdmin
        .from("wallets")
        .update({ 
          balance: platformWallet.balance + platformCommission,
          updated_at: new Date().toISOString()
        })
        .eq("user_id", "00000000-0000-0000-0000-000000000000");
    }
  }

  // Create wallet transaction
  await supabaseAdmin.from("wallet_transactions").insert({
    user_id: booking.agent_id,
    transaction_type: 'credit',
    amount: amount,
    description: `Partial payment for cancelled inspection - ${booking.booking_reference}`,
    reference: booking.booking_reference,
    status: 'completed'
  });
}