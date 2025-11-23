import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.0';
import { corsHeaders } from '../_shared/cors.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

interface SubscribeRequest {
  addonId: string;
  paymentReference?: string;
}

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
    
    // Try to get user from Supabase auth first
    let userId: string | null = null;
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    
    if (user) {
      userId = user.id;
    } else {
      // If Supabase auth fails, try to decode as custom auth JWT
      try {
        const payload = token.split('.')[1];
        const decoded = JSON.parse(atob(payload));
        userId = decoded.userId || decoded.sub || decoded.id;
      } catch (e) {
        throw new Error('Invalid authentication token');
      }
    }
    
    if (!userId) {
      throw new Error('Unauthorized');
    }

    const { addonId, paymentReference }: SubscribeRequest = await req.json();

    if (!addonId) {
      throw new Error('Missing addon ID');
    }

    // Get addon details
    const { data: addon, error: addonError } = await supabase
      .from('addon_catalog')
      .select('*')
      .eq('id', addonId)
      .eq('is_active', true)
      .single();

    if (addonError || !addon) {
      throw new Error('Addon not found or inactive');
    }

    // Check if user already has this addon
    const { data: existing } = await supabase
      .from('user_addon_subscriptions')
      .select('*')
      .eq('user_id', userId)
      .eq('addon_id', addonId)
      .eq('status', 'active')
      .maybeSingle();

    if (existing) {
      throw new Error('You already have an active subscription to this addon');
    }

    // Get user profile to determine type
    const { data: profile } = await supabase
      .from('profiles')
      .select('primary_role')
      .eq('user_id', userId)
      .single();

    const userType = profile?.primary_role === 'developer' ? 'developer' : 'agent';
    const monthlyAmount = userType === 'developer' 
      ? addon.monthly_price_developer 
      : addon.monthly_price_agent;

    // Calculate expiry date (30 days from now)
    const startDate = new Date();
    const expiryDate = new Date(startDate);
    expiryDate.setDate(expiryDate.getDate() + 30);

    // Create subscription
    const { data: subscription, error: subscriptionError } = await supabase
      .from('user_addon_subscriptions')
      .insert({
        user_id: userId,
        user_type: userType,
        addon_id: addonId,
        status: paymentReference ? 'active' : 'pending',
        started_at: startDate.toISOString(),
        expires_at: expiryDate.toISOString(),
        monthly_amount: monthlyAmount,
        auto_renewal: true,
        payment_reference: paymentReference || null,
      })
      .select('*, addon:addon_catalog(*)')
      .single();

    if (subscriptionError) {
      console.error('Error creating subscription:', subscriptionError);
      throw subscriptionError;
    }

    console.log(`Created addon subscription for user ${userId}, addon ${addon.name}`);

    // TODO: Send confirmation email notification

    return new Response(
      JSON.stringify({
        success: true,
        subscription: {
          id: subscription.id,
          addonName: subscription.addon.name,
          status: subscription.status,
          monthlyAmount: subscription.monthly_amount,
          expiresAt: subscription.expires_at,
          autoRenewal: subscription.auto_renewal,
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in subscribe-addon:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
