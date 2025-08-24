import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PaystackChargeRequest {
  email: string;
  amount: number;
  authorization_code: string;
  reference?: string;
  metadata?: Record<string, any>;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    console.log("Starting auto-renewal processing...");

    // Process subscription renewals
    const { data: subscriptions, error: subError } = await supabase
      .from('provider_subscriptions')
      .select(`
        *,
        subscription_plans(*)
      `)
      .eq('auto_renew', true)
      .eq('status', 'active')
      .lte('next_billing_date', new Date().toISOString().split('T')[0])
      .lt('renewal_attempts', 3);

    if (subError) {
      console.error("Error fetching subscriptions:", subError);
    } else {
      console.log(`Processing ${subscriptions?.length || 0} subscription renewals`);

      for (const subscription of subscriptions || []) {
        await processSubscriptionRenewal(supabase, subscription);
      }
    }

    // Process featured listing renewals
    const { data: featuredListings, error: flError } = await supabase
      .from('featured_listings')
      .select('*')
      .eq('auto_renew', true)
      .eq('is_active', true)
      .lte('next_billing_date', new Date().toISOString().split('T')[0])
      .lt('renewal_attempts', 3);

    if (flError) {
      console.error("Error fetching featured listings:", flError);
    } else {
      console.log(`Processing ${featuredListings?.length || 0} featured listing renewals`);

      for (const listing of featuredListings || []) {
        await processFeaturedListingRenewal(supabase, listing);
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        processed: {
          subscriptions: subscriptions?.length || 0,
          featured_listings: featuredListings?.length || 0
        }
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Auto-renewal processing error:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});

async function processSubscriptionRenewal(supabase: any, subscription: any) {
  try {
    console.log(`Processing subscription renewal for: ${subscription.id}`);

    if (!subscription.payment_method_token) {
      console.log("No payment method token, skipping renewal");
      return;
    }

    // Get user information
    const userId = subscription.provider_type === 'agent' 
      ? subscription.provider_id 
      : await getUserIdFromProvider(supabase, subscription.provider_type, subscription.provider_id);

    if (!userId) {
      console.log("Unable to determine user ID, skipping renewal");
      return;
    }

    const { data: profile } = await supabase.auth.admin.getUserById(userId);
    if (!profile?.user?.email) {
      console.log("No user email found, skipping renewal");
      return;
    }

    // Charge via Paystack
    const chargeResult = await chargePaystackAuthorization({
      email: profile.user.email,
      amount: subscription.subscription_plans.price * 100, // Convert to kobo
      authorization_code: subscription.payment_method_token,
      reference: `SUB_RENEW_${subscription.id}_${Date.now()}`,
      metadata: {
        subscription_id: subscription.id,
        provider_type: subscription.provider_type,
        provider_id: subscription.provider_id,
        renewal_type: 'subscription'
      }
    });

    if (chargeResult.success) {
      // Update subscription
      const nextBillingDate = new Date();
      nextBillingDate.setMonth(nextBillingDate.getMonth() + 1);

      await supabase
        .from('provider_subscriptions')
        .update({
          next_billing_date: nextBillingDate.toISOString().split('T')[0],
          renewal_attempts: 0,
          last_renewal_attempt: new Date().toISOString(),
          renewal_failure_reason: null
        })
        .eq('id', subscription.id);

      // Create billing history record
      await supabase
        .from('billing_history')
        .insert({
          user_id: userId,
          provider_type: subscription.provider_type,
          provider_id: subscription.provider_id,
          billing_type: 'subscription',
          reference_id: subscription.id,
          amount: subscription.subscription_plans.price,
          payment_provider: 'paystack',
          payment_reference: chargeResult.reference,
          authorization_code: subscription.payment_method_token,
          billing_cycle: 'monthly',
          status: 'successful',
          next_billing_date: nextBillingDate.toISOString().split('T')[0]
        });

      // Create success notification
      await createNotification(supabase, {
        user_id: userId,
        provider_type: subscription.provider_type,
        provider_id: subscription.provider_id,
        notification_type: 'renewal_success',
        reference_type: 'subscription',
        reference_id: subscription.id,
        title: 'Subscription Renewed Successfully',
        message: `Your ${subscription.subscription_plans.plan_name} has been renewed successfully. Next billing date: ${nextBillingDate.toDateString()}. Amount: ₦${subscription.subscription_plans.price.toLocaleString()}`,
        scheduled_for: new Date().toISOString(),
        metadata: {
          plan_name: subscription.subscription_plans.plan_name,
          amount: subscription.subscription_plans.price,
          next_billing_date: nextBillingDate.toISOString().split('T')[0]
        }
      });

      console.log(`Subscription ${subscription.id} renewed successfully`);
    } else {
      // Handle failed renewal
      const attempts = subscription.renewal_attempts + 1;
      
      await supabase
        .from('provider_subscriptions')
        .update({
          renewal_attempts: attempts,
          last_renewal_attempt: new Date().toISOString(),
          renewal_failure_reason: chargeResult.message,
          status: attempts >= 3 ? 'suspended' : 'active'
        })
        .eq('id', subscription.id);

      // Create billing history record
      await supabase
        .from('billing_history')
        .insert({
          user_id: userId,
          provider_type: subscription.provider_type,
          provider_id: subscription.provider_id,
          billing_type: 'subscription',
          reference_id: subscription.id,
          amount: subscription.subscription_plans.price,
          payment_provider: 'paystack',
          payment_reference: chargeResult.reference || `FAILED_${Date.now()}`,
          authorization_code: subscription.payment_method_token,
          billing_cycle: 'monthly',
          status: 'failed',
          failure_reason: chargeResult.message
        });

      // Create failure notification
      await createNotification(supabase, {
        user_id: userId,
        provider_type: subscription.provider_type,
        provider_id: subscription.provider_id,
        notification_type: 'renewal_failed',
        reference_type: 'subscription',
        reference_id: subscription.id,
        title: attempts >= 3 ? 'Subscription Suspended' : 'Renewal Payment Failed',
        message: attempts >= 3 
          ? `Your ${subscription.subscription_plans.plan_name} has been suspended due to multiple failed payment attempts. Please update your payment method.`
          : `Your renewal payment failed. Attempt ${attempts}/3. Please update your payment method. Reason: ${chargeResult.message}`,
        scheduled_for: new Date().toISOString(),
        metadata: {
          plan_name: subscription.subscription_plans.plan_name,
          attempts: attempts,
          failure_reason: chargeResult.message
        }
      });

      console.log(`Subscription ${subscription.id} renewal failed: ${chargeResult.message}`);
    }

  } catch (error) {
    console.error(`Error processing subscription ${subscription.id}:`, error);
  }
}

async function processFeaturedListingRenewal(supabase: any, listing: any) {
  try {
    console.log(`Processing featured listing renewal for: ${listing.id}`);

    if (!listing.payment_method_token) {
      console.log("No payment method token, skipping renewal");
      return;
    }

    // Get user information
    const userId = listing.provider_type === 'agent' 
      ? listing.provider_id 
      : await getUserIdFromProvider(supabase, listing.provider_type, listing.provider_id);

    if (!userId) {
      console.log("Unable to determine user ID, skipping renewal");
      return;
    }

    const { data: profile } = await supabase.auth.admin.getUserById(userId);
    if (!profile?.user?.email) {
      console.log("No user email found, skipping renewal");
      return;
    }

    // Determine billing cycle from duration
    const billingCycle = listing.featured_duration.includes('day') ? 'daily' 
      : listing.featured_duration.includes('week') ? 'weekly' 
      : 'monthly';

    // Charge via Paystack
    const chargeResult = await chargePaystackAuthorization({
      email: profile.user.email,
      amount: listing.price_paid * 100, // Convert to kobo
      authorization_code: listing.payment_method_token,
      reference: `FEAT_RENEW_${listing.id}_${Date.now()}`,
      metadata: {
        listing_id: listing.id,
        provider_type: listing.provider_type,
        provider_id: listing.provider_id,
        renewal_type: 'featured_listing'
      }
    });

    if (chargeResult.success) {
      // Calculate next billing date based on duration
      const nextBillingDate = calculateNextBillingDate(billingCycle);
      const expiresAt = new Date(nextBillingDate);

      await supabase
        .from('featured_listings')
        .update({
          next_billing_date: nextBillingDate.toISOString().split('T')[0],
          expires_at: expiresAt.toISOString(),
          renewal_attempts: 0,
          last_renewal_attempt: new Date().toISOString(),
          renewal_failure_reason: null
        })
        .eq('id', listing.id);

      // Create billing history record
      await supabase
        .from('billing_history')
        .insert({
          user_id: userId,
          provider_type: listing.provider_type,
          provider_id: listing.provider_id,
          billing_type: 'featured_listing',
          reference_id: listing.id,
          amount: listing.price_paid,
          payment_provider: 'paystack',
          payment_reference: chargeResult.reference,
          authorization_code: listing.payment_method_token,
          billing_cycle: billingCycle,
          status: 'successful',
          next_billing_date: nextBillingDate.toISOString().split('T')[0]
        });

      // Create success notification
      await createNotification(supabase, {
        user_id: userId,
        provider_type: listing.provider_type,
        provider_id: listing.provider_id,
        notification_type: 'renewal_success',
        reference_type: 'featured_listing',
        reference_id: listing.id,
        title: 'Featured Listing Renewed',
        message: `Your featured listing has been renewed successfully. Next renewal: ${nextBillingDate.toDateString()}. Amount: ₦${listing.price_paid.toLocaleString()}`,
        scheduled_for: new Date().toISOString(),
        metadata: {
          listing_type: listing.listing_type,
          amount: listing.price_paid,
          next_billing_date: nextBillingDate.toISOString().split('T')[0]
        }
      });

      console.log(`Featured listing ${listing.id} renewed successfully`);
    } else {
      // Handle failed renewal
      const attempts = listing.renewal_attempts + 1;
      
      const updateData: any = {
        renewal_attempts: attempts,
        last_renewal_attempt: new Date().toISOString(),
        renewal_failure_reason: chargeResult.message
      };

      if (attempts >= 3) {
        updateData.is_active = false;
        updateData.auto_renew = false;
      }

      await supabase
        .from('featured_listings')
        .update(updateData)
        .eq('id', listing.id);

      // Create failure notification
      await createNotification(supabase, {
        user_id: userId,
        provider_type: listing.provider_type,
        provider_id: listing.provider_id,
        notification_type: 'renewal_failed',
        reference_type: 'featured_listing',
        reference_id: listing.id,
        title: attempts >= 3 ? 'Featured Listing Deactivated' : 'Featured Listing Renewal Failed',
        message: attempts >= 3 
          ? `Your featured listing has been deactivated due to multiple failed payment attempts. Please update your payment method to reactivate.`
          : `Your featured listing renewal failed. Attempt ${attempts}/3. Please update your payment method. Reason: ${chargeResult.message}`,
        scheduled_for: new Date().toISOString(),
        metadata: {
          listing_type: listing.listing_type,
          attempts: attempts,
          failure_reason: chargeResult.message
        }
      });

      console.log(`Featured listing ${listing.id} renewal failed: ${chargeResult.message}`);
    }

  } catch (error) {
    console.error(`Error processing featured listing ${listing.id}:`, error);
  }
}

async function chargePaystackAuthorization(data: PaystackChargeRequest) {
  try {
    const response = await fetch('https://api.paystack.co/transaction/charge_authorization', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('PAYSTACK_SECRET_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();
    
    return {
      success: result.status === true && result.data?.status === 'success',
      reference: result.data?.reference,
      message: result.message || 'Unknown error',
      data: result.data
    };
  } catch (error) {
    console.error('Paystack charge error:', error);
    return {
      success: false,
      message: error.message,
      reference: null
    };
  }
}

async function getUserIdFromProvider(supabase: any, providerType: string, providerId: string) {
  try {
    let table = '';
    switch (providerType) {
      case 'developer': table = 'developers'; break;
      case 'vendor': table = 'vendors'; break;
      case 'logistics': table = 'logistics_providers'; break;
      case 'handyman': table = 'services'; break;
      default: return null;
    }

    const { data } = await supabase
      .from(table)
      .select('user_id')
      .eq('id', providerId)
      .single();

    return data?.user_id;
  } catch (error) {
    console.error('Error getting user ID:', error);
    return null;
  }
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

async function createNotification(supabase: any, notification: any) {
  try {
    await supabase
      .from('subscription_notifications')
      .insert(notification);
  } catch (error) {
    console.error('Error creating notification:', error);
  }
}