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

    const { 
      listingId, 
      listingType, 
      providerId, 
      providerType, 
      duration, 
      paymentMethod 
    } = await req.json();

    console.log("Processing featured listing payment:", { 
      listingId, listingType, providerId, providerType, duration 
    });

    // Get pricing for this listing type and duration
    const { data: pricing, error: pricingError } = await supabase
      .from('featured_pricing')
      .select('*')
      .eq('listing_type', listingType)
      .eq('duration_type', duration)
      .eq('is_active', true)
      .single();

    if (pricingError || !pricing) {
      throw new Error('Pricing not found for this listing type and duration');
    }

    // Calculate expiration date
    const now = new Date();
    const expiresAt = new Date(now);
    
    switch (duration) {
      case 'daily':
        expiresAt.setDate(now.getDate() + 1);
        break;
      case 'weekly':
        expiresAt.setDate(now.getDate() + 7);
        break;
      case 'monthly':
        expiresAt.setMonth(now.getMonth() + 1);
        break;
    }

    // Create featured listing record
    const { data: featuredListing, error: featuredError } = await supabase
      .from('featured_listings')
      .insert({
        listing_id: listingId,
        listing_type: listingType,
        provider_id: providerId,
        provider_type: providerType,
        featured_duration: duration,
        price_paid: pricing.price,
        expires_at: expiresAt.toISOString(),
        payment_reference: `FEA${Date.now()}`,
        is_active: true
      })
      .select()
      .single();

    if (featuredError) {
      throw new Error(featuredError.message);
    }

    // Update the listing's featured status in its respective table
    let updateError;
    switch (listingType) {
      case 'property':
        ({ error: updateError } = await supabase
          .from('properties')
          .update({ 
            is_featured: true, 
            featured_until: expiresAt.toISOString() 
          })
          .eq('id', listingId));
        break;
      case 'service':
        ({ error: updateError } = await supabase
          .from('services')
          .update({ 
            is_featured: true, 
            featured_until: expiresAt.toISOString() 
          })
          .eq('id', listingId));
        break;
      case 'product':
        ({ error: updateError } = await supabase
          .from('products')
          .update({ 
            is_featured: true, 
            featured_until: expiresAt.toISOString() 
          })
          .eq('id', listingId));
        break;
    }

    if (updateError) {
      console.error('Error updating listing featured status:', updateError);
    }

    console.log("Featured listing created successfully:", featuredListing.id);

    return new Response(
      JSON.stringify({ 
        success: true, 
        featuredListing: featuredListing,
        message: `Listing featured successfully for ${duration} duration`
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Featured listing payment error:", error);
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