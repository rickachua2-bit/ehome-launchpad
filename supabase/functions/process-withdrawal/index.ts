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

    // Fetch wallet for this user using unified RPC (ensures consistent balances)
    let wallet: any = null;
    let availableBalance = 0;

    console.log('Fetching unified wallet for user via RPC:', { walletOwnerId, walletSource });
    const { data: walletData, error: walletError } = await supabaseService
      .rpc('get_user_wallet', { p_user_id: walletOwnerId });

    console.log('get_user_wallet RPC result:', { hasData: !!walletData, walletError });

    if (walletError || !walletData) {
      console.error('Wallet fetch error via RPC:', walletError);
      return new Response(
        JSON.stringify({ success: false, error: 'Wallet not found' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const walletRecord = Array.isArray(walletData) ? walletData[0] : walletData;
    if (!walletRecord) {
      console.error('Wallet record missing in RPC result');
      return new Response(
        JSON.stringify({ success: false, error: 'Wallet not found' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    wallet = walletRecord;
    availableBalance = wallet.available_balance ?? 0;
    console.log('Available balance:', availableBalance);

    // Calculate fees (2.5%, capped at ₦50)
    const feePercentage = 0.025;
    const baseFee = 0;
    const maxFee = 50; // Platform fee cap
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

    // Get or create wallet_id in old wallets table for compatibility
    let oldWalletId = wallet.id;
    
    // Check if user has old wallet record, create if not
    const { data: oldWallet, error: oldWalletCheckError } = await supabaseService
      .from('wallets')
      .select('id')
      .eq('user_id', wallet.user_id)
      .maybeSingle();
    
    if (!oldWallet) {
      console.log('Creating compatibility wallet record for user:', wallet.user_id);
      const { data: newOldWallet, error: createOldWalletError } = await supabaseService
        .from('wallets')
        .insert({
          user_id: wallet.user_id,
          balance: wallet.available_balance,
          available_balance: wallet.available_balance,
          currency: 'NGN'
        })
        .select('id')
        .single();
      
      if (createOldWalletError) {
        console.error('Failed to create compatibility wallet:', createOldWalletError);
      } else {
        oldWalletId = newOldWallet.id;
      }
    } else {
      oldWalletId = oldWallet.id;
    }

    // Create withdrawal request record (store transfer reference in bank_account_details)
    const { data: withdrawalRequest, error: withdrawalError} = await supabaseService
      .from('withdrawal_requests')
      .insert({
        user_id: wallet.user_id,
        wallet_id: oldWalletId,
        amount: amount,
        bank_details: bankDetails,
        bank_account_details: {
          transfer_reference: transferReference,
          transfer_code: transferCode,
          recipient_code: recipientCode
        },
        processing_fee: calculatedFee,
        net_amount: netAmount,
        status: 'pending',
        paystack_recipient_code: recipientCode,
        paystack_transfer_code: transferCode,
        otp_verified: true
      })
      .select('id, user_id, amount, status, created_at')
      .single();

    if (withdrawalError) {
      console.error('Failed to create withdrawal request:', withdrawalError);
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to record withdrawal request' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Withdrawal request created:', withdrawalRequest.id);

    // Deduct from wallet balance - update BOTH tables for consistency
    const newBalance = availableBalance - totalDeduction;
    let balanceError = null;

    // Always update user_wallets (the active table)
    const { error: userWalletError } = await supabaseService
      .from('user_wallets')
      .update({
        available_balance: newBalance,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', wallet.user_id);
    
    if (userWalletError) {
      console.error('Failed to update user_wallets balance:', userWalletError);
      balanceError = userWalletError;
    }

    // Also update old wallets table if it exists
    if (oldWalletId) {
      const { error: oldWalletError } = await supabaseService
        .from('wallets')
        .update({
          balance: newBalance,
          available_balance: newBalance,
          updated_at: new Date().toISOString()
        })
        .eq('id', oldWalletId);
      
      if (oldWalletError) {
        console.error('Failed to update old wallet balance:', oldWalletError);
      }
    }

    if (balanceError) {
      console.error('Failed to update wallet balance - reverting...');
      // Revert the withdrawal request
      await supabaseService
        .from('withdrawal_requests')
        .delete()
        .eq('id', withdrawalRequest.id);
      
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to deduct from wallet balance' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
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
        source_type: 'withdrawal'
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
                .status-badge { display: inline-block; padding: 8px 16px; background: #d1fae5; color: #065f46; border-radius: 20px; font-weight: 600; margin: 20px 0; }
                .details { background: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0; }
                .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
                .detail-label { color: #64748b; font-weight: 500; }
                .detail-value { font-weight: 600; color: #1e293b; }
                .highlight { font-size: 24px; color: #10b981; font-weight: bold; }
                .footer { text-align: center; padding: 20px; color: #64748b; font-size: 14px; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1 style="margin: 0;">eHomes Wallet</h1>
                  <p style="margin: 10px 0 0 0; opacity: 0.9;">Withdrawal Processing</p>
                </div>
                
                <div class="content">
                  <div style="text-align: center;">
                    <span class="status-badge">✓ Processing</span>
                  </div>
                  
                  <p>Your withdrawal request has been submitted successfully. The funds will arrive in your bank account within 2-5 minutes.</p>
                  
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
            subject: `Withdrawal Processing - ₦${netAmount.toLocaleString()} - eHomes`,
            html: emailHtml,
            text: `Withdrawal Processing\n\nAmount: ₦${amount.toLocaleString()}\nProcessing Fee: ₦${calculatedFee.toLocaleString()}\nNet Amount: ₦${netAmount.toLocaleString()}\n\nBank: ${bankDetails.bank_name}\nAccount: ${bankDetails.account_number}\nReference: ${transferReference}\n\nFunds will arrive within 2-5 minutes.`,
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

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Withdrawal request submitted successfully. Funds will arrive in 2-5 minutes.',
        data: {
          withdrawal_id: withdrawalRequest.id,
          reference: transferReference,
          amount: amount,
          net_amount: netAmount,
          processing_fee: calculatedFee,
          status: 'pending',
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
