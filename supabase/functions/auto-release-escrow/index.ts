import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    console.log("Starting auto-release escrow process...");

    // Find all bookings that are eligible for auto-release
    const now = new Date();
    const { data: eligibleBookings, error: fetchError } = await supabaseAdmin
      .from("inspection_bookings")
      .select("*")
      .eq("escrow_status", "pending")
      .eq("payment_status", "paid")
      .not("auto_release_at", "is", null)
      .lte("auto_release_at", now.toISOString())
      .eq("dispute_raised", false);

    if (fetchError) {
      console.error("Error fetching eligible bookings:", fetchError);
      throw fetchError;
    }

    console.log(`Found ${eligibleBookings?.length || 0} bookings eligible for auto-release`);

    if (!eligibleBookings || eligibleBookings.length === 0) {
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "No bookings eligible for auto-release",
          processed: 0
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    let processed = 0;
    let failed = 0;

    // Process each eligible booking
    for (const booking of eligibleBookings) {
      try {
        console.log(`Processing auto-release for booking: ${booking.booking_reference}`);

        const platformCommission = booking.fee_amount * booking.platform_commission_rate;
        const agentAmount = booking.fee_amount - platformCommission;

        // Add to agent wallet
        const { data: agentWallet, error: walletFetchError } = await supabaseAdmin
          .from("wallets")
          .select("*")
          .eq("user_id", booking.agent_id)
          .single();

        if (walletFetchError) {
          console.error(`Error fetching agent wallet for booking ${booking.id}:`, walletFetchError);
          failed++;
          continue;
        }

  // Update agent wallet balance
  const { error: walletUpdateError } = await supabaseAdmin
    .from("wallets")
    .update({ 
      balance: agentWallet.balance + agentAmount,
      updated_at: now.toISOString()
    })
    .eq("user_id", booking.agent_id);

  if (walletUpdateError) {
    console.error(`Error updating agent wallet for booking ${booking.id}:`, walletUpdateError);
    failed++;
    continue;
  }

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
        updated_at: now.toISOString()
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

        // Create wallet transaction for agent
        const { error: transactionError } = await supabaseAdmin
          .from("wallet_transactions")
          .insert({
            user_id: booking.agent_id,
            transaction_type: 'credit',
            amount: agentAmount,
            description: `Auto-released inspection fee - ${booking.booking_reference}`,
            reference: booking.booking_reference,
            status: 'completed'
          });

        if (transactionError) {
          console.error(`Error creating transaction for booking ${booking.id}:`, transactionError);
          // Don't fail the whole process for this
        }

        // Create escrow release record
        const { error: releaseError } = await supabaseAdmin
          .from("escrow_releases")
          .insert({
            inspection_booking_id: booking.id,
            escrow_transaction_id: booking.escrow_transaction_id,
            release_type: 'auto_release',
            released_to: 'agent',
            amount: booking.fee_amount,
            platform_commission: platformCommission,
            net_amount: agentAmount,
            reason: 'Automatic release after 24 hours',
            metadata: { 
              booking_reference: booking.booking_reference,
              auto_released_at: now.toISOString()
            }
          });

        if (releaseError) {
          console.error(`Error creating escrow release record for booking ${booking.id}:`, releaseError);
          // Don't fail the whole process for this
        }

        // Update booking status
        const { error: bookingUpdateError } = await supabaseAdmin
          .from("inspection_bookings")
          .update({
            escrow_status: 'released',
            booking_status: 'completed',
            completed_at: now.toISOString()
          })
          .eq("id", booking.id);

        // Auto-update property status when auto-release occurs
        if (!bookingUpdateError) {
          const { error: statusUpdateError } = await supabaseAdmin.rpc('update_property_status_with_log', {
            target_property_id: booking.property_id,
            new_status: 'pending_verification',
            updated_by_user: null,
            update_source: 'escrow_auto',
            reason: `Auto-release triggered for inspection booking ${booking.booking_reference} - property needs status verification`
          });

          if (statusUpdateError) {
            console.error(`Error updating property status for booking ${booking.id}:`, statusUpdateError);
          }
        }

        if (bookingUpdateError) {
          console.error(`Error updating booking status for booking ${booking.id}:`, bookingUpdateError);
          failed++;
          continue;
        }

        // Update escrow transaction status
        if (booking.escrow_transaction_id) {
          await supabaseAdmin
            .from("escrow_transactions")
            .update({
              status: 'released',
              released_at: now.toISOString()
            })
            .eq("id", booking.escrow_transaction_id);
        }

        // TODO: Send notification to both parties about auto-release
        // This would integrate with the notification system

        processed++;
        console.log(`Successfully auto-released escrow for booking: ${booking.booking_reference}`);

      } catch (error) {
        console.error(`Error processing booking ${booking.id}:`, error);
        failed++;
      }
    }

    console.log(`Auto-release process completed. Processed: ${processed}, Failed: ${failed}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Auto-release process completed. Processed: ${processed}, Failed: ${failed}`,
        processed,
        failed,
        total: eligibleBookings.length
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );

  } catch (error: any) {
    console.error("Auto-release escrow error:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message,
        message: "Auto-release process failed"
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});