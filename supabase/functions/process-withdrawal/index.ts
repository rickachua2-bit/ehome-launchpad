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
        const emailHtml = `
          <!DOCTYPE html>
          <html>
            <head>
              <meta charset="UTF-8">
              <style>
                body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background: #ffffff; padding: 30px; border: 1px solid #e1e8ed; border-top: none; }
                .status-badge { display: inline-block; padding: 8px 16px; background: #fef3c7; color: #92400e; border-radius: 20px; font-weight: 600; margin: 20px 0; }
                .details { background: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0; }
                .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
                .detail-label { color: #64748b; font-weight: 500; }
                .detail-value { font-weight: 600; color: #1e293b; }
                .highlight { font-size: 24px; color: #10b981; font-weight: bold; }
                .footer { text-align: center; padding: 20px; color: #64748b; font-size: 14px; }
                .warning { background: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0; border-radius: 4px; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1 style="margin: 0;">eHomes Wallet</h1>
                  <p style="margin: 10px 0 0 0; opacity: 0.9;">Withdrawal ${requiresOtp ? 'Initiated' : 'Processing'}</p>
                </div>
                
                <div class="content">
                  <div style="text-align: center;">
                    <span class="status-badge">${requiresOtp ? '⏳ Pending OTP Verification' : '⏳ Processing'}</span>
                  </div>
                  
                  ${requiresOtp ? `
                    <div class="warning">
                      <strong>⚠️ Action Required:</strong> Your withdrawal requires OTP verification. Please log in to your Paystack dashboard to complete the verification. Funds will be transferred once OTP is confirmed.
                    </div>
                  ` : `
                    <p>Your withdrawal request has been submitted successfully. The funds will arrive in your bank account within 2-5 minutes.</p>
                  `}
                  
                  <div class="details">
                    <div class="detail-row">
                      <span class="detail-label">Withdrawal Amount</span>
                      <span class="detail-value">₦${amount.toLocaleString()}</span>
                    </div>
                    <div class="detail-row">
                      <span class="detail-label">Processing Fee</span>
                      <span class="detail-value">₦${calculatedFee.toLocaleString()}</span>
                    </div>
                    <div class="detail-row" style="border-bottom: 2px solid #10b981;">
                      <span class="detail-label">Net Amount</span>
                      <span class="detail-value highlight">₦${netAmount.toLocaleString()}</span>
                    </div>
                  </div>
                  
                  <div style="margin: 30px 0;">
                    <h3 style="color: #1e293b; margin-bottom: 15px;">Bank Details</h3>
                    <div class="details">
                      <div class="detail-row">
                        <span class="detail-label">Bank Name</span>
                        <span class="detail-value">${bankDetails.bank_name}</span>
                      </div>
                      <div class="detail-row">
                        <span class="detail-label">Account Number</span>
                        <span class="detail-value">${bankDetails.account_number}</span>
                      </div>
                      <div class="detail-row">
                        <span class="detail-label">Account Name</span>
                        <span class="detail-value">${bankDetails.account_name}</span>
                      </div>
                      <div class="detail-row" style="border: none;">
                        <span class="detail-label">Reference</span>
                        <span class="detail-value" style="font-family: monospace; font-size: 12px;">${transferReference}</span>
                      </div>
                    </div>
                  </div>
                  
                  <p style="color: #64748b; font-size: 14px; margin-top: 30px;">
                    If you did not initiate this withdrawal, please contact our support team immediately.
                  </p>
                </div>
                
                <div class="footer">
                  <p><strong>eHomes</strong> - Your Trusted Property Platform</p>
                  <p>This is an automated email. Please do not reply to this message.</p>
                </div>
              </div>
            </body>
          </html>
        `;

        const emailResult = await supabaseService.functions.invoke('smtp-email-sender', {
          body: {
            to: toEmail,
            subject: `Withdrawal ${requiresOtp ? 'Initiated' : 'Processing'} - ₦${netAmount.toLocaleString()} - eHomes`,
            html: emailHtml,
            text: `Withdrawal ${requiresOtp ? 'Initiated' : 'Processing'}\n\nAmount: ₦${amount.toLocaleString()}\nProcessing Fee: ₦${calculatedFee.toLocaleString()}\nNet Amount: ₦${netAmount.toLocaleString()}\n\nBank: ${bankDetails.bank_name}\nAccount: ${bankDetails.account_number}\nReference: ${transferReference}\n\n${requiresOtp ? 'Action Required: Please verify OTP in your Paystack dashboard.' : 'Funds will arrive within 2-5 minutes.'}`,
            template_type: 'withdrawal_processing'
          }
        });

        console.log('Email notification sent:', emailResult);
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
          withdrawal_id: withdrawalRequest.id,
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
