import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Missing authorization header');
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');

    if (!lovableApiKey) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get user from JWT
    const jwt = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(jwt);
    
    if (userError || !user) {
      throw new Error('Unauthorized');
    }

    // Check if user has the addon activated or if it's free
    const { data: addon } = await supabase
      .from('addon_catalog')
      .select('*')
      .eq('addon_type', 'ai_lead_generator')
      .eq('is_active', true)
      .single();

    const isFreeAddon = addon && addon.monthly_price_agent === 0 && addon.monthly_price_developer === 0;

    const { data: subscription } = await supabase
      .from('user_addon_subscriptions')
      .select('*, addon:addon_catalog(*)')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .maybeSingle();

    if (!isFreeAddon && (!subscription || subscription.addon?.addon_type !== 'ai_lead_generator')) {
      return new Response(
        JSON.stringify({ 
          error: 'You need to activate the AI Lead Generator addon to use this feature.' 
        }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { leadData, conversationHistory } = await req.json();

    // Build comprehensive context for AI qualification
    const systemPrompt = `You are an expert real estate lead qualification assistant for the Nigerian market. Your role is to analyze lead information and conversation history to provide intelligent lead scoring and qualification insights.

Analyze the following:
1. Lead budget vs property prices (affordability check)
2. Timeline urgency (how soon they want to move)
3. Motivation level (serious buyer/renter vs browsing)
4. Requirements clarity (specific needs vs vague)
5. Engagement quality (detailed responses vs short answers)
6. Nigerian market context (location preferences, payment methods)

Lead Information:
- Name: ${leadData.name || 'Unknown'}
- Email: ${leadData.email || 'Not provided'}
- Phone: ${leadData.phone || 'Not provided'}
- Property Interest: ${leadData.propertyType || 'General inquiry'}
- Budget Range: ₦${leadData.budgetMin?.toLocaleString() || '0'} - ₦${leadData.budgetMax?.toLocaleString() || 'No limit'}
- Preferred Locations: ${leadData.locations?.join(', ') || 'Not specified'}
- Timeline: ${leadData.timeline || 'Not specified'}
- Requirements: ${leadData.requirements || 'Not specified'}

Conversation History:
${conversationHistory?.map((msg: any, i: number) => `${i + 1}. ${msg.role}: ${msg.content}`).join('\n') || 'No conversation yet'}

Provide a JSON response with:
{
  "leadScore": number (0-100),
  "qualification": "hot" | "warm" | "cold",
  "insights": {
    "affordability": string,
    "urgency": string,
    "motivation": string,
    "clarity": string,
    "engagement": string
  },
  "recommendations": string[],
  "nextSteps": string[],
  "priority": "high" | "medium" | "low"
}`;

    console.log('Calling Lovable AI Gateway for lead qualification...');

    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: 'Analyze this lead and provide qualification details.' }
        ],
        response_format: { type: 'json_object' }
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('Lovable AI Gateway error:', aiResponse.status, errorText);
      
      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again in a moment.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      if (aiResponse.status === 402) {
        return new Response(
          JSON.stringify({ error: 'AI credits exhausted. Please add credits to your workspace.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      throw new Error('AI qualification failed');
    }

    const aiData = await aiResponse.json();
    const qualificationResult = JSON.parse(aiData.choices?.[0]?.message?.content || '{}');

    if (!qualificationResult.leadScore) {
      throw new Error('Invalid AI response');
    }

    // Store lead in database with qualification
    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .insert({
        agent_id: user.id,
        name: leadData.name,
        email: leadData.email,
        phone: leadData.phone,
        property_type: leadData.propertyType,
        budget_min: leadData.budgetMin,
        budget_max: leadData.budgetMax,
        preferred_locations: leadData.locations,
        timeline: leadData.timeline,
        requirements: leadData.requirements,
        lead_score: qualificationResult.leadScore,
        qualification_status: qualificationResult.qualification,
        priority: qualificationResult.priority,
        ai_insights: qualificationResult.insights,
        source: 'ai_lead_generator'
      })
      .select()
      .single();

    if (leadError) {
      console.error('Error storing lead:', leadError);
    }

    // Track usage (only if there's a paid subscription)
    if (subscription) {
      await supabase
        .from('addon_usage_tracking')
        .insert({
          subscription_id: subscription.id,
          addon_type: 'ai_lead_generator',
          usage_metadata: {
            lead_id: lead?.id,
            lead_score: qualificationResult.leadScore,
            qualification: qualificationResult.qualification
          }
        });
    }

    console.log('Successfully qualified lead');

    return new Response(
      JSON.stringify({ 
        success: true,
        leadId: lead?.id,
        ...qualificationResult
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Error in ai-qualify-lead:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Failed to qualify lead' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
