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
    const { documentType, documentData, propertyId, userId } = await req.json();

    console.log("TrustGuard verification request:", { documentType, propertyId, userId });

    // Call Lovable AI to analyze the document
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: `You are TrustGuard AI, an expert in Nigerian property document verification. Analyze property documents for authenticity, focusing on:
- Certificate of Occupancy (C of O) validation
- Survey plans authenticity
- Deed of Assignment verification
- Governor's consent checks
- Land use compliance
- Common fraud patterns in Nigerian real estate

Provide a detailed analysis with:
1. Verification score (0-100)
2. Risk level (low/medium/high)
3. Specific concerns or red flags
4. Recommendations
5. Whether the document appears authentic`
          },
          {
            role: "user",
            content: `Analyze this ${documentType} document: ${documentData}`
          }
        ],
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
        JSON.stringify({ error: "AI verification failed" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const aiResult = await aiResponse.json();
    const analysisText = aiResult.choices[0].message.content;

    // Extract verification score and risk level using structured output
    const structuredResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: "Extract structured data from the verification analysis."
          },
          {
            role: "user",
            content: `Extract from this analysis: ${analysisText}`
          }
        ],
        tools: [{
          type: "function",
          function: {
            name: "extract_verification_data",
            description: "Extract verification score, risk level, and authenticity from analysis",
            parameters: {
              type: "object",
              properties: {
                score: { type: "number", minimum: 0, maximum: 100 },
                riskLevel: { type: "string", enum: ["low", "medium", "high"] },
                isAuthentic: { type: "boolean" },
                concerns: { type: "array", items: { type: "string" } },
                recommendations: { type: "array", items: { type: "string" } }
              },
              required: ["score", "riskLevel", "isAuthentic"],
              additionalProperties: false
            }
          }
        }],
        tool_choice: { type: "function", function: { name: "extract_verification_data" } }
      }),
    });

    const structuredResult = await structuredResponse.json();
    const verificationData = JSON.parse(
      structuredResult.choices[0].message.tool_calls[0].function.arguments
    );

    // Store verification result in database
    const { data: verification, error: dbError } = await supabase
      .from("property_verifications")
      .insert({
        property_id: propertyId,
        user_id: userId,
        document_type: documentType,
        verification_score: verificationData.score,
        risk_level: verificationData.riskLevel,
        is_verified: verificationData.isAuthentic && verificationData.score >= 70,
        ai_analysis: analysisText,
        concerns: verificationData.concerns || [],
        recommendations: verificationData.recommendations || [],
        verified_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (dbError) {
      console.error("Database error:", dbError);
      return new Response(
        JSON.stringify({ error: "Failed to store verification result" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Update property with verification status if score is high
    if (verificationData.isAuthentic && verificationData.score >= 70) {
      await supabase
        .from("properties")
        .update({ 
          is_ai_verified: true,
          verification_score: verificationData.score 
        })
        .eq("id", propertyId);
    }

    console.log("Verification completed successfully:", verification.id);

    return new Response(
      JSON.stringify({
        success: true,
        verification: {
          id: verification.id,
          score: verificationData.score,
          riskLevel: verificationData.riskLevel,
          isVerified: verification.is_verified,
          analysis: analysisText,
          concerns: verificationData.concerns,
          recommendations: verificationData.recommendations,
        },
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("TrustGuard error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
