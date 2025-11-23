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
    const { amount, bankDetails } = await req.json();
    console.log('Processing withdrawal request:', { amount, bank: bankDetails.bank_name });

    // Validate inputs
    if (!amount || amount < 1000) {
      return new Response(
        JSON.stringify({ success: false, error: 'Minimum withdrawal amount is ₦1,000' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!bankDetails?.bank_name || !bankDetails?.bank_code || !bankDetails?.account_number || !bankDetails?.account_name) {
      return new Response(
        JSON.stringify({ success: false, error: 'Complete bank details are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get authenticated user
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ success: false, error: 'Authentication required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid authentication' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Use service role client for database operations
    const supabaseService = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Map Supabase auth user to application user by email
    console.log('Fetching app user for auth user:', { authUserId: user.id, email: user.email });
    const { data: appUser, error: appUserError } = await supabaseService
      .from('users')
      .select('id, email')
      .eq('email', user.email)
      .maybeSingle();

    console.log('App user lookup result:', { appUser, appUserError });

    if (appUserError || !appUser) {
      console.error('App user fetch error:', appUserError);
      return new Response(
        JSON.stringify({ success: false, error: 'User profile not found' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get wallet for this application user
    console.log('Fetching wallet for app user:', appUser.id);
    const { data: wallet, error: walletError } = await supabaseService
      .from('wallets')
      .select('id, balance, available_balance, user_id')
      .eq('user_id', appUser.id)
      .maybeSingle();

    console.log('Wallet query result:', { wallet, walletError });

    if (walletError || !wallet) {
      console.error('Wallet fetch error:', walletError);
      return new Response(
        JSON.stringify({ success: false, error: 'Wallet not found' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const availableBalance = (wallet.available_balance ?? wallet.balance) ?? 0;
    console.log('Available balance:', availableBalance);

    // Calculate fees (2.5% + ₦100, capped at ₦200)
    const feePercentage = 0.025;
    const baseFee = 100;
    const maxFee = 200; // Platform fee cap
    const calculatedFee = Math.min((amount * feePercentage) + baseFee, maxFee);
    const totalDeduction = amount; // Deduct full amount from wallet
    const netAmount = amount - calculatedFee; // User receives net amount

    console.log('Fee calculation:', { amount, calculatedFee, netAmount, totalDeduction });

    // Check balance
    if (availableBalance < totalDeduction) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: `Insufficient balance. Available: ₦${availableBalance.toFixed(2)}` 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get Paystack secret key
    const paystackSecretKey = Deno.env.get('PAYSTACK_SECRET_KEY');
    if (!paystackSecretKey) {
      console.error('Paystack secret key not configured');
      return new Response(
        JSON.stringify({ success: false, error: 'Payment system not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create Paystack Transfer Recipient
    console.log('Creating Paystack transfer recipient...');
    const recipientResponse = await fetch('https://api.paystack.co/transferrecipient', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${paystackSecretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type: 'nuban',
        name: bankDetails.account_name,
        account_number: bankDetails.account_number,
        bank_code: bankDetails.bank_code,
        currency: 'NGN',
      }),
    });

    const recipientData = await recipientResponse.json();
    console.log('Paystack recipient response:', recipientData);

    if (!recipientData.status || !recipientData.data?.recipient_code) {
      console.error('Failed to create recipient:', recipientData);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: recipientData.message || 'Failed to create transfer recipient' 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const recipientCode = recipientData.data.recipient_code;

    // Initiate Paystack Transfer
    const transferReference = `WD-${user.id.substring(0, 8)}-${Date.now()}`;
    const amountInKobo = netAmount * 100; // Convert to kobo

    console.log('Initiating Paystack transfer...');
    const transferResponse = await fetch('https://api.paystack.co/transfer', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${paystackSecretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        source: 'balance',
        amount: amountInKobo,
        recipient: recipientCode,
        reason: `Wallet withdrawal - eHomes`,
        reference: transferReference,
      }),
    });

    const transferData = await transferResponse.json();
    console.log('Paystack transfer response:', transferData);

    if (!transferData.status) {
      console.error('Transfer initiation failed:', transferData);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: transferData.message || 'Failed to initiate transfer' 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const transferCode = transferData.data?.transfer_code;

    // Create withdrawal request record
    const { data: withdrawalRequest, error: withdrawalError } = await supabaseService
      .from('withdrawal_requests')
      .insert({
        user_id: wallet.user_id,
        wallet_id: wallet.id,
        amount: amount,
        bank_details: bankDetails,
        processing_fee: calculatedFee,
        net_amount: netAmount,
        status: 'processing',
        paystack_recipient_code: recipientCode,
        paystack_transfer_code: transferCode,
        otp_verified: true,
        metadata: {
          auto_processed: true,
          transfer_reference: transferReference,
          paystack_response: transferData.data,
        }
      })
      .select()
      .single();

    if (withdrawalError) {
      console.error('Failed to create withdrawal request:', withdrawalError);
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to record withdrawal request' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Withdrawal request created:', withdrawalRequest.id);

    // Deduct from wallet balance
    const newBalance = availableBalance - totalDeduction;
    const { error: balanceError } = await supabaseService
      .from('wallets')
      .update({
        balance: newBalance,
        updated_at: new Date().toISOString()
      })
      .eq('id', wallet.id);

    if (balanceError) {
      console.error('Failed to update wallet balance:', balanceError);
      // Continue anyway, webhook will handle final state
    }

    // Create wallet transaction record
    const { error: transactionError } = await supabaseService
      .from('wallet_transactions')
      .insert({
        wallet_id: wallet.id,
        user_id: wallet.user_id,
        amount: -totalDeduction,
        transaction_type: 'debit',
        description: `Withdrawal to ${bankDetails.bank_name} - ${bankDetails.account_number}`,
        reference: transferReference,
        status: 'completed',
        payment_method: 'paystack_transfer',
        source_type: 'withdrawal',
        metadata: {
          withdrawal_request_id: withdrawalRequest.id,
          bank_details: bankDetails,
          processing_fee: calculatedFee,
          net_amount: netAmount,
          transfer_code: transferCode,
        }
      });

    if (transactionError) {
      console.error('Failed to create transaction:', transactionError);
    }

    // Send notification email
    try {
      const { data: userData } = await supabaseService.auth.admin.getUserById(user.id);
      
      await supabaseService.functions.invoke('smtp-email-sender', {
        body: {
          to: userData.user?.email,
          subject: 'Withdrawal Processing - eHomes',
          template: 'withdrawal_processing',
          data: {
            amount: amount,
            net_amount: netAmount,
            processing_fee: calculatedFee,
            bank_details: bankDetails,
            reference: transferReference,
            status: 'processing'
          }
        }
      });
    } catch (emailError) {
      console.error('Email notification failed (non-critical):', emailError);
    }

    console.log('✅ Withdrawal processed successfully');

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Withdrawal is being processed. Funds will arrive in 2-5 minutes.',
        data: {
          reference: transferReference,
          amount: amount,
          net_amount: netAmount,
          processing_fee: calculatedFee,
          status: 'processing'
        }
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Withdrawal processing error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || 'Withdrawal processing failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
