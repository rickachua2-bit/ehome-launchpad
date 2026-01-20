import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import * as scrypt from "https://deno.land/x/scrypt@v4.2.1/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== 'POST' && req.method !== 'DELETE') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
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

    const body = await req.json();
    const { password, reason } = body;

    if (!password) {
      return new Response(
        JSON.stringify({ error: 'Password is required to delete account' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify password
    const { data: user } = await supabase
      .from('users')
      .select('id, password_hash, email, name')
      .eq('id', session.user_id)
      .single();

    if (!user) {
      return new Response(
        JSON.stringify({ error: 'User not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const validPassword = await scrypt.verify(password, user.password_hash);
    if (!validPassword) {
      return new Response(
        JSON.stringify({ error: 'Invalid password' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Log deletion reason
    await supabase
      .from('account_deletion_logs')
      .insert({
        user_id: session.user_id,
        email: user.email,
        reason,
        deleted_at: new Date().toISOString()
      });

    // Soft delete - mark as inactive and anonymize
    await supabase
      .from('users')
      .update({
        is_active: false,
        email: `deleted_${session.user_id}@deleted.local`,
        name: 'Deleted User',
        phone: null,
        profile_image: null,
        updated_at: new Date().toISOString()
      })
      .eq('id', session.user_id);

    // Delete all sessions
    await supabase
      .from('user_sessions')
      .delete()
      .eq('user_id', session.user_id);

    // Delete notification preferences
    await supabase
      .from('user_settings')
      .delete()
      .eq('user_id', session.user_id);

    console.log('Account deleted:', session.user_id);

    return new Response(
      JSON.stringify({ success: true, message: 'Account deleted successfully' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Server error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
