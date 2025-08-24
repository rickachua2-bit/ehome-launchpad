import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { planId, providerId, providerType, paymentMethod } = await req.json();

    console.log("Processing subscription payment:", { planId, providerId, providerType });

    // Get plan details
    const { data: plan, error: planError } = await supabase
      .from('subscription_plans')
      .select('*')
      .eq('id', planId)
      .eq('is_active', true)
      .single();

    if (planError || !plan) {
      throw new Error('Plan not found');
    }

    // Create subscription record
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + plan.duration_days);

    const { data: subscription, error: subscriptionError } = await supabase
      .from('provider_subscriptions')
      .insert({
        provider_id: providerId,
        provider_type: providerType,
        plan_id: planId,
        status: 'active',
        expires_at: expiresAt.toISOString(),
        amount_paid: plan.price,
        payment_reference: `SUB${Date.now()}`,
        auto_renew: false
      })
      .select()
      .single();

    if (subscriptionError) {
      throw new Error(subscriptionError.message);
    }

    console.log("Subscription created successfully:", subscription.id);

    return new Response(
      JSON.stringify({ 
        success: true, 
        subscription: subscription,
        message: 'Subscription activated successfully'
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Subscription payment error:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});