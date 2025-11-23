import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PayscribePaymentRequest {
  service_type: string; // 'utilities', 'betting', 'airtime', 'data', 'cable_tv', 'electricity'
  provider_code: string; // Payscribe provider code
  account_id?: string; // Customer ID/Account ID for utilities or betting username
  amount: number;
  phone?: string; // Phone number for airtime/data
  variation_code?: string; // For specific service variations
  request_id?: string;
  user_id?: string; // Custom user ID from frontend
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

    const requestData: PayscribePaymentRequest = await req.json();
    const { service_type, provider_code, account_id, amount, phone, variation_code, request_id, user_id } = requestData;

    if (!service_type || !provider_code || !amount) {
      throw new Error('Service type, provider code, and amount are required');
    }

    // Validate service-specific requirements
    if (service_type === 'betting' && !account_id) {
      throw new Error('Account ID is required for betting services');
    }

    if ((service_type === 'airtime' || service_type === 'data') && !phone) {
      throw new Error('Phone number is required for airtime/data services');
    }

    // Use custom user_id from request if provided, otherwise fall back to authenticated user
    const walletUserId = user_id || user.id;

    // Generate request ID if not provided
    const payscribeRequestId = request_id || `eHomes_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    console.log('Processing Payscribe payment:', { 
      service_type,
      provider_code, 
      amount, 
      user_id: walletUserId
    });

    // Check wallet balance first using the correct user_id
    const supabaseService = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    const { data: wallet, error: walletError } = await supabaseService
      .from('wallets')
      .select('balance')
      .eq('user_id', walletUserId)
      .maybeSingle();

    if (walletError) {
      throw new Error('Unable to fetch wallet balance');
    }

    if (!wallet || wallet.balance < amount) {
      throw new Error('Insufficient wallet balance');
    }

    // Check if service is enabled (for betting)
    if (service_type === 'betting') {
      const { data: bettingSettings } = await supabaseService
        .from('payscribe_settings')
        .select('setting_value')
        .eq('setting_key', 'betting_enabled')
        .single();

      if (bettingSettings?.setting_value !== 'true') {
        throw new Error('Betting services are currently disabled');
      }

      // Check daily betting limit
      const { data: dailyLimitSetting } = await supabaseService
        .from('payscribe_settings')
        .select('setting_value')
        .eq('setting_key', 'max_daily_betting_amount')
        .single();

      const dailyLimit = parseFloat(dailyLimitSetting?.setting_value || '1000000');

      // Get today's betting transactions using the correct user_id
      const today = new Date().toISOString().split('T')[0];
      const { data: todayTransactions } = await supabaseService
        .from('wallet_transactions')
        .select('amount')
        .eq('user_id', walletUserId)
        .eq('service_category', 'betting')
        .gte('created_at', `${today}T00:00:00`)
        .lt('created_at', `${today}T23:59:59`);

      const todayTotal = todayTransactions?.reduce((sum, t) => sum + t.amount, 0) || 0;
      
      if (todayTotal + amount > dailyLimit) {
        throw new Error(`Daily betting limit of ₦${dailyLimit.toLocaleString()} exceeded`);
      }
    }

    // Prepare Payscribe request payload
    const payscribeData: any = {
      service_type: service_type,
      service_code: provider_code,
      amount: amount,
      reference: payscribeRequestId,
    };

    // Add service-specific fields
    if (account_id) {
      payscribeData.account_id = account_id;
    }
    
    if (phone) {
      payscribeData.phone = phone;
    }

    if (variation_code) {
      payscribeData.variation_code = variation_code;
    }

    console.log('Sending request to Payscribe API...');

    // Make payment request to Payscribe
    const payscribeResponse = await fetch('https://api.payscribe.ng/api/v1/bills/pay', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('PAYSCRIBE_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payscribeData),
    });

    let payscribeResult: any;
    let rawPayscribeText: string | null = null;

    try {
      rawPayscribeText = await payscribeResponse.text();
      payscribeResult = JSON.parse(rawPayscribeText);
    } catch (parseError) {
      console.error('Payscribe API response parse error:', parseError);
      console.error('Raw Payscribe API response text:', rawPayscribeText);

      return new Response(
        JSON.stringify({
          success: false,
          error: 'Unexpected response from payment provider. Please try again later.',
        }),
        { status: 400, headers: corsHeaders },
      );
    }

    console.log('Payscribe API response:', { 
      status: payscribeResult.status, 
      message: payscribeResult.message || payscribeResult.response_description 
    });

    // Determine success based on Payscribe response
    const isSuccess = payscribeResult.status === 'success' || payscribeResult.status === true;

    // Record transaction regardless of success/failure
    const transactionData = {
      user_id: walletUserId,
      transaction_type: 'debit',
      amount: amount,
      currency: 'NGN',
      payment_method: 'payscribe',
      payment_reference: payscribeRequestId,
      status: isSuccess ? 'completed' : 'failed',
      description: `${service_type === 'betting' ? 'Betting deposit' : service_type} - ${provider_code}${account_id ? ` (${account_id})` : ''}${phone ? ` (${phone})` : ''}`,
      service_category: service_type,
      metadata: {
        service_type: service_type,
        provider_code: provider_code,
        account_id: account_id,
        phone: phone,
        variation_code: variation_code,
        payscribe_response: payscribeResult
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
    if (isSuccess) {
      const { error: updateError } = await supabaseService
        .from('wallets')
        .update({
          balance: wallet.balance - amount,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', walletUserId);

      if (updateError) {
        console.error('Error updating wallet balance:', updateError);
      } else {
        console.log('Wallet balance updated successfully for user:', walletUserId);
      }

      // Send notification based on service type
      let notificationMessage = '';
      if (service_type === 'betting') {
        notificationMessage = `₦${amount.toLocaleString()} successfully deposited to your ${provider_code} account${account_id ? ` [ID: ${account_id}]` : ''}. Transaction Ref: ${payscribeRequestId}`;
      } else {
        notificationMessage = `₦${amount.toLocaleString()} ${service_type} payment successful${phone ? ` for ${phone}` : ''}${account_id ? ` (${account_id})` : ''}. Ref: ${payscribeRequestId}`;
      }

      // Create notification record (optional - implement if you have notifications table)
      try {
        await supabaseService
          .from('contract_notifications')
          .insert({
            user_id: walletUserId,
            notification_type: 'payment_success',
            title: service_type === 'betting' ? 'Betting Account Funded' : 'Payment Successful',
            message: notificationMessage,
            contract_type: service_type,
            contract_id: payscribeRequestId,
            metadata: { service_type, provider_code, amount }
          });
      } catch (notificationError) {
        console.log('Notification creation failed (non-critical):', notificationError);
      }
    }

    return new Response(
      JSON.stringify({
        success: isSuccess,
        message: payscribeResult.message || payscribeResult.response_description || (isSuccess ? 'Payment successful' : 'Payment failed'),
        request_id: payscribeRequestId,
        transaction_id: payscribeResult.transaction_id || payscribeResult.reference,
        amount,
        provider_code,
        service_type,
        account_id,
        phone,
        status: isSuccess ? 'successful' : 'failed',
        reference: payscribeResult.reference || payscribeRequestId
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: isSuccess ? 200 : 400
      }
    );

  } catch (error) {
    console.error('Payscribe payment error:', error);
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