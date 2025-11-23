import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-app-session-token',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { amount, bankDetails } = await req.json();
    console.log('Processing withdrawal request:', { amount, bank: bankDetails.bank_name });

    // Validate inputs
    if (!amount || amount < 200) {
      return new Response(
        JSON.stringify({ success: false, error: 'Minimum withdrawal amount is ₦200 (to cover processing fees)' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!bankDetails?.bank_name || !bankDetails?.bank_code || !bankDetails?.account_number || !bankDetails?.account_name) {
      return new Response(
        JSON.stringify({ success: false, error: 'Complete bank details are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Use service role client for database operations
    const supabaseService = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Determine user identity: prefer custom app session, fallback to Supabase auth
    const appSessionToken = req.headers.get('x-app-session-token');
    let walletOwnerId: string | null = null;
    let walletOwnerEmail: string | null = null;
    let walletSource: 'app' | 'supabase_auth' = 'supabase_auth';
    let supabaseUser: any = null;

    if (appSessionToken) {
      console.log('Using app session token for withdrawal auth');
      const { data: sessionData, error: sessionError } = await supabaseService
        .from('user_sessions')
        .select('user_id, users ( email )')
        .eq('session_token', appSessionToken)
        .gt('expires_at', new Date().toISOString())
        .maybeSingle();

      console.log('Session lookup result:', { sessionData, sessionError });

      if (sessionError || !sessionData) {
        console.error('Invalid or expired app session:', sessionError);
        return new Response(
          JSON.stringify({ success: false, error: 'Invalid or expired session' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      walletOwnerId = sessionData.user_id;
      // @ts-ignore - joined users relation
      walletOwnerEmail = sessionData.users?.email ?? null;
      walletSource = 'app';
    } else {
      // Fallback to Supabase auth user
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

      supabaseUser = user;
      walletOwnerId = user.id;
      walletOwnerEmail = user.email ?? null;
      walletSource = 'supabase_auth';
    }

    // Fetch wallet for this user
    let wallet: any = null;
    let availableBalance = 0;

    if (walletSource === 'app') {
      console.log('Fetching app wallet for user:', walletOwnerId);
      const { data, error } = await supabaseService
        .from('wallets')
        .select('id, balance, available_balance, user_id')
        .eq('user_id', walletOwnerId)
        .maybeSingle();

      console.log('App wallet query result:', { data, error });

      if (error || !data) {
        console.error('App wallet fetch error:', error);
        return new Response(
          JSON.stringify({ success: false, error: 'Wallet not found' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      wallet = data;
      availableBalance = (wallet.available_balance ?? wallet.balance) ?? 0;
    } else {
      console.log('Fetching Supabase-auth wallet for user:', walletOwnerId);
      const { data, error } = await supabaseService
        .from('user_wallets')
        .select('id, available_balance, user_id')
        .eq('user_id', walletOwnerId)
        .maybeSingle();

      console.log('Supabase-auth wallet query result:', { data, error });

      if (error || !data) {
        console.error('Supabase-auth wallet fetch error:', error);
        return new Response(
          JSON.stringify({ success: false, error: 'Wallet not found' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      wallet = data;
      availableBalance = wallet.available_balance ?? 0;
    }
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
    const userRefPart = walletOwnerId ? walletOwnerId.substring(0, 8) : 'UNKNOWN';
    const transferReference = `WD-${userRefPart}-${Date.now()}`;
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

    // Check if transfer requires OTP or failed
    const requiresOtp = transferData.data?.status === 'otp';
    
    if (!transferData.status) {
      console.error('Transfer initiation failed:', transferData);

      // Handle Paystack insufficient balance error more gracefully
      const rawMessage: string = transferData.message || '';
      let safeMessage = rawMessage || 'Failed to initiate transfer';

      if (rawMessage.toLowerCase().includes('balance is not enough')) {
        safeMessage = 'Our payout provider temporarily has insufficient balance to complete this withdrawal. Please try again later or contact support.';
      }

      return new Response(
        JSON.stringify({ 
          success: false, 
          error: safeMessage,
          provider_error: rawMessage || null
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const transferCode = transferData.data?.transfer_code;

    // Create withdrawal request record with appropriate status
    const withdrawalStatus = requiresOtp ? 'pending_otp' : 'pending';
    
    const { data: withdrawalRequest, error: withdrawalError } = await supabaseService
      .from('withdrawal_requests')
      .insert({
        user_id: wallet.user_id,
        wallet_id: wallet.id,
        amount: amount,
        bank_details: bankDetails,
        processing_fee: calculatedFee,
        net_amount: netAmount,
        status: withdrawalStatus,
        paystack_recipient_code: recipientCode,
        paystack_transfer_code: transferCode,
        otp_verified: !requiresOtp
      })
      .select('id, user_id, wallet_id, amount, status, created_at')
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
    let balanceError = null;

    if (walletSource === 'app') {
      const { error } = await supabaseService
        .from('wallets')
        .update({
          balance: newBalance,
          updated_at: new Date().toISOString()
        })
        .eq('id', wallet.id);
      balanceError = error;
    } else {
      const { error } = await supabaseService
        .from('user_wallets')
        .update({
          available_balance: newBalance,
          updated_at: new Date().toISOString()
        })
        .eq('id', wallet.id);
      balanceError = error;
    }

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

    // Send notification email (best-effort)
    try {
      const toEmail = walletOwnerEmail;
      if (toEmail) {
        await supabaseService.functions.invoke('smtp-email-sender', {
          body: {
            to: toEmail,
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
      } else {
        console.warn('No email available for withdrawal notification');
      }
    } catch (emailError) {
      console.error('Email notification failed (non-critical):', emailError);
    }

    console.log('✅ Withdrawal processed successfully');

    const responseMessage = requiresOtp 
      ? 'Withdrawal initiated. Please check your Paystack dashboard to complete OTP verification. Funds will arrive after OTP confirmation.'
      : 'Withdrawal request submitted successfully. Funds will arrive in 2-5 minutes.';

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: responseMessage,
        requires_otp: requiresOtp,
        data: {
          reference: transferReference,
          amount: amount,
          net_amount: netAmount,
          processing_fee: calculatedFee,
          status: withdrawalStatus,
          transfer_code: transferCode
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
