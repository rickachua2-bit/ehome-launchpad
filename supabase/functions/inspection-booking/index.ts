import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface BookingRequest {
  property_id: string;
  agent_id: string;
  scheduled_date: string;
  scheduled_time: string;
  payment_method: 'wallet' | 'paystack';
  notes?: string;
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

    const { property_id, agent_id, scheduled_date, scheduled_time, payment_method, notes }: BookingRequest = await req.json();

    console.log("Creating inspection booking for user:", user.id, "property:", property_id);

    // Get inspection fee for this property
    const { data: inspectionFee, error: feeError } = await supabase
      .from("inspection_fees")
      .select("*")
      .eq("property_id", property_id)
      .eq("agent_id", agent_id)
      .eq("is_active", true)
      .single();

    if (feeError || !inspectionFee) {
      throw new Error("Inspection fee not found for this property");
    }

    // Get platform commission rate from settings
    const { data: commissionSetting } = await supabase
      .from("inspection_settings")
      .select("setting_value")
      .eq("setting_key", "platform_commission_rate")
      .single();

    const commissionRate = commissionSetting ? parseFloat(commissionSetting.setting_value) : 0.10;

    if (payment_method === 'wallet') {
      // Check user's wallet balance
      const { data: wallet, error: walletError } = await supabase
        .from("wallets")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (walletError || !wallet) {
        throw new Error("Wallet not found");
      }

      if (wallet.balance < inspectionFee.fee_amount) {
        return new Response(
          JSON.stringify({ 
            error: "Insufficient wallet balance",
            required_amount: inspectionFee.fee_amount,
            current_balance: wallet.balance 
          }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 400,
          }
        );
      }

      // Create escrow transaction first
      const { data: escrowTransaction, error: escrowError } = await supabaseAdmin
        .from("escrow_transactions")
        .insert({
          payer_id: user.id,
          payee_id: agent_id,
          amount: inspectionFee.fee_amount,
          currency: 'NGN',
          escrow_type: 'inspection_fee',
          status: 'funded',
          terms_conditions: 'Inspection fee held in escrow until completion confirmation',
          release_conditions: { auto_release_hours: 24, requires_user_confirmation: true }
        })
        .select()
        .single();

      if (escrowError) {
        console.error("Escrow creation error:", escrowError);
        throw new Error("Failed to create escrow transaction");
      }

      // Create inspection booking with escrow reference
      const { data: booking, error: bookingError } = await supabaseAdmin
        .from("inspection_bookings")
        .insert({
          property_id,
          user_id: user.id,
          agent_id,
          inspection_fee_id: inspectionFee.id,
          scheduled_date,
          scheduled_time,
          fee_amount: inspectionFee.fee_amount,
          payment_status: 'paid',
          payment_method: 'wallet',
          platform_commission_rate: commissionRate,
          escrow_transaction_id: escrowTransaction.id,
          escrow_status: 'pending',
          notes
        })
        .select()
        .single();

      if (bookingError) {
        console.error("Booking creation error:", bookingError);
        throw new Error("Failed to create booking");
      }

      // Deduct from user wallet and add to agent wallet
      const platformCommission = inspectionFee.fee_amount * commissionRate;
      const agentAmount = inspectionFee.fee_amount - platformCommission;

      // Deduct from user wallet
      const { error: deductError } = await supabaseAdmin
        .from("wallets")
        .update({ 
          balance: wallet.balance - inspectionFee.fee_amount,
          updated_at: new Date().toISOString()
        })
        .eq("user_id", user.id);

      if (deductError) {
        console.error("Wallet deduction error:", deductError);
        throw new Error("Failed to process payment");
      }

      // Note: With escrow, we don't add to agent wallet immediately.
      // Funds are held in escrow until inspection completion or auto-release.

      // Create wallet transaction for user (debit)
      await supabaseAdmin.from("wallet_transactions").insert({
        user_id: user.id,
        transaction_type: 'debit',
        amount: inspectionFee.fee_amount,
        description: `Inspection fee (escrow-protected) - ${booking.booking_reference}`,
        reference: booking.booking_reference,
        status: 'completed'
      });

      return new Response(
        JSON.stringify({ 
          success: true, 
          booking,
          escrow_transaction_id: escrowTransaction.id,
          message: "Inspection booked successfully! Payment secured in escrow until completion."
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );

    } else if (payment_method === 'paystack') {
      // Initialize Paystack payment
      const paystackUrl = 'https://api.paystack.co/transaction/initialize';
      const paystackSecret = Deno.env.get('PAYSTACK_SECRET_KEY');

      const paystackPayload = {
        email: user.email,
        amount: inspectionFee.fee_amount * 100, // Convert to kobo
        currency: 'NGN',
        callback_url: `${req.headers.get("origin")}/dashboard/inspections?payment=success`,
        metadata: {
          property_id,
          agent_id,
          user_id: user.id,
          inspection_fee_id: inspectionFee.id,
          scheduled_date,
          scheduled_time,
          notes: notes || '',
          booking_type: 'inspection'
        }
      };

      const paystackResponse = await fetch(paystackUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${paystackSecret}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paystackPayload),
      });

      const paystackData = await paystackResponse.json();

      if (!paystackData.status) {
        throw new Error(paystackData.message || 'Paystack initialization failed');
      }

      // Create pending inspection booking (escrow will be created after payment confirmation)
      const { data: booking, error: bookingError } = await supabaseAdmin
        .from("inspection_bookings")
        .insert({
          property_id,
          user_id: user.id,
          agent_id,
          inspection_fee_id: inspectionFee.id,
          scheduled_date,
          scheduled_time,
          fee_amount: inspectionFee.fee_amount,
          payment_status: 'pending',
          payment_method: 'paystack',
          payment_reference: paystackData.data.reference,
          platform_commission_rate: commissionRate,
          escrow_status: 'pending',
          notes
        })
        .select()
        .single();

      if (bookingError) {
        console.error("Booking creation error:", bookingError);
        throw new Error("Failed to create booking");
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          payment_url: paystackData.data.authorization_url,
          booking_reference: booking.booking_reference,
          message: "Please complete payment to confirm your inspection booking."
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    throw new Error("Invalid payment method");

  } catch (error: any) {
    console.error("Inspection booking error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});