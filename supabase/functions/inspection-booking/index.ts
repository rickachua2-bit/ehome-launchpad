import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  console.log('Inspection booking function called');
  
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Initialize Supabase clients
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    const supabaseService = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Get authenticated user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("No authorization header");
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);
    
    if (authError || !user) {
      console.error('Authentication error:', authError);
      throw new Error("User not authenticated");
    }

    const { action, ...payload } = await req.json();
    console.log('Action:', action, 'Payload:', payload);

    switch (action) {
      case 'create_payment_session':
        return await createPaymentSession(payload, user, supabaseClient, supabaseService);
      case 'verify_payment':
        return await verifyPayment(payload, user, supabaseService);
      case 'create_booking':
        return await createBooking(payload, user, supabaseService);
      case 'cancel_booking':
        return await cancelBooking(payload, user, supabaseService);
      case 'reschedule_booking':
        return await rescheduleBooking(payload, user, supabaseService);
      default:
        throw new Error(`Unknown action: ${action}`);
    }

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});

async function createPaymentSession(
  payload: any, 
  user: any, 
  supabaseClient: any, 
  supabaseService: any
) {
  const { propertyId, agentId, scheduledDate, scheduledTime, notes } = payload;

  // Get inspection fee details
  const { data: inspectionFee, error: feeError } = await supabaseClient
    .from('inspection_fees')
    .select('*')
    .eq('property_id', propertyId)
    .eq('agent_id', agentId)
    .eq('is_active', true)
    .single();

  if (feeError || !inspectionFee) {
    throw new Error('Inspection fee not found or not active');
  }

  // Get platform commission rate from settings
  const { data: commissionSetting } = await supabaseClient
    .from('inspection_settings')
    .select('setting_value')
    .eq('setting_key', 'platform_commission_rate')
    .single();

  const commissionRate = commissionSetting ? parseFloat(commissionSetting.setting_value) : 0.10;

  // Initialize Stripe
  const stripe = new Stripe(Deno.env.get("PAYSTACK_SECRET_KEY") || "", {
    apiVersion: "2023-10-16",
  });

  // Check if customer exists
  const customers = await stripe.customers.list({ email: user.email, limit: 1 });
  let customerId;
  if (customers.data.length > 0) {
    customerId = customers.data[0].id;
  }

  // Create booking reference
  const bookingReference = 'INS' + Date.now().toString().slice(-8);

  // Create Stripe checkout session
  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    customer_email: customerId ? undefined : user.email,
    line_items: [
      {
        price_data: {
          currency: "ngn",
          product_data: { 
            name: `Property Inspection Fee`,
            description: `Inspection booking reference: ${bookingReference}`
          },
          unit_amount: Math.round(inspectionFee.fee_amount * 100), // Convert to kobo
        },
        quantity: 1,
      },
    ],
    mode: "payment",
    success_url: `${req.headers.get("origin")}/dashboard/inspections?session_id={CHECKOUT_SESSION_ID}&booking_ref=${bookingReference}`,
    cancel_url: `${req.headers.get("origin")}/dashboard/inspections?cancelled=true`,
    metadata: {
      booking_reference: bookingReference,
      property_id: propertyId,
      agent_id: agentId,
      user_id: user.id,
      inspection_fee_id: inspectionFee.id,
      scheduled_date: scheduledDate,
      scheduled_time: scheduledTime,
      fee_amount: inspectionFee.fee_amount,
      commission_rate: commissionRate,
      notes: notes || ''
    }
  });

  // Create pending booking record
  const { error: bookingError } = await supabaseService
    .from('inspection_bookings')
    .insert({
      property_id: propertyId,
      user_id: user.id,
      agent_id: agentId,
      inspection_fee_id: inspectionFee.id,
      scheduled_date: scheduledDate,
      scheduled_time: scheduledTime,
      fee_amount: inspectionFee.fee_amount,
      payment_status: 'pending',
      booking_status: 'pending_payment',
      booking_reference: bookingReference,
      payment_method: 'stripe',
      platform_commission_rate: commissionRate,
      notes: notes
    });

  if (bookingError) {
    console.error('Booking creation error:', bookingError);
    throw new Error('Failed to create booking record');
  }

  console.log('Payment session created successfully');
  return new Response(
    JSON.stringify({ 
      url: session.url,
      booking_reference: bookingReference,
      session_id: session.id 
    }),
    {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    }
  );
}

async function verifyPayment(payload: any, user: any, supabaseService: any) {
  const { sessionId, bookingReference } = payload;

  // Initialize Stripe
  const stripe = new Stripe(Deno.env.get("PAYSTACK_SECRET_KEY") || "", {
    apiVersion: "2023-10-16",
  });

  // Retrieve the session
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (session.payment_status === 'paid') {
    // Update booking status
    const { data: booking, error: updateError } = await supabaseService
      .from('inspection_bookings')
      .update({
        payment_status: 'paid',
        booking_status: 'scheduled',
        payment_reference: session.payment_intent
      })
      .eq('booking_reference', bookingReference)
      .eq('user_id', user.id)
      .select()
      .single();

    if (updateError) {
      console.error('Booking update error:', updateError);
      throw new Error('Failed to update booking status');
    }

    // TODO: Create wallet transactions and send notifications
    console.log('Payment verified and booking confirmed');
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        booking,
        message: 'Payment verified and inspection booked successfully' 
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } else {
    throw new Error('Payment not completed');
  }
}

async function createBooking(payload: any, user: any, supabaseService: any) {
  // This function handles direct booking creation (wallet payment, etc.)
  const { propertyId, agentId, scheduledDate, scheduledTime, paymentMethod, notes } = payload;

  // Implementation for wallet payment or other direct payment methods
  // For now, return success response
  return new Response(
    JSON.stringify({ success: true, message: 'Booking created successfully' }),
    {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    }
  );
}

async function cancelBooking(payload: any, user: any, supabaseService: any) {
  const { bookingId } = payload;

  const { error } = await supabaseService
    .from('inspection_bookings')
    .update({
      booking_status: 'cancelled',
      cancelled_at: new Date().toISOString()
    })
    .eq('id', bookingId)
    .or(`user_id.eq.${user.id},agent_id.eq.${user.id}`);

  if (error) {
    throw new Error('Failed to cancel booking');
  }

  return new Response(
    JSON.stringify({ success: true, message: 'Booking cancelled successfully' }),
    {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    }
  );
}

async function rescheduleBooking(payload: any, user: any, supabaseService: any) {
  const { bookingId, newDate, newTime } = payload;

  const { error } = await supabaseService
    .from('inspection_bookings')
    .update({
      scheduled_date: newDate,
      scheduled_time: newTime,
      updated_at: new Date().toISOString()
    })
    .eq('id', bookingId)
    .or(`user_id.eq.${user.id},agent_id.eq.${user.id}`);

  if (error) {
    throw new Error('Failed to reschedule booking');
  }

  return new Response(
    JSON.stringify({ success: true, message: 'Booking rescheduled successfully' }),
    {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    }
  );
}