import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, userContext } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get user's insurance context if userId provided
    let contextualInfo = '';
    if (userContext?.userId) {
      const { data: policies } = await supabase
        .from('user_insurance_policies')
        .select('*, plan:insurance_plans(*)')
        .eq('user_id', userContext.userId)
        .eq('status', 'active');

      const { data: claims } = await supabase
        .from('insurance_claims')
        .select('*')
        .eq('user_id', userContext.userId)
        .order('created_at', { ascending: false })
        .limit(5);

      if (policies && policies.length > 0) {
        contextualInfo += `\n\nUser's Active Policies:\n${policies.map(p => 
          `- ${p.plan.name}: Coverage ₦${p.coverage_amount.toLocaleString()}, Premium ₦${p.premium_amount.toLocaleString()}/${p.payment_frequency}`
        ).join('\n')}`;
      }

      if (claims && claims.length > 0) {
        contextualInfo += `\n\nRecent Claims:\n${claims.map(c => 
          `- Claim #${c.claim_number}: ${c.incident_type} - Status: ${c.status}`
        ).join('\n')}`;
      }
    }

    const systemPrompt = `You are an expert Nigerian insurance advisor with deep knowledge of:
- Nigerian insurance regulations and NAICOM guidelines
- Home, renters, auto, health, life, and business insurance
- Claims processing and dispute resolution
- Premium calculation and risk assessment
- Insurance bundling and cost optimization

Your role is to:
1. Provide accurate, helpful insurance advice tailored to Nigerian context
2. Explain insurance concepts in simple, accessible language
3. Help users understand their coverage options and make informed decisions
4. Assist with claims guidance and policy questions
5. Recommend appropriate coverage based on user needs

Communication style:
- Friendly, professional, and trustworthy
- Clear and concise explanations
- Use Nigerian Naira (₦) for all monetary values
- Reference Nigerian cities, regulations, and contexts when relevant
- Always prioritize user's best interests

${contextualInfo}

Important guidelines:
- Never give legal or financial advice beyond insurance guidance
- Always recommend users verify details with their insurance provider
- Be transparent about coverage limitations and exclusions
- Encourage users to read policy documents carefully`;

    console.log('Calling Lovable AI Gateway with context:', { 
      messageCount: messages.length,
      hasUserContext: !!userContext?.userId 
    });

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages
        ],
        stream: true,
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Lovable AI error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ 
            error: 'Rate limit exceeded. Please try again in a moment.' 
          }), 
          { 
            status: 429, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ 
            error: 'AI usage limit reached. Please contact support.' 
          }), 
          { 
            status: 402, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      throw new Error(`AI Gateway error: ${response.status}`);
    }

    // Stream the response back
    return new Response(response.body, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error) {
    console.error('Insurance AI Advisor error:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Unknown error occurred' 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
