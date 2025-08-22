import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PaymentRequest {
  amount: number; // Amount in kobo (₦1 = 100 kobo)
  email: string;
  reference?: string;
  currency?: string;
  callback_url?: string;
  metadata?: Record<string, any>;
  channels?: string[];
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    // Get authenticated user
    const authHeader = req.headers.get('Authorization');
    let user = null;
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '');
      const { data } = await supabase.auth.getUser(token);
      user = data.user;
    }

    const { amount, email, reference, currency = 'NGN', callback_url, metadata, channels }: PaymentRequest = await req.json();

    if (!amount || amount <= 0) {
      throw new Error('Amount is required and must be greater than 0');
    }

    if (!email) {
      throw new Error('Email is required');
    }

    // Generate reference if not provided
    const paymentReference = reference || `eHomes_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Prepare Paystack request
    const paystackData = {
      amount: amount * 100, // Convert to kobo
      email,
      reference: paymentReference,
      currency,
      callback_url: callback_url || `${req.headers.get('origin')}/payment-success`,
      metadata: {
        user_id: user?.id || null,
        platform: 'eHomes',
        ...metadata
      },
      channels: channels || ['card', 'bank', 'ussd', 'qr', 'mobile_money', 'bank_transfer']
    };

    console.log('Initializing Paystack payment:', { reference: paymentReference, amount, email });

    // Initialize Paystack transaction
    const paystackResponse = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('PAYSTACK_SECRET_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(paystackData),
    });

    const paystackResult = await paystackResponse.json();

    if (!paystackResult.status) {
      console.error('Paystack initialization failed:', paystackResult);
      throw new Error(paystackResult.message || 'Payment initialization failed');
    }

    console.log('Paystack payment initialized successfully:', { reference: paymentReference });

    // Store transaction in database
    if (user) {
      const supabaseService = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
        { auth: { persistSession: false } }
      );

      await supabaseService.from('wallet_transactions').insert({
        user_id: user.id,
        transaction_type: 'credit',
        amount: amount,
        currency: 'NGN',
        payment_method: 'paystack',
        payment_reference: paymentReference,
        status: 'pending',
        description: metadata?.description || 'Wallet top-up via Paystack'
      });

      console.log('Transaction record created for user:', user.id);
    }

    return new Response(
      JSON.stringify({
        success: true,
        authorization_url: paystackResult.data.authorization_url,
        access_code: paystackResult.data.access_code,
        reference: paymentReference
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error) {
    console.error('Payment initialization error:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    );
  }
});