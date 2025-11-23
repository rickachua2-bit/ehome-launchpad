import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.0';
import { corsHeaders } from '../_shared/cors.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
    
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Missing authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    
    if (userError || !user) {
      throw new Error('Unauthorized');
    }

    const url = new URL(req.url);
    const addonType = url.searchParams.get('addon_type');

    if (!addonType) {
      throw new Error('Missing addon_type parameter');
    }

    // Get user's active subscription for this addon type
    const { data: subscription } = await supabase
      .from('user_addon_subscriptions')
      .select('*, addon:addon_catalog(*)')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .filter('addon.addon_type', 'eq', addonType)
      .gt('expires_at', new Date().toISOString())
      .maybeSingle();

    if (!subscription) {
      return new Response(
        JSON.stringify({
          hasAccess: false,
          message: 'No active subscription found for this addon'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get usage stats for current month
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const { data: usage } = await supabase
      .from('addon_usage_tracking')
      .select('usage_count')
      .eq('subscription_id', subscription.id)
      .gte('usage_date', monthStart.toISOString())
      .single();

    const usageThisMonth = usage?.usage_count || 0;
    const usageLimit = subscription.addon.usage_limits?.tours_per_month || -1;

    return new Response(
      JSON.stringify({
        hasAccess: true,
        subscription: {
          id: subscription.id,
          addonName: subscription.addon.name,
          status: subscription.status,
          expiresAt: subscription.expires_at,
          usageThisMonth,
          usageLimit,
          unlimited: usageLimit === -1
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in check-addon-access:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
