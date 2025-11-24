import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.0';
import { corsHeaders } from '../_shared/cors.ts';

const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY') || '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

interface GenerateTourRequest {
  propertyId: string;
  tourName: string;
  images: Array<{ url: string; name: string }>;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
    
    // Get user from auth header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Missing authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    
    if (userError || !user) {
      throw new Error('Unauthorized');
    }

    const { propertyId, tourName, images }: GenerateTourRequest = await req.json();

    if (!propertyId || !images || images.length === 0) {
      throw new Error('Missing required fields');
    }

    // Check if user has active addon subscription OR if addon is free
    const { data: addon } = await supabase
      .from('addon_catalog')
      .select('*')
      .eq('addon_type', 'ai_360_tour')
      .eq('is_active', true)
      .single();

    const isFreeAddon = addon && addon.monthly_price_agent === 0 && addon.monthly_price_developer === 0;

    const { data: subscription } = await supabase
      .from('user_addon_subscriptions')
      .select('*, addon:addon_catalog(*)')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .maybeSingle();

    if (!isFreeAddon && (!subscription || subscription.addon?.addon_type !== 'ai_360_tour')) {
      throw new Error('No active AI 360 Tour subscription found');
    }

    // Get user type (agent or developer)
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('user_id', user.id)
      .single();

    const userType = profile?.role === 'developer' ? 'developer' : 'agent';

    // Create initial tour record
    const { data: tour, error: tourError } = await supabase
      .from('ai_360_tours')
      .insert({
        property_id: propertyId,
        user_id: user.id,
        user_type: userType,
        tour_name: tourName,
        source_images: images,
        generation_status: 'processing',
      })
      .select()
      .single();

    if (tourError) {
      console.error('Error creating tour:', tourError);
      throw tourError;
    }

    console.log(`Generating 360 tour for property ${propertyId}, tour ID: ${tour.id}`);

    // Process images with Lovable AI
    const tourData = [];
    
    for (let i = 0; i < images.length; i++) {
      const image = images[i];
      console.log(`Processing image ${i + 1}/${images.length}: ${image.name}`);

      try {
        // Call Lovable AI to generate 360° panoramic version
        const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${LOVABLE_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'google/gemini-2.5-flash-image',
            messages: [
              {
                role: 'user',
                content: [
                  {
                    type: 'text',
                    text: `Transform this property room image into a stunning 360° panoramic view. Expand the field of view to create an immersive wide-angle panorama that shows the entire room space. Maintain architectural accuracy and realistic lighting. Make it suitable for virtual property tours.`
                  },
                  {
                    type: 'image_url',
                    image_url: { url: image.url }
                  }
                ]
              }
            ],
            modalities: ['image', 'text']
          })
        });

        if (!aiResponse.ok) {
          console.error(`AI API error for image ${i + 1}:`, await aiResponse.text());
          continue;
        }

        const aiData = await aiResponse.json();
        const generatedImageUrl = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;

        if (!generatedImageUrl) {
          console.error(`No image generated for ${image.name}`);
          continue;
        }

        // Upload to Supabase Storage
        const base64Data = generatedImageUrl.split(',')[1];
        const imageBuffer = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
        
        const fileName = `${user.id}/${tour.id}/${i}-${Date.now()}.jpg`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('360-tours')
          .upload(fileName, imageBuffer, {
            contentType: 'image/jpeg',
            upsert: false
          });

        if (uploadError) {
          console.error(`Upload error for image ${i + 1}:`, uploadError);
          continue;
        }

        const { data: { publicUrl } } = supabase.storage
          .from('360-tours')
          .getPublicUrl(fileName);

        tourData.push({
          originalImage: image.url,
          panoramicImage: publicUrl,
          roomName: image.name,
          order: i,
          hotspots: [] // Can be populated later
        });

        console.log(`Successfully processed image ${i + 1}/${images.length}`);
      } catch (error) {
        console.error(`Error processing image ${i + 1}:`, error);
      }
    }

    // Update tour with generated data
    const { error: updateError } = await supabase
      .from('ai_360_tours')
      .update({
        tour_data: tourData,
        generation_status: tourData.length > 0 ? 'completed' : 'failed',
        error_message: tourData.length === 0 ? 'Failed to generate any panoramic images' : null,
      })
      .eq('id', tour.id);

    if (updateError) {
      console.error('Error updating tour:', updateError);
      throw updateError;
    }

    // Track usage (only if there's a paid subscription)
    if (subscription) {
      await supabase
        .from('addon_usage_tracking')
        .insert({
          subscription_id: subscription.id,
          addon_type: 'ai_360_tour',
          usage_metadata: {
            tour_id: tour.id,
            property_id: propertyId,
            images_processed: tourData.length,
            total_images: images.length,
          }
        });
    }

    console.log(`Tour generation completed for ${tour.id}`);

    return new Response(
      JSON.stringify({
        success: true,
        tourId: tour.id,
        imagesProcessed: tourData.length,
        totalImages: images.length,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in generate-360-tour:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
