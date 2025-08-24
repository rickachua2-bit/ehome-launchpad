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

    console.log("Running subscription expiry notifications check...");

    // Get subscriptions expiring in 7 days
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

    const { data: expiringSubscriptions, error: subError } = await supabase
      .from('provider_subscriptions')
      .select(`
        *,
        subscription_plans (plan_name, plan_type)
      `)
      .eq('status', 'active')
      .gte('expires_at', new Date().toISOString())
      .lte('expires_at', sevenDaysFromNow.toISOString());

    if (subError) {
      throw new Error(subError.message);
    }

    // Get featured listings expiring in 2 days
    const twoDaysFromNow = new Date();
    twoDaysFromNow.setDate(twoDaysFromNow.getDate() + 2);

    const { data: expiringFeatured, error: featuredError } = await supabase
      .from('featured_listings')
      .select('*')
      .eq('is_active', true)
      .gte('expires_at', new Date().toISOString())
      .lte('expires_at', twoDaysFromNow.toISOString());

    if (featuredError) {
      throw new Error(featuredError.message);
    }

    let notificationsSent = 0;

    // Send subscription renewal reminders
    for (const subscription of expiringSubscriptions || []) {
      const daysRemaining = Math.ceil(
        (new Date(subscription.expires_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
      );

      const message = `Your ${subscription.subscription_plans?.plan_name} subscription expires in ${daysRemaining} day${daysRemaining > 1 ? 's' : ''}. Renew now to avoid service interruption.`;

      // Create notification record
      await supabase.from('contract_notifications').insert({
        user_id: subscription.provider_id,
        contract_id: subscription.id,
        contract_type: 'subscription',
        notification_type: 'subscription_expiry_reminder',
        title: 'Subscription Expiring Soon',
        message: message,
        scheduled_for: new Date().toISOString(),
        metadata: {
          days_remaining: daysRemaining,
          plan_type: subscription.subscription_plans?.plan_type,
          provider_type: subscription.provider_type
        }
      });

      notificationsSent++;
    }

    // Send featured listing renewal reminders
    for (const featured of expiringFeatured || []) {
      const hoursRemaining = Math.ceil(
        (new Date(featured.expires_at).getTime() - new Date().getTime()) / (1000 * 60 * 60)
      );

      const message = `Your featured ${featured.listing_type} listing expires in ${hoursRemaining} hours. Extend the feature period to maintain premium visibility.`;

      // Create notification record
      await supabase.from('contract_notifications').insert({
        user_id: featured.provider_id,
        contract_id: featured.id,
        contract_type: 'featured_listing',
        notification_type: 'featured_expiry_reminder',
        title: 'Featured Listing Expiring',
        message: message,
        scheduled_for: new Date().toISOString(),
        metadata: {
          hours_remaining: hoursRemaining,
          listing_type: featured.listing_type,
          provider_type: featured.provider_type,
          listing_id: featured.listing_id
        }
      });

      notificationsSent++;
    }

    // Clean up expired subscriptions
    const { data: expiredSubs } = await supabase
      .from('provider_subscriptions')
      .update({ status: 'expired' })
      .eq('status', 'active')
      .lt('expires_at', new Date().toISOString())
      .select('count');

    // Clean up expired featured listings
    const { data: expiredFeatured } = await supabase
      .from('featured_listings')
      .update({ is_active: false })
      .eq('is_active', true)
      .lt('expires_at', new Date().toISOString())
      .select('count');

    // Update listings to remove featured status
    await supabase.rpc('update_expired_featured_listings');

    console.log(`Notifications sent: ${notificationsSent}`);
    console.log(`Expired subscriptions cleaned: ${expiredSubs?.length || 0}`);
    console.log(`Expired featured listings cleaned: ${expiredFeatured?.length || 0}`);

    return new Response(
      JSON.stringify({ 
        success: true,
        notificationsSent,
        expiredSubscriptions: expiredSubs?.length || 0,
        expiredFeaturedListings: expiredFeatured?.length || 0
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Notification processing error:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});