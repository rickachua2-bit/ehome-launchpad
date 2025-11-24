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

    // Check if user has the addon activated
    const { data: subscription } = await supabase
      .from('user_addon_subscriptions')
      .select('*, addon:addon_catalog(*)')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .eq('addon:addon_catalog.addon_type', 'ai_listing_content_writer')
      .single();

    // Also check if addon is free (price = 0)
    const { data: addon } = await supabase
      .from('addon_catalog')
      .select('*')
      .eq('addon_type', 'ai_listing_content_writer')
      .eq('is_active', true)
      .single();

    const isFreeAddon = addon && addon.monthly_price_agent === 0 && addon.monthly_price_developer === 0;

    if (!subscription && !isFreeAddon) {
      return new Response(
        JSON.stringify({ 
          error: 'You need to activate the AI Listing Content Writer addon to use this feature.' 
        }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { propertyData } = await req.json();

    // Build a comprehensive context for the AI
    const propertyContext = {
      title: propertyData.title || 'Untitled Property',
      type: propertyData.type || 'property',
      listingType: propertyData.listingType || 'sale',
      location: propertyData.location || 'Lagos, Nigeria',
      price: propertyData.price || 0,
      bedrooms: propertyData.bedrooms || 0,
      bathrooms: propertyData.bathrooms || 0,
      amenities: propertyData.amenities || [],
      size: propertyData.size || null,
    };

    const systemPrompt = `You are an expert Nigerian real estate copywriter specializing in creating compelling property listings. Your task is to generate engaging, SEO-friendly property descriptions that highlight key features and appeal to potential buyers or renters.

Context:
- Property Type: ${propertyContext.type}
- Listing Type: ${propertyContext.listingType === 'sale' ? 'For Sale' : 'For Rent'}
- Location: ${propertyContext.location}
- Price: ₦${propertyContext.price.toLocaleString()}
- Bedrooms: ${propertyContext.bedrooms}
- Bathrooms: ${propertyContext.bathrooms}
- Size: ${propertyContext.size ? propertyContext.size + ' sqm' : 'Not specified'}
- Amenities: ${propertyContext.amenities.length > 0 ? propertyContext.amenities.join(', ') : 'None specified'}

Guidelines:
1. Write in a professional yet engaging tone
2. Highlight unique selling points and key features
3. Include Nigerian real estate terminology where appropriate
4. Mention the location's benefits (proximity to landmarks, schools, markets, etc.)
5. Use vivid, descriptive language without being overly promotional
6. Keep the description between 150-250 words
7. End with a subtle call-to-action
8. Focus on lifestyle benefits, not just features
9. For luxury properties (high price), use more elegant language
10. For affordable properties, emphasize value and practicality

Generate a compelling property description now.`;

    const userPrompt = `Generate a property description for: ${propertyContext.title}`;

    console.log('Calling Lovable AI Gateway for listing content generation...');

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
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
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

      throw new Error('AI generation failed');
    }

    const aiData = await aiResponse.json();
    const generatedContent = aiData.choices?.[0]?.message?.content;

    if (!generatedContent) {
      throw new Error('No content generated');
    }

    // Track usage
    if (subscription) {
      await supabase
        .from('addon_usage_tracking')
        .insert({
          subscription_id: subscription.id,
          addon_type: 'ai_listing_content_writer',
          usage_count: 1,
          usage_metadata: {
            property_type: propertyContext.type,
            listing_type: propertyContext.listingType,
            generated_length: generatedContent.length
          }
        });
    }

    console.log('Successfully generated listing content');

    return new Response(
      JSON.stringify({ 
        success: true,
        generatedContent,
        propertyContext 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Error in generate-listing-content:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Failed to generate content' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
