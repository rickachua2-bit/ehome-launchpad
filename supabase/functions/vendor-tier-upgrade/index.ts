import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface UpgradeRequest {
  requested_tier: 'tier_2_verified' | 'tier_3_trusted';
  documents?: {
    cac_document?: string;
    business_permit?: string;
    identity_document?: string;
    tax_id?: string;
    bank_statement?: string;
    utility_bill?: string;
  };
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    // Get user from auth header
    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);

    if (authError || !user) {
      throw new Error("Unauthorized");
    }

    const { requested_tier, documents }: UpgradeRequest = await req.json();

    // Get vendor data
    const { data: vendor, error: vendorError } = await supabaseClient
      .from('vendors')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (vendorError || !vendor) {
      throw new Error('Vendor profile not found');
    }

    // Validate upgrade path
    const currentTier = vendor.tier;
    const validUpgrades = {
      'tier_1_basic': ['tier_2_verified'],
      'tier_2_verified': ['tier_3_trusted']
    };

    if (!validUpgrades[currentTier]?.includes(requested_tier)) {
      throw new Error('Invalid tier upgrade path');
    }

    // Check for existing pending requests
    const { data: existingRequest } = await supabaseClient
      .from('vendor_tier_upgrade_requests')
      .select('*')
      .eq('vendor_id', vendor.id)
      .eq('status', 'pending')
      .maybeSingle();

    if (existingRequest) {
      throw new Error('You already have a pending upgrade request');
    }

    // Set upgrade fees (no longer charged - upgrades are free!)
    const upgradeFees = {
      'tier_2_verified': 0, // Free upgrade via KYC
      'tier_3_trusted': 0   // Free upgrade via KYC
    };

    // Validate required documents based on tier
    const requiredDocs = {
      'tier_2_verified': ['identity_document'], // Government ID required
      'tier_3_trusted': ['cac_document', 'business_permit'] // Business docs required
    };

    const missingDocs = requiredDocs[requested_tier].filter(
      doc => !documents?.[doc as keyof typeof documents]
    );

    if (missingDocs.length > 0) {
      throw new Error(`Missing required documents: ${missingDocs.join(', ')}`);
    }

    // Create upgrade request
    const { data: upgradeRequest, error: requestError } = await supabaseClient
      .from('vendor_tier_upgrade_requests')
      .insert({
        vendor_id: vendor.id,
        current_tier: currentTier,
        requested_tier,
        documents_uploaded: documents || {},
        payment_amount: 0, // No payment required
        status: 'pending'
      })
      .select()
      .single();

    if (requestError) {
      throw requestError;
    }

    // Auto-approve Tier 2 if Government ID is provided
    const autoApprove = requested_tier === 'tier_2_verified' && 
      documents?.identity_document;

    if (autoApprove) {
      // Auto-upgrade to Tier 2
      const { error: updateError } = await supabaseClient
        .from('vendors')
        .update({ 
          tier: requested_tier,
          updated_at: new Date().toISOString()
        })
        .eq('id', vendor.id);

      if (!updateError) {
        // Update request status
        await supabaseClient
          .from('vendor_tier_upgrade_requests')
          .update({ 
            status: 'approved',
            processed_at: new Date().toISOString()
          })
          .eq('id', upgradeRequest.id);
      }
    }

    // Send welcome email for tier upgrade
    try {
      await supabaseClient.functions.invoke('vendor-tier-notification', {
        body: { 
          vendorId: vendor.id, 
          newTier: requested_tier,
          autoApproved: autoApprove
        }
      });
    } catch (emailError) {
      console.error('Failed to send upgrade notification email:', emailError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        request_id: upgradeRequest.id,
        status: autoApprove ? 'approved' : 'pending',
        message: autoApprove 
          ? `Congratulations! You've been upgraded to ${requested_tier.replace('_', ' ').replace('tier', 'Tier')} via KYC verification`
          : 'Your KYC verification request has been submitted for admin review',
        payment_required: false, // No payment ever required
        payment_amount: 0
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );

  } catch (error: any) {
    console.error("Error in vendor-tier-upgrade function:", error);
    return new Response(
      JSON.stringify({ 
        error: error.message || "An error occurred during KYC verification"
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      }
    );
  }
});