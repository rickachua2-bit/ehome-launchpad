import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") as string;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY") as string;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { propertyId, userId, userMessage, conversationHistory } = await req.json();

    console.log("SmartNegotiator request:", { propertyId, userId });

    // Validate required fields
    if (!propertyId || !userMessage) {
      return new Response(
        JSON.stringify({ error: "Property ID and message are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch property details
    const { data: property, error: propertyError } = await supabase
      .from("properties")
      .select("*, agents(*)")
      .eq("id", propertyId)
      .maybeSingle();

    if (propertyError) {
      console.error("Error fetching property:", propertyError);
      return new Response(
        JSON.stringify({ error: "Failed to fetch property details" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!property) {
      return new Response(
        JSON.stringify({ error: "Property not found. Please select a valid property." }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch similar properties for market analysis
    const { data: similarProperties } = await supabase
      .from("properties")
      .select("price, location, property_type, bedrooms")
      .eq("property_type", property.property_type)
      .eq("location", property.location)
      .limit(10);

    const avgPrice = similarProperties?.reduce((sum, p) => sum + (p.price || 0), 0) / (similarProperties?.length || 1);

    // Build context for AI
    const messages = [
      {
        role: "system",
        content: `You are SmartNegotiator AI, an expert in Nigerian real estate negotiations. You understand:
- Nigerian negotiation culture and etiquette
- Market dynamics in different Nigerian cities
- Fair pricing strategies
- Cultural communication nuances
- How to bridge buyer and seller expectations

Property Details:
- Type: ${property.property_type}
- Location: ${property.location}
- Listed Price: ₦${property.price?.toLocaleString()}
- Bedrooms: ${property.bedrooms || 'N/A'}
- Agent: ${property.agents?.name || 'Unknown'}
- Market Average (similar properties): ₦${avgPrice.toLocaleString()}

Your role:
1. Provide fair, data-driven negotiation advice
2. Suggest reasonable offers based on market data
3. Help craft culturally appropriate negotiation messages
4. Identify red flags in deals
5. Guide users through the negotiation process

Be respectful, professional, and balanced - serve both buyers and sellers fairly.`
      },
      ...(conversationHistory || []),
      {
        role: "user",
        content: userMessage
      }
    ];

    // Stream response from AI
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages,
        stream: true,
      }),
    });

    if (aiResponse.status === 429) {
      return new Response(
        JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (aiResponse.status === 402) {
      return new Response(
        JSON.stringify({ error: "AI credits exhausted. Please contact support." }),
        { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!aiResponse.ok) {
      console.error("AI gateway error:", aiResponse.status);
      return new Response(
        JSON.stringify({ error: "AI negotiation failed" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Log negotiation interaction
    await supabase.from("negotiation_logs").insert({
      property_id: propertyId,
      user_id: userId,
      message: userMessage,
      created_at: new Date().toISOString(),
    });

    // Return stream
    return new Response(aiResponse.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error: any) {
    console.error("SmartNegotiator error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
