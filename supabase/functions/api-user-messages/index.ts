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

    // Get user info
    const { data: user } = await supabase
      .from('users')
      .select('id, name, email, profile_image')
      .eq('id', session.user_id)
      .single();

    if (req.method === 'GET') {
      const conversationId = url.searchParams.get('conversation_id');
      const action = url.searchParams.get('action');

      if (action === 'conversations') {
        // List all conversations
        const { data: conversations, error } = await supabase
          .from('conversations')
          .select(`
            *,
            messages (
              id, content, created_at, sender_id, is_read
            )
          `)
          .or(`participant1_id.eq.${session.user_id},participant2_id.eq.${session.user_id}`)
          .order('updated_at', { ascending: false });

        if (error) {
          return new Response(
            JSON.stringify({ error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Get unread count for each conversation
        const conversationsWithMeta = await Promise.all((conversations || []).map(async (conv) => {
          const { count } = await supabase
            .from('messages')
            .select('*', { count: 'exact', head: true })
            .eq('conversation_id', conv.id)
            .neq('sender_id', session.user_id)
            .eq('is_read', false);

          const lastMessage = conv.messages?.sort((a: { created_at: string }, b: { created_at: string }) => 
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )[0];

          return {
            ...conv,
            unread_count: count || 0,
            last_message: lastMessage,
            messages: undefined
          };
        }));

        return new Response(
          JSON.stringify({ conversations: conversationsWithMeta }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (conversationId) {
        // Get messages for conversation
        const limit = parseInt(url.searchParams.get('limit') || '50');
        const page = parseInt(url.searchParams.get('page') || '1');
        const offset = (page - 1) * limit;

        const { data: messages, error, count } = await supabase
          .from('messages')
          .select('*', { count: 'exact' })
          .eq('conversation_id', conversationId)
          .order('created_at', { ascending: false })
          .range(offset, offset + limit - 1);

        if (error) {
          return new Response(
            JSON.stringify({ error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Mark messages as read
        await supabase
          .from('messages')
          .update({ is_read: true })
          .eq('conversation_id', conversationId)
          .neq('sender_id', session.user_id);

        return new Response(
          JSON.stringify({ 
            messages: messages?.reverse(), 
            total: count,
            page,
            limit
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ error: 'Conversation ID or action required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (req.method === 'POST') {
      const body = await req.json();
      const { recipient_id, content, conversation_id, property_id } = body;

      if (!content) {
        return new Response(
          JSON.stringify({ error: 'Message content is required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      let convId = conversation_id;

      if (!convId && recipient_id) {
        // Find or create conversation
        const { data: existingConv } = await supabase
          .from('conversations')
          .select('id')
          .or(`and(participant1_id.eq.${session.user_id},participant2_id.eq.${recipient_id}),and(participant1_id.eq.${recipient_id},participant2_id.eq.${session.user_id})`)
          .single();

        if (existingConv) {
          convId = existingConv.id;
        } else {
          const { data: newConv, error: convError } = await supabase
            .from('conversations')
            .insert({
              participant1_id: session.user_id,
              participant2_id: recipient_id,
              property_id
            })
            .select()
            .single();

          if (convError) {
            return new Response(
              JSON.stringify({ error: convError.message }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
          convId = newConv.id;
        }
      }

      if (!convId) {
        return new Response(
          JSON.stringify({ error: 'Recipient ID or conversation ID required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Send message
      const { data: message, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: convId,
          sender_id: session.user_id,
          content,
          is_read: false
        })
        .select()
        .single();

      if (error) {
        return new Response(
          JSON.stringify({ error: error.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Update conversation
      await supabase
        .from('conversations')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', convId);

      return new Response(
        JSON.stringify({ success: true, message, conversation_id: convId }),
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
