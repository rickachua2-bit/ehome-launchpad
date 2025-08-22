import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface UtilityPaymentRequest {
  serviceID: string; // e.g., 'mtn', 'airtel', 'glo', 'etisalat', 'ikeja-electric', 'eko-electric'
  billersCode?: string; // Customer ID/Meter number for bills
  variation_code?: string; // For specific service variations
  amount: number;
  phone: string;
  request_id?: string;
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
    if (!authHeader) {
      throw new Error('Authentication required');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data } = await supabase.auth.getUser(token);
    const user = data.user;

    if (!user) {
      throw new Error('User not authenticated');
    }

    const requestData: UtilityPaymentRequest = await req.json();
    const { serviceID, billersCode, variation_code, amount, phone, request_id } = requestData;

    if (!serviceID || !amount || !phone) {
      throw new Error('Service ID, amount, and phone number are required');
    }

    // Generate request ID if not provided
    const vtpassRequestId = request_id || `eHomes_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    console.log('Processing VTPass utility payment:', { 
      serviceID, 
      amount, 
      phone, 
      user_id: user.id 
    });

    // Check wallet balance first
    const supabaseService = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    const { data: wallet, error: walletError } = await supabaseService
      .from('wallets')
      .select('balance')
      .eq('user_id', user.id)
      .single();

    if (walletError || !wallet || wallet.balance < amount) {
      throw new Error('Insufficient wallet balance');
    }

    // Prepare VTPass request
    const vtpassData = {
      serviceID,
      billersCode,
      variation_code,
      amount,
      phone,
      request_id: vtpassRequestId
    };

    // Create Basic Auth header for VTPass
    const credentials = btoa(`${Deno.env.get('VTPASS_API_KEY')}:${Deno.env.get('VTPASS_SECRET_KEY')}`);

    console.log('Sending request to VTPass API...');

    // Make payment request to VTPass
    const vtpassResponse = await fetch('https://vtpass.com/api/pay', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(vtpassData),
    });

    const vtpassResult = await vtpassResponse.json();

    console.log('VTPass API response:', { 
      code: vtpassResult.code, 
      response_description: vtpassResult.response_description 
    });

    // Record transaction regardless of success/failure
    const transactionData = {
      user_id: user.id,
      transaction_type: 'debit',
      amount: amount,
      currency: 'NGN',
      payment_method: 'vtpass',
      payment_reference: vtpassRequestId,
      status: vtpassResult.code === '000' ? 'completed' : 'failed',
      description: `${serviceID} utility payment - ${phone}`,
      metadata: {
        service_id: serviceID,
        billers_code: billersCode,
        variation_code,
        phone,
        vtpass_response: vtpassResult
      }
    };

    // Insert transaction record
    const { error: transactionError } = await supabaseService
      .from('wallet_transactions')
      .insert(transactionData);

    if (transactionError) {
      console.error('Error recording transaction:', transactionError);
    }

    // Update wallet balance if payment was successful
    if (vtpassResult.code === '000') {
      const { error: updateError } = await supabaseService
        .from('wallets')
        .update({
          balance: wallet.balance - amount,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      if (updateError) {
        console.error('Error updating wallet balance:', updateError);
      } else {
        console.log('Wallet balance updated successfully for user:', user.id);
      }
    }

    return new Response(
      JSON.stringify({
        success: vtpassResult.code === '000',
        message: vtpassResult.response_description,
        request_id: vtpassRequestId,
        transaction_id: vtpassResult.transaction_id,
        amount,
        phone,
        service: serviceID,
        status: vtpassResult.code === '000' ? 'successful' : 'failed'
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: vtpassResult.code === '000' ? 200 : 400
      }
    );

  } catch (error) {
    console.error('Utility payment error:', error);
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