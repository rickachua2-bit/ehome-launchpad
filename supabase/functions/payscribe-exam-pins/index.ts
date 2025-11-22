import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ExamPinProduct {
  id: string;
  name: string;
  price: number;
  description: string;
  provider_code: string;
  variation_code?: string;
}

interface PurchaseExamPinRequest {
  product_id: string;
  provider_code: string;
  variation_code?: string;
  amount: number;
  quantity: number;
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

    const url = new URL(req.url);
    const action = url.searchParams.get('action') || (req.method === 'GET' ? 'fetch_products' : 'purchase');

    if (action === 'fetch_products' || req.method === 'GET') {
      console.log('Fetching exam PIN products from Payscribe API...');
      
      // Initialize exam PIN products array
      const examPinProducts: ExamPinProduct[] = [];

      // Try to fetch available exam PIN products from Payscribe
      try {
        const payscribeResponse = await fetch('https://api.payscribe.ng/api/v1/bills/variations', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${Deno.env.get('PAYSCRIBE_API_KEY')}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            service_type: 'education'
          }),
        });

        const contentType = payscribeResponse.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          console.warn('Payscribe API returned non-JSON response; falling back to static exam PIN products');
        } else {
          const payscribeResult = await payscribeResponse.json();
          console.log('Payscribe variations response:', payscribeResult);

          if (payscribeResult.status === 'success' && payscribeResult.data && Array.isArray(payscribeResult.data)) {
            payscribeResult.data.forEach((provider: any) => {
              if (provider.variations && Array.isArray(provider.variations)) {
                provider.variations.forEach((variation: any) => {
                  examPinProducts.push({
                    id: `${provider.service_code}_${variation.variation_code}`,
                    name: `${provider.name} - ${variation.name}`,
                    price: parseFloat(variation.variation_amount),
                    description: variation.description || provider.name,
                    provider_code: provider.service_code,
                    variation_code: variation.variation_code
                  });
                });
              }
            });
          } else {
            console.warn('Payscribe exam PIN variations response not successful; using static products');
          }
        }
      } catch (apiError) {
        console.warn('Error fetching exam PIN products from Payscribe; falling back to static products:', apiError);
      }

      // Add static products if Payscribe doesn't return any
      if (examPinProducts.length === 0) {
              examPinProducts.push({
                id: `${provider.service_code}_${variation.variation_code}`,
                name: `${provider.name} - ${variation.name}`,
                price: parseFloat(variation.variation_amount),
                description: variation.description || provider.name,
                provider_code: provider.service_code,
                variation_code: variation.variation_code
              });
            });
          }
        });
      }

      // Add static products if Payscribe doesn't return any
      if (examPinProducts.length === 0) {
        examPinProducts.push(
          {
            id: 'waec_pin',
            name: 'WAEC Result Checker PIN',
            price: 500,
            description: 'West African Examinations Council Result Checker PIN',
            provider_code: 'waec'
          },
          {
            id: 'neco_pin',
            name: 'NECO Result Checker PIN', 
            price: 500,
            description: 'National Examinations Council Result Checker PIN',
            provider_code: 'neco'
          },
          {
            id: 'jamb_pin',
            name: 'JAMB Result Checker PIN',
            price: 500,
            description: 'Joint Admissions and Matriculation Board Result Checker PIN',
            provider_code: 'jamb'
          },
          {
            id: 'nabteb_pin',
            name: 'NABTEB Result Checker PIN',
            price: 500,
            description: 'National Business and Technical Examinations Board Result Checker PIN',
            provider_code: 'nabteb'
          }
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          data: examPinProducts
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200 
        }
      );
    }

    // Handle purchase request
    const requestData: PurchaseExamPinRequest = await req.json();
    const { product_id, provider_code, variation_code, amount, quantity = 1 } = requestData;

    if (!product_id || !provider_code || !amount) {
      throw new Error('Product ID, provider code, and amount are required');
    }

    console.log('Processing exam PIN purchase:', { 
      product_id,
      provider_code, 
      amount, 
      quantity,
      user_id: user.id 
    });

    // Check wallet balance
    const supabaseService = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    const totalAmount = amount * quantity;

    const { data: wallet, error: walletError } = await supabaseService
      .from('wallets')
      .select('balance')
      .eq('user_id', user.id)
      .single();

    if (walletError || !wallet || wallet.balance < totalAmount) {
      throw new Error('Insufficient wallet balance');
    }

    // Generate request ID
    const payscribeRequestId = `eHomes_PIN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Prepare Payscribe request payload
    const payscribeData: any = {
      service_type: 'education',
      service_code: provider_code,
      amount: totalAmount,
      reference: payscribeRequestId,
      quantity: quantity
    };

    if (variation_code) {
      payscribeData.variation_code = variation_code;
    }

    console.log('Sending exam PIN purchase request to Payscribe API...', payscribeData);

    // Make purchase request to Payscribe
    const payscribeResponse = await fetch('https://api.payscribe.ng/api/v1/bills/pay', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('PAYSCRIBE_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payscribeData),
    });

    // Check if response is JSON before parsing
    const contentType = payscribeResponse.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.error('Payscribe API returned non-JSON response during purchase');
      throw new Error('Payment processing failed - Payscribe API is currently unavailable');
    }

    const payscribeResult = await payscribeResponse.json();
    console.log('Payscribe exam PIN purchase response:', payscribeResult);

    // Determine success based on Payscribe response
    const isSuccess = payscribeResult.status === 'success' || payscribeResult.status === true;

    // Record transaction
    const transactionData = {
      user_id: user.id,
      transaction_type: 'debit',
      amount: totalAmount,
      currency: 'NGN',
      payment_method: 'payscribe',
      payment_reference: payscribeRequestId,
      status: isSuccess ? 'completed' : 'failed',
      description: `Exam PIN Purchase - ${product_id} (Qty: ${quantity})`,
      service_category: 'education',
      metadata: {
        service_type: 'education',
        product_id: product_id,
        provider_code: provider_code,
        variation_code: variation_code,
        quantity: quantity,
        payscribe_response: payscribeResult
      }
    };

    // Insert transaction record
    const { error: transactionError } = await supabaseService
      .from('wallet_transactions')
      .insert(transactionData);

    if (transactionError) {
      console.error('Error recording exam PIN transaction:', transactionError);
    }

    // Update wallet balance if purchase was successful
    if (isSuccess) {
      const { error: updateError } = await supabaseService
        .from('wallets')
        .update({
          balance: wallet.balance - totalAmount,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      if (updateError) {
        console.error('Error updating wallet balance:', updateError);
      }

      // Store purchased PIN details
      if (payscribeResult.data && payscribeResult.data.token) {
        const pinData = {
          user_id: user.id,
          product_id: product_id,
          provider_code: provider_code,
          variation_code: variation_code || null,
          pin_code: payscribeResult.data.token,
          amount: totalAmount,
          quantity: quantity,
          reference: payscribeRequestId,
          transaction_id: payscribeResult.transaction_id || payscribeResult.reference,
          purchase_date: new Date().toISOString(),
          metadata: payscribeResult.data
        };

        try {
          const { error: pinError } = await supabaseService
            .from('exam_pin_purchases')
            .insert(pinData);

          if (pinError) {
            console.error('Error storing PIN data:', pinError);
          }
        } catch (err) {
          console.log('PIN storage table might not exist, creating notification instead');
        }
      }

      // Create success notification
      try {
        await supabaseService
          .from('contract_notifications')
          .insert({
            user_id: user.id,
            notification_type: 'exam_pin_purchase',
            title: 'Exam PIN Purchase Successful',
            message: `Your ${product_id} purchase was successful. PIN: ${payscribeResult.data?.token || 'Check transaction details'}`,
            contract_type: 'education',
            contract_id: payscribeRequestId,
            metadata: { 
              product_id, 
              provider_code, 
              amount: totalAmount,
              pin_code: payscribeResult.data?.token 
            }
          });
      } catch (notificationError) {
        console.log('Notification creation failed (non-critical):', notificationError);
      }
    }

    return new Response(
      JSON.stringify({
        success: isSuccess,
        message: payscribeResult.message || payscribeResult.response_description || (isSuccess ? 'Exam PIN purchase successful' : 'Purchase failed'),
        request_id: payscribeRequestId,
        transaction_id: payscribeResult.transaction_id || payscribeResult.reference,
        pin_code: isSuccess ? payscribeResult.data?.token : null,
        pin_serial: isSuccess ? payscribeResult.data?.serial : null,
        amount: totalAmount,
        quantity: quantity,
        product_id: product_id,
        provider_code: provider_code,
        status: isSuccess ? 'successful' : 'failed',
        reference: payscribeResult.reference || payscribeRequestId,
        expires_at: payscribeResult.data?.expires_at,
        additional_info: payscribeResult.data
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: isSuccess ? 200 : 400
      }
    );

  } catch (error) {
    console.error('Exam PIN service error:', error);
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