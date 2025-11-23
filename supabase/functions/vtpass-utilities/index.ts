import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.0';
import { corsHeaders } from '../_shared/cors.ts';

const VTPASS_API_KEY = Deno.env.get('VTPASS_API_KEY');
const VTPASS_PUBLIC_KEY = Deno.env.get('VTPASS_PUBLIC_KEY');
const VTPASS_BASE_URL = 'https://api-service.vtpass.com/api';

interface VTPassPaymentRequest {
  service_type: string;
  provider_code: string;
  amount?: number;
  account_id?: string;
  phone?: string;
  variation_code?: string;
  request_id?: string;
  user_id?: string; // Custom user ID from frontend
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    // Authenticate user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      console.error('Authentication error:', authError);
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const paymentRequest: VTPassPaymentRequest = await req.json();
    console.log('VTPass payment request:', paymentRequest);

    // Validate required fields
    if (!paymentRequest.service_type || !paymentRequest.provider_code) {
      return new Response(
        JSON.stringify({ success: false, error: 'Missing required fields: service_type and provider_code' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Use custom user_id from request if provided, otherwise fall back to authenticated user
    const walletUserId = paymentRequest.user_id || user.id;

    // Generate unique request ID if not provided
    const requestId = paymentRequest.request_id || `${walletUserId}-${Date.now()}`;

    // Create service role client for wallet operations
    const supabaseService = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Get user's wallet balance using the same RPC as the frontend (bypasses RLS and mirrors UI balance)
    const { data: walletRows, error: walletError } = await supabaseService
      .rpc('get_user_wallet', { p_user_id: walletUserId });

    if (walletError) {
      console.error('Wallet fetch error via get_user_wallet:', walletError);
      return new Response(
        JSON.stringify({ success: false, error: 'Unable to fetch wallet balance' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const walletRecord = Array.isArray(walletRows) && walletRows.length > 0 ? walletRows[0] as { balance: number } : null;
    const walletBalance = walletRecord?.balance ?? 0;
    const paymentAmount = paymentRequest.amount || 0;

    console.log('Computed wallet balance and payment amount:', { walletUserId, walletBalance, paymentAmount });

    if (walletBalance < paymentAmount) {
      return new Response(
        JSON.stringify({ success: false, error: 'Insufficient wallet balance' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Prepare VTPass API request
    const vtpassPayload: any = {
      request_id: requestId,
      serviceID: paymentRequest.provider_code,
    };

    // Add service-specific fields
    if (paymentRequest.account_id) {
      vtpassPayload.billersCode = paymentRequest.account_id;
    }
    if (paymentRequest.phone) {
      vtpassPayload.phone = paymentRequest.phone;
    }
    if (paymentRequest.variation_code) {
      vtpassPayload.variation_code = paymentRequest.variation_code;
    }
    if (paymentRequest.amount) {
      vtpassPayload.amount = paymentRequest.amount;
    }

    console.log('VTPass API payload:', vtpassPayload);

    // Make request to VTPass API
    const vtpassResponse = await fetch(`${VTPASS_BASE_URL}/pay`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': VTPASS_API_KEY!,
        'public-key': VTPASS_PUBLIC_KEY!,
      },
      body: JSON.stringify(vtpassPayload),
    });

    const vtpassData = await vtpassResponse.json();
    console.log('VTPass API response:', vtpassData);

    // Determine transaction status
    const isSuccessful = vtpassData.code === '000' || vtpassData.content?.transactions?.status === 'delivered';
    const transactionStatus = isSuccessful ? 'completed' : 'failed';

    // Log transaction in wallet_transactions
    const { error: transactionError } = await supabaseService
      .from('wallet_transactions')
      .insert({
        user_id: walletUserId,
        amount: -paymentAmount,
        transaction_type: 'debit',
        description: `${paymentRequest.service_type} payment via VTPass`,
        status: transactionStatus,
        reference: requestId,
        metadata: {
          provider: 'vtpass',
          service_type: paymentRequest.service_type,
          provider_code: paymentRequest.provider_code,
          account_id: paymentRequest.account_id,
          phone: paymentRequest.phone,
          vtpass_response: vtpassData,
        },
      });

    if (transactionError) {
      console.error('Transaction logging error:', transactionError);
    }

    // Update wallet balance if successful
    if (isSuccessful) {
      const { error: updateError } = await supabaseService
        .from('wallets')
        .update({ balance: walletBalance - paymentAmount })
        .eq('user_id', walletUserId);

      if (updateError) {
        console.error('Wallet update error:', updateError);
      }

      // Create notification
      await supabaseService.from('contract_notifications').insert({
        user_id: walletUserId,
        contract_id: requestId,
        contract_type: 'utility_payment',
        notification_type: 'payment_success',
        title: 'Payment Successful',
        message: `Your ${paymentRequest.service_type} payment of ₦${paymentAmount.toLocaleString()} was successful`,
        scheduled_for: new Date().toISOString(),
      });
    }

    return new Response(
      JSON.stringify({
        success: isSuccessful,
        message: isSuccessful ? 'Payment successful' : 'Payment failed',
        data: {
          request_id: requestId,
          status: transactionStatus,
          amount: paymentAmount,
          provider_response: vtpassData,
        },
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('VTPass utilities function error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
