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
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    console.log("Starting renewal reminder scheduling...");

    // Schedule reminders for subscriptions (3 days before renewal)
    const { data: subscriptions, error: subError } = await supabase
      .from('provider_subscriptions')
      .select(`
        *,
        subscription_plans(*)
      `)
      .eq('auto_renew', true)
      .eq('status', 'active')
      .not('next_billing_date', 'is', null);

    if (subError) {
      console.error("Error fetching subscriptions:", subError);
    } else {
      console.log(`Processing ${subscriptions?.length || 0} subscriptions for reminders`);

      for (const subscription of subscriptions || []) {
        const nextBillingDate = new Date(subscription.next_billing_date);
        const now = new Date();
        const threeDaysFromNow = new Date();
        threeDaysFromNow.setDate(now.getDate() + 3);

        // Check if billing is in 3 days
        const daysDiff = Math.ceil((nextBillingDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysDiff === 3) {
          // Get user ID
          let userId = subscription.provider_id;
          if (subscription.provider_type !== 'agent') {
            const { data: providerData } = await getUserFromProvider(supabase, subscription.provider_type, subscription.provider_id);
            userId = providerData?.user_id;
          }

          if (userId) {
            // Check if reminder already exists
            const { data: existingReminder } = await supabase
              .from('subscription_notifications')
              .select('id')
              .eq('user_id', userId)
              .eq('reference_id', subscription.id)
              .eq('notification_type', 'renewal_reminder')
              .gte('created_at', now.toISOString().split('T')[0])
              .single();

            if (!existingReminder) {
              // Create reminder notification
              await supabase
                .from('subscription_notifications')
                .insert({
                  user_id: userId,
                  provider_type: subscription.provider_type,
                  provider_id: subscription.provider_id,
                  notification_type: 'renewal_reminder',
                  reference_type: 'subscription',
                  reference_id: subscription.id,
                  title: 'Subscription Renewal Reminder',
                  message: `Your ${subscription.subscription_plans?.plan_name} will renew on ${nextBillingDate.toDateString()}. Amount: ₦${subscription.subscription_plans?.price?.toLocaleString()}. Cancel anytime in your dashboard.`,
                  scheduled_for: now.toISOString(),
                  metadata: {
                    plan_name: subscription.subscription_plans?.plan_name,
                    amount: subscription.subscription_plans?.price,
                    renewal_date: subscription.next_billing_date
                  }
                });

              console.log(`Reminder scheduled for subscription ${subscription.id}`);
            }
          }
        }
      }
    }

    // Schedule reminders for featured listings (1 day before renewal)
    const { data: featuredListings, error: flError } = await supabase
      .from('featured_listings')
      .select('*')
      .eq('auto_renew', true)
      .eq('is_active', true)
      .not('next_billing_date', 'is', null);

    if (flError) {
      console.error("Error fetching featured listings:", flError);
    } else {
      console.log(`Processing ${featuredListings?.length || 0} featured listings for reminders`);

      for (const listing of featuredListings || []) {
        const nextBillingDate = new Date(listing.next_billing_date);
        const now = new Date();

        // Check if billing is tomorrow
        const daysDiff = Math.ceil((nextBillingDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysDiff === 1) {
          // Get user ID
          let userId = listing.provider_id;
          if (listing.provider_type !== 'agent') {
            const { data: providerData } = await getUserFromProvider(supabase, listing.provider_type, listing.provider_id);
            userId = providerData?.user_id;
          }

          if (userId) {
            // Check if reminder already exists
            const { data: existingReminder } = await supabase
              .from('subscription_notifications')
              .select('id')
              .eq('user_id', userId)
              .eq('reference_id', listing.id)
              .eq('notification_type', 'renewal_reminder')
              .gte('created_at', now.toISOString().split('T')[0])
              .single();

            if (!existingReminder) {
              // Create reminder notification
              await supabase
                .from('subscription_notifications')
                .insert({
                  user_id: userId,
                  provider_type: listing.provider_type,
                  provider_id: listing.provider_id,
                  notification_type: 'renewal_reminder',
                  reference_type: 'featured_listing',
                  reference_id: listing.id,
                  title: 'Featured Listing Renewal Reminder',
                  message: `Your featured ${listing.listing_type} will renew tomorrow. Amount: ₦${listing.price_paid?.toLocaleString()}. Cancel anytime in your dashboard.`,
                  scheduled_for: now.toISOString(),
                  metadata: {
                    listing_type: listing.listing_type,
                    amount: listing.price_paid,
                    renewal_date: listing.next_billing_date
                  }
                });

              console.log(`Reminder scheduled for featured listing ${listing.id}`);
            }
          }
        }
      }
    }

    // Also trigger the auto-renewal processor
    await supabase.functions.invoke('auto-renewal-processor');

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Renewal reminders scheduled successfully'
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Reminder scheduling error:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});

async function getUserFromProvider(supabase: any, providerType: string, providerId: string) {
  try {
    let table = '';
    switch (providerType) {
      case 'developer': table = 'developers'; break;
      case 'vendor': table = 'vendors'; break;
      case 'logistics': table = 'logistics_providers'; break;
      case 'handyman': table = 'services'; break;
      default: return null;
    }

    return await supabase
      .from(table)
      .select('user_id')
      .eq('id', providerId)
      .single();
  } catch (error) {
    console.error('Error getting user from provider:', error);
    return null;
  }
}