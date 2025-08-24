import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-paystack-signature",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const signature = req.headers.get('x-paystack-signature');
    const body = await req.text();
    
    // Verify webhook signature
    if (!verifyPaystackSignature(body, signature)) {
      console.log('Invalid webhook signature');
      return new Response('Invalid signature', { status: 400 });
    }

    const event = JSON.parse(body);
    console.log('Paystack webhook received:', event.event);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    switch (event.event) {
      case 'charge.success':
        await handleChargeSuccess(supabase, event.data);
        break;
      
      case 'subscription.create':
        await handleSubscriptionCreate(supabase, event.data);
        break;
        
      case 'subscription.disable':
        await handleSubscriptionDisable(supabase, event.data);
        break;
        
      case 'invoice.create':
      case 'invoice.update':
        await handleInvoiceEvent(supabase, event.data);
        break;
        
      default:
        console.log(`Unhandled webhook event: ${event.event}`);
    }

    return new Response('OK', { 
      status: 200, 
      headers: corsHeaders 
    });

  } catch (error) {
    console.error('Webhook processing error:', error);
    return new Response('Error processing webhook', { 
      status: 500, 
      headers: corsHeaders 
    });
  }
});

function verifyPaystackSignature(body: string, signature: string | null): boolean {
  if (!signature) return false;
  
  const secret = Deno.env.get('PAYSTACK_SECRET_KEY');
  if (!secret) return false;

  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-512' },
      false,
      ['sign']
    );
    
    const signatureBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(body));
    const computedSignature = Array.from(new Uint8Array(signatureBuffer))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
    
    return signature === computedSignature;
  } catch (error) {
    console.error('Signature verification error:', error);
    return false;
  }
}

async function handleChargeSuccess(supabase: any, data: any) {
  try {
    console.log('Processing successful charge:', data.reference);

    // Update billing history
    await supabase
      .from('billing_history')
      .update({
        status: 'successful',
        transaction_date: new Date().toISOString(),
        metadata: { paystack_data: data }
      })
      .eq('payment_reference', data.reference);

    // If this is a renewal charge, handle accordingly
    const metadata = data.metadata || {};
    
    if (metadata.renewal_type === 'subscription') {
      await handleSubscriptionRenewalSuccess(supabase, metadata, data);
    } else if (metadata.renewal_type === 'featured_listing') {
      await handleFeaturedListingRenewalSuccess(supabase, metadata, data);
    }

    console.log(`Charge ${data.reference} processed successfully`);
  } catch (error) {
    console.error('Error handling charge success:', error);
  }
}

async function handleSubscriptionRenewalSuccess(supabase: any, metadata: any, data: any) {
  if (!metadata.subscription_id) return;

  try {
    // Reset renewal attempts and update next billing date
    const nextBillingDate = new Date();
    nextBillingDate.setMonth(nextBillingDate.getMonth() + 1);

    await supabase
      .from('provider_subscriptions')
      .update({
        status: 'active',
        renewal_attempts: 0,
        last_renewal_attempt: new Date().toISOString(),
        renewal_failure_reason: null,
        next_billing_date: nextBillingDate.toISOString().split('T')[0]
      })
      .eq('id', metadata.subscription_id);

    console.log(`Subscription ${metadata.subscription_id} renewed via webhook`);
  } catch (error) {
    console.error('Error updating subscription renewal:', error);
  }
}

async function handleFeaturedListingRenewalSuccess(supabase: any, metadata: any, data: any) {
  if (!metadata.listing_id) return;

  try {
    // Get current listing to determine billing cycle
    const { data: listing } = await supabase
      .from('featured_listings')
      .select('featured_duration')
      .eq('id', metadata.listing_id)
      .single();

    if (!listing) return;

    // Calculate next billing and expiry dates
    const billingCycle = listing.featured_duration.includes('day') ? 'daily' 
      : listing.featured_duration.includes('week') ? 'weekly' 
      : 'monthly';
    
    const nextBillingDate = calculateNextBillingDate(billingCycle);
    const expiresAt = new Date(nextBillingDate);

    await supabase
      .from('featured_listings')
      .update({
        is_active: true,
        renewal_attempts: 0,
        last_renewal_attempt: new Date().toISOString(),
        renewal_failure_reason: null,
        next_billing_date: nextBillingDate.toISOString().split('T')[0],
        expires_at: expiresAt.toISOString()
      })
      .eq('id', metadata.listing_id);

    console.log(`Featured listing ${metadata.listing_id} renewed via webhook`);
  } catch (error) {
    console.error('Error updating featured listing renewal:', error);
  }
}

async function handleSubscriptionCreate(supabase: any, data: any) {
  console.log('Subscription created:', data.subscription_code);
  // Handle subscription creation if needed
}

async function handleSubscriptionDisable(supabase: any, data: any) {
  console.log('Subscription disabled:', data.subscription_code);
  
  try {
    // Find and disable subscription
    await supabase
      .from('provider_subscriptions')
      .update({
        status: 'cancelled',
        auto_renew: false
      })
      .eq('payment_method_token', data.authorization?.authorization_code);

  } catch (error) {
    console.error('Error handling subscription disable:', error);
  }
}

async function handleInvoiceEvent(supabase: any, data: any) {
  console.log('Invoice event:', data.status);
  // Handle invoice events if needed for more detailed tracking
}

function calculateNextBillingDate(billingCycle: string): Date {
  const now = new Date();
  
  switch (billingCycle) {
    case 'daily':
      now.setDate(now.getDate() + 1);
      break;
    case 'weekly':
      now.setDate(now.getDate() + 7);
      break;
    case 'monthly':
    default:
      now.setMonth(now.getMonth() + 1);
      break;
  }
  
  return now;
}