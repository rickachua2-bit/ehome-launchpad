import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const url = new URL(req.url);
    const token = url.searchParams.get('token');

    if (!token) {
      return new Response(
        JSON.stringify({ error: 'Authentication token is required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate token
    const { data: session, error: sessionError } = await supabase
      .from('user_sessions')
      .select('user_id, expires_at')
      .eq('session_token', token)
      .single();

    if (sessionError || !session || new Date(session.expires_at) < new Date()) {
      return new Response(
        JSON.stringify({ error: 'Invalid or expired token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (req.method === 'GET') {
      const { data: settings, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', session.user_id)
        .single();

      if (error && error.code !== 'PGRST116') {
        return new Response(
          JSON.stringify({ error: error.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Return default settings if none exist
      const defaultSettings = {
        user_id: session.user_id,
        notification_preferences: {
          email: true,
          push: true,
          sms: false,
          property_updates: true,
          new_listings: true,
          price_changes: true,
          marketing: false
        },
        privacy_settings: {
          profile_visible: true,
          show_activity: false,
          show_favorites: false
        },
        display_preferences: {
          theme: 'system',
          language: 'en',
          currency: 'NGN',
          date_format: 'DD/MM/YYYY'
        },
        communication_preferences: {
          preferred_contact: 'email',
          quiet_hours_start: null,
          quiet_hours_end: null
        }
      };

      return new Response(
        JSON.stringify({ settings: settings || defaultSettings }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
      const body = await req.json();
      const { 
        notification_preferences,
        privacy_settings,
        display_preferences,
        communication_preferences
      } = body;

      // Check if settings exist
      const { data: existingSettings } = await supabase
        .from('user_settings')
        .select('id')
        .eq('user_id', session.user_id)
        .single();

      const updateData: Record<string, unknown> = {
        user_id: session.user_id,
        updated_at: new Date().toISOString()
      };

      if (notification_preferences !== undefined) {
        updateData.notification_preferences = notification_preferences;
      }
      if (privacy_settings !== undefined) {
        updateData.privacy_settings = privacy_settings;
      }
      if (display_preferences !== undefined) {
        updateData.display_preferences = display_preferences;
      }
      if (communication_preferences !== undefined) {
        updateData.communication_preferences = communication_preferences;
      }

      let result;
      if (existingSettings) {
        result = await supabase
          .from('user_settings')
          .update(updateData)
          .eq('user_id', session.user_id)
          .select()
          .single();
      } else {
        result = await supabase
          .from('user_settings')
          .insert(updateData)
          .select()
          .single();
      }

      if (result.error) {
        return new Response(
          JSON.stringify({ error: result.error.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ success: true, settings: result.data }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Server error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
