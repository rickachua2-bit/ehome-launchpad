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
      const bookingId = url.searchParams.get('id');
      const status = url.searchParams.get('status'); // pending, confirmed, completed, cancelled
      const limit = parseInt(url.searchParams.get('limit') || '20');
      const page = parseInt(url.searchParams.get('page') || '1');
      const offset = (page - 1) * limit;

      if (bookingId) {
        // Get single booking
        const { data: booking, error } = await supabase
          .from('inspection_bookings')
          .select(`
            *,
            properties:property_id (id, title, address, images, price),
            agents:agent_id (id, name, email, phone, profile_image)
          `)
          .eq('id', bookingId)
          .eq('user_id', session.user_id)
          .single();

        if (error) {
          return new Response(
            JSON.stringify({ error: 'Booking not found' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ booking }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // List bookings
      let query = supabase
        .from('inspection_bookings')
        .select(`
          *,
          properties:property_id (id, title, address, images, price),
          agents:agent_id (id, name, email, phone, profile_image)
        `, { count: 'exact' })
        .eq('user_id', session.user_id)
        .order('scheduled_date', { ascending: false });

      if (status && status !== 'all') {
        query = query.eq('status', status);
      }

      const { data: bookings, error, count } = await query
        .range(offset, offset + limit - 1);

      if (error) {
        return new Response(
          JSON.stringify({ error: error.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ 
          bookings, 
          total: count,
          page,
          limit,
          totalPages: Math.ceil((count || 0) / limit)
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (req.method === 'POST') {
      const body = await req.json();
      const { property_id, agent_id, scheduled_date, scheduled_time, notes } = body;

      if (!property_id || !scheduled_date || !scheduled_time) {
        return new Response(
          JSON.stringify({ error: 'Property ID, date, and time are required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const { data: booking, error } = await supabase
        .from('inspection_bookings')
        .insert({
          user_id: session.user_id,
          property_id,
          agent_id,
          scheduled_date,
          scheduled_time,
          notes,
          status: 'pending'
        })
        .select()
        .single();

      if (error) {
        return new Response(
          JSON.stringify({ error: error.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ success: true, booking }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (req.method === 'PUT' || req.method === 'PATCH') {
      const bookingId = url.searchParams.get('id');
      if (!bookingId) {
        return new Response(
          JSON.stringify({ error: 'Booking ID is required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const body = await req.json();
      const { scheduled_date, scheduled_time, notes, status } = body;

      const updateData: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (scheduled_date) updateData.scheduled_date = scheduled_date;
      if (scheduled_time) updateData.scheduled_time = scheduled_time;
      if (notes !== undefined) updateData.notes = notes;
      if (status) updateData.status = status;

      const { data: booking, error } = await supabase
        .from('inspection_bookings')
        .update(updateData)
        .eq('id', bookingId)
        .eq('user_id', session.user_id)
        .select()
        .single();

      if (error) {
        return new Response(
          JSON.stringify({ error: error.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ success: true, booking }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (req.method === 'DELETE') {
      const bookingId = url.searchParams.get('id');
      if (!bookingId) {
        return new Response(
          JSON.stringify({ error: 'Booking ID is required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Cancel booking instead of hard delete
      const { error } = await supabase
        .from('inspection_bookings')
        .update({ status: 'cancelled', updated_at: new Date().toISOString() })
        .eq('id', bookingId)
        .eq('user_id', session.user_id);

      if (error) {
        return new Response(
          JSON.stringify({ error: error.message }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ success: true }),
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
