import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting recommendation email job...');

    // Get users who have email notifications enabled
    const { data: preferences, error: prefError } = await supabase
      .from('user_recommendation_preferences')
      .select(`
        *,
        profiles:user_id (
          id,
          full_name,
          email
        )
      `)
      .eq('email_notifications', true)
      .eq('weekly_digest', true);

    if (prefError) {
      console.error('Error fetching preferences:', prefError);
      throw prefError;
    }

    console.log(`Found ${preferences?.length || 0} users with email notifications enabled`);

    for (const userPref of preferences || []) {
      try {
        // Get fresh recommendations for this user
        const { data: recommendations, error: recError } = await supabase
          .from('property_recommendations')
          .select(`
            *,
            properties:property_id (
              id,
              title,
              description,
              price,
              location,
              property_type,
              bedrooms,
              bathrooms,
              images
            )
          `)
          .eq('user_id', userPref.user_id)
          .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()) // Last 7 days
          .order('recommendation_score', { ascending: false })
          .limit(5);

        if (recError) {
          console.error(`Error fetching recommendations for user ${userPref.user_id}:`, recError);
          continue;
        }

        if (!recommendations?.length) {
          console.log(`No new recommendations for user ${userPref.user_id}`);
          continue;
        }

        const user = userPref.profiles;
        if (!user?.email) {
          console.log(`No email found for user ${userPref.user_id}`);
          continue;
        }

        // Generate email content
        const emailContent = generateEmailContent(user, recommendations, userPref);

        // Send email using unified email sender
        const { error: emailError } = await supabase.functions.invoke('unified-email-sender', {
          body: {
            to: user.email,
            subject: `🏠 ${recommendations.length} New Properties Matching Your Preferences`,
            html: emailContent.html,
            text: emailContent.text,
            email_type: 'recommendation_digest'
          }
        });

        if (emailError) {
          console.error(`Error sending email to ${user.email}:`, emailError);
          continue;
        }

        // Track email sent
        await supabase
          .from('recommendation_email_logs')
          .insert({
            user_id: userPref.user_id,
            email: user.email,
            properties_count: recommendations.length,
            properties_sent: recommendations.map(r => r.property_id),
            status: 'sent'
          });

        console.log(`Successfully sent recommendation email to ${user.email}`);

      } catch (userError) {
        console.error(`Error processing user ${userPref.user_id}:`, userError);
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Processed ${preferences?.length || 0} users for recommendation emails` 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in send-recommendation-emails:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function generateEmailContent(user: any, recommendations: any[], preferences: any) {
  const userName = user.full_name || 'Valued Customer';
  const propertyList = recommendations.map(rec => {
    const property = rec.properties;
    const price = new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0
    }).format(property.price);

    return `
      <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 16px;">
        <h3 style="color: #1a202c; margin: 0 0 8px 0;">${property.title}</h3>
        <p style="color: #4a5568; margin: 0 0 8px 0; font-size: 14px;">${property.location}</p>
        <p style="color: #2d3748; font-weight: 600; margin: 0 0 8px 0;">${price}</p>
        <p style="color: #4a5568; margin: 0 0 12px 0; font-size: 14px;">
          ${property.bedrooms} bed • ${property.bathrooms} bath • ${property.property_type}
        </p>
        <div style="background: #f7fafc; padding: 8px; border-radius: 4px; font-size: 12px; color: #4a5568;">
          Match Score: ${Math.round(rec.recommendation_score * 100)}% • ${rec.recommendation_reason}
        </div>
      </div>
    `;
  }).join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Your Weekly Property Recommendations</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 8px; text-align: center; margin-bottom: 20px;">
        <h1 style="margin: 0; font-size: 24px;">🏠 eHomes Weekly Digest</h1>
        <p style="margin: 10px 0 0 0; opacity: 0.9;">Properties curated just for you</p>
      </div>

      <div style="margin-bottom: 20px;">
        <h2 style="color: #2d3748;">Hello ${userName}!</h2>
        <p style="color: #4a5568;">
          We found ${recommendations.length} new properties that match your preferences and budget. 
          These recommendations are based on your recent searches and profile.
        </p>
      </div>

      <div style="margin-bottom: 30px;">
        ${propertyList}
      </div>

      <div style="background: #f7fafc; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="color: #2d3748; margin: 0 0 10px 0;">Why these recommendations?</h3>
        <ul style="color: #4a5568; margin: 0; padding-left: 20px;">
          <li>Based on your search history and preferences</li>
          <li>Within your indicated budget range</li>
          <li>Popular properties in your preferred locations</li>
          <li>Match your property type preferences</li>
        </ul>
      </div>

      <div style="text-align: center; margin: 30px 0;">
        <a href="https://nkqqwzehyakeegrockyt.supabase.co/auth/v1/verify?token=dummy&type=recovery&redirect_to=${encodeURIComponent('https://ehomes.lovable.app/properties')}" 
           style="background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          View All Properties
        </a>
      </div>

      <div style="border-top: 1px solid #e2e8f0; padding-top: 20px; margin-top: 30px; text-align: center; color: #718096; font-size: 12px;">
        <p>This email was sent because you have weekly digest notifications enabled.</p>
        <p>
          <a href="https://ehomes.lovable.app/user/notifications" style="color: #667eea;">Manage Email Preferences</a> | 
          <a href="https://ehomes.lovable.app" style="color: #667eea;">Visit eHomes</a>
        </p>
      </div>
    </body>
    </html>
  `;

  const text = `
eHomes Weekly Property Digest

Hello ${userName}!

We found ${recommendations.length} new properties that match your preferences:

${recommendations.map((rec, index) => {
  const property = rec.properties;
  const price = new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0
  }).format(property.price);

  return `${index + 1}. ${property.title}
   Location: ${property.location}
   Price: ${price}
   Details: ${property.bedrooms} bed, ${property.bathrooms} bath, ${property.property_type}
   Match: ${Math.round(rec.recommendation_score * 100)}% - ${rec.recommendation_reason}
`;
}).join('\n')}

Visit eHomes to explore these properties: https://ehomes.lovable.app/properties

Manage your email preferences: https://ehomes.lovable.app/user/notifications
  `;

  return { html, text };
}