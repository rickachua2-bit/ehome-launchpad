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
      console.log('Fetching exam PIN products from VTPass API...');
      
      const examPinProducts: ExamPinProduct[] = [];

      // Try to fetch available exam PIN products from VTPass
      try {
        const vtpassResponse = await fetch('https://vtpass.com/api/services?identifier=education', {
          method: 'GET',
          headers: {
            'api-key': Deno.env.get('VTPASS_API_KEY') || '',
            'secret-key': Deno.env.get('VTPASS_SECRET_KEY') || '',
          },
        });

        if (vtpassResponse.ok) {
          const vtpassData = await vtpassResponse.json();
          console.log('VTPass education services response:', vtpassData);

          if (vtpassData.content && Array.isArray(vtpassData.content)) {
            vtpassData.content.forEach((service: any) => {
              examPinProducts.push({
                id: service.serviceID,
                name: service.name,
                price: parseFloat(service.minimium_amount || service.minimum_amount || '500'),
                description: `${service.name} - Official result checker PIN`,
                provider_code: service.serviceID,
                variation_code: service.serviceID
              });
            });
          } else {
            console.warn('VTPass education response has no content; using static products');
          }
        } else {
          console.warn('VTPass API request failed with status:', vtpassResponse.status);
        }
      } catch (apiError) {
        console.warn('Error fetching exam PIN products from VTPass; falling back to static products:', apiError);
      }

      // Add static products if VTPass doesn't return any
      if (examPinProducts.length === 0) {
        examPinProducts.push(
          {
            id: 'waec',
            name: 'WAEC Result Checker PIN',
            price: 500,
            description: 'West African Examinations Council Result Checker PIN',
            provider_code: 'waec'
          },
          {
            id: 'neco',
            name: 'NECO Result Checker PIN', 
            price: 500,
            description: 'National Examinations Council Result Checker PIN',
            provider_code: 'neco'
          },
          {
            id: 'jamb',
            name: 'JAMB Result Checker PIN',
            price: 500,
            description: 'Joint Admissions and Matriculation Board Result Checker PIN',
            provider_code: 'jamb'
          },
          {
            id: 'nabteb',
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

    console.log('Processing exam PIN purchase via VTPass:', { 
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

    // Get user's phone number for VTPass
    const { data: userProfile } = await supabaseService
      .from('profiles')
      .select('phone')
      .eq('user_id', user.id)
      .single();

    const userPhone = userProfile?.phone || '08000000000';

    // Generate request ID for VTPass
    const vtpassRequestId = `eHomes_PIN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Prepare VTPass request payload
    const vtpassPayload: any = {
      request_id: vtpassRequestId,
      serviceID: provider_code,
      phone: userPhone,
      quantity: quantity
    };

    if (variation_code) {
      vtpassPayload.variation_code = variation_code;
    }

    console.log('Sending exam PIN purchase request to VTPass API...', vtpassPayload);

    // Make purchase request to VTPass
    const vtpassResponse = await fetch('https://vtpass.com/api/pay', {
      method: 'POST',
      headers: {
        'api-key': Deno.env.get('VTPASS_API_KEY') || '',
        'secret-key': Deno.env.get('VTPASS_SECRET_KEY') || '',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(vtpassPayload),
    });

    const vtpassResult = await vtpassResponse.json();
    console.log('VTPass exam PIN purchase response:', vtpassResult);

    // Determine success based on VTPass response
    const isSuccess = vtpassResult.code === '000' && vtpassResult.content?.transactions?.status === 'delivered';
    const pinCode = vtpassResult.purchased_code || (vtpassResult.tokens && vtpassResult.tokens[0]) || null;

    // Record transaction
    const transactionData = {
      user_id: user.id,
      transaction_type: 'debit',
      amount: totalAmount,
      currency: 'NGN',
      payment_method: 'vtpass',
      payment_reference: vtpassRequestId,
      status: isSuccess ? 'completed' : 'failed',
      description: `Exam PIN Purchase - ${product_id} (Qty: ${quantity})`,
      service_category: 'education',
      metadata: {
        service_type: 'education',
        product_id: product_id,
        provider_code: provider_code,
        variation_code: variation_code,
        quantity: quantity,
        vtpass_response: vtpassResult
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
      if (pinCode) {
        const pinData = {
          user_id: user.id,
          product_id: product_id,
          provider_code: provider_code,
          variation_code: variation_code || null,
          pin_code: pinCode,
          amount: totalAmount,
          quantity: quantity,
          reference: vtpassRequestId,
          transaction_id: vtpassResult.content?.transactions?.transactionId || vtpassResult.requestId,
          purchase_date: new Date().toISOString(),
          metadata: vtpassResult.content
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
            message: `Your ${product_id} purchase was successful. PIN: ${pinCode || 'Check transaction details'}`,
            contract_type: 'education',
            contract_id: vtpassRequestId,
            metadata: { 
              product_id, 
              provider_code, 
              amount: totalAmount,
              pin_code: pinCode 
            }
          });
      } catch (notificationError) {
        console.log('Notification creation failed (non-critical):', notificationError);
      }
    }

    return new Response(
      JSON.stringify({
        success: isSuccess,
        message: vtpassResult.response_description || (isSuccess ? 'Exam PIN purchase successful' : 'Purchase failed'),
        request_id: vtpassRequestId,
        transaction_id: vtpassResult.content?.transactions?.transactionId || vtpassResult.requestId,
        pin_code: isSuccess ? pinCode : null,
        pin_serial: null,
        amount: totalAmount,
        quantity: quantity,
        product_id: product_id,
        provider_code: provider_code,
        status: isSuccess ? 'successful' : 'failed',
        reference: vtpassResult.requestId || vtpassRequestId,
        expires_at: null,
        additional_info: vtpassResult.content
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