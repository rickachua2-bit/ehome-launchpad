import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SearchRequest {
  pickup_address?: string;
  delivery_address?: string;
  vehicle_type?: string;
  estimated_weight?: number;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body: SearchRequest = await req.json().catch(() => ({}));

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Fetch local providers with available vehicles
    const { data: providers, error: providersError } = await supabase
      .from("logistics_providers")
      .select("id, company_name, rating, total_reviews, is_verified, service_areas")
      .eq("is_active", true);

    if (providersError) throw providersError;

    const { data: vehicles, error: vehiclesError } = await supabase
      .from("vehicles")
      .select("id, provider_id, vehicle_type, capacity_weight_kg, base_price, price_per_km, fuel_surcharge, is_available")
      .eq("is_available", true);

    if (vehiclesError) throw vehiclesError;

    const localResults = (providers || []).map((p) => ({
      id: p.id,
      name: p.company_name,
      provider_type: "local",
      rating: p.rating,
      total_reviews: p.total_reviews,
      is_verified: p.is_verified,
      service_areas: p.service_areas,
      vehicles: (vehicles || []).filter((v) => v.provider_id === p.id),
    }));

    // Placeholder for API providers - will activate when API keys are configured
    const apiResults: any[] = [];

    return new Response(
      JSON.stringify({
        success: true,
        providers: [...localResults, ...apiResults],
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error: any) {
    console.error("logistics-search error:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
