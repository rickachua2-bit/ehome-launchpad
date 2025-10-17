import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PaymentRequest {
  email: string;
  amount: number; // Amount in kobo
  currency?: string;
  callback_url?: string;
  metadata?: {
    user_id: string;
    wallet_id: string;
    purpose: string;
    [key: string]: any;
  };
}

serve(async (req) => {
  console.log('Paystack Payment function called');
  
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    const paymentData: PaymentRequest = await req.json();
    console.log('Payment request data:', paymentData);

    // Validate user_id from request body
    if (!paymentData.metadata?.user_id) {
      console.error('User ID not provided');
      return new Response(
        JSON.stringify({ error: 'User ID is required' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const userId = paymentData.metadata.user_id;

    // Validate required fields
    if (!paymentData.email || !paymentData.amount) {
      return new Response(
        JSON.stringify({ error: 'Email and amount are required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Prepare Paystack payment data
    const paystackData = {
      email: paymentData.email,
      amount: paymentData.amount,
      currency: paymentData.currency || 'NGN',
      callback_url: paymentData.callback_url || `${req.headers.get('origin')}/dashboard/user/wallet`,
      metadata: {
        ...paymentData.metadata,
        user_id: userId,
        custom_fields: [
          {
            display_name: "Purpose",
            variable_name: "purpose",
            value: paymentData.metadata?.purpose || "wallet_funding"
          }
        ]
      }
    };

    console.log('Sending to Paystack:', paystackData);

    // Initialize Paystack payment
    const paystackResponse = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('PAYSTACK_SECRET_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(paystackData),
    });

    const paystackResult = await paystackResponse.json();
    console.log('Paystack response:', paystackResult);

    if (!paystackResult.status) {
      console.error('Paystack error:', paystackResult.message);
      return new Response(
        JSON.stringify({ error: paystackResult.message || 'Payment initialization failed' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Store transaction reference for tracking
    const supabaseService = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Create a pending transaction record
    await supabaseService
      .from('wallet_transactions')
      .insert({
        user_id: userId,
        wallet_id: paymentData.metadata?.wallet_id,
        transaction_type: 'credit',
        amount: paymentData.amount / 100, // Convert back to Naira
        description: `Wallet funding via Paystack`,
        reference: paystackResult.data.reference,
        status: 'pending',
        payment_method: 'paystack',
        source_type: 'funding',
        metadata: {
          paystack_reference: paystackResult.data.reference,
          access_code: paystackResult.data.access_code
        }
      });

    console.log('Transaction record created successfully');

    return new Response(
      JSON.stringify({
        status: true,
        data: paystackResult.data,
        authorization_url: paystackResult.data.authorization_url,
        access_code: paystackResult.data.access_code,
        reference: paystackResult.data.reference
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error: any) {
    console.error('Error in paystack-payment function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Internal server error',
        details: error.toString()
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});