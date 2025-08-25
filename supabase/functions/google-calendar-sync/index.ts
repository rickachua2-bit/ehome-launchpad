import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: {
    dateTime: string;
    timeZone: string;
  };
  end: {
    dateTime: string;
    timeZone: string;
  };
  status: string;
}

interface RefreshTokenResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
}

async function refreshAccessToken(refreshToken: string): Promise<string> {
  const clientId = Deno.env.get('GOOGLE_CLIENT_ID');
  const clientSecret = Deno.env.get('GOOGLE_CLIENT_SECRET');

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: clientId!,
      client_secret: clientSecret!,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to refresh access token');
  }

  const tokens: RefreshTokenResponse = await response.json();
  return tokens.access_token;
}

async function getValidAccessToken(connection: any, supabase: any): Promise<string> {
  const now = new Date();
  const expiresAt = new Date(connection.token_expires_at);

  if (now >= expiresAt) {
    // Token expired, refresh it
    const newAccessToken = await refreshAccessToken(connection.refresh_token);
    const newExpiresAt = new Date(now.getTime() + (3600 * 1000)); // 1 hour from now

    // Update the connection with new token
    await supabase
      .from('agent_google_calendar_connections')
      .update({
        access_token: newAccessToken,
        token_expires_at: newExpiresAt.toISOString(),
      })
      .eq('id', connection.id);

    return newAccessToken;
  }

  return connection.access_token;
}

async function createGoogleCalendarEvent(
  accessToken: string,
  calendarId: string,
  eventData: any
): Promise<string> {
  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventData),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Failed to create calendar event:', errorText);
    throw new Error('Failed to create calendar event');
  }

  const event: GoogleCalendarEvent = await response.json();
  return event.id;
}

async function updateGoogleCalendarEvent(
  accessToken: string,
  calendarId: string,
  eventId: string,
  eventData: any
): Promise<void> {
  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events/${eventId}`,
    {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventData),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Failed to update calendar event:', errorText);
    throw new Error('Failed to update calendar event');
  }
}

async function deleteGoogleCalendarEvent(
  accessToken: string,
  calendarId: string,
  eventId: string
): Promise<void> {
  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events/${eventId}`,
    {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok && response.status !== 410) { // 410 means already deleted
    const errorText = await response.text();
    console.error('Failed to delete calendar event:', errorText);
    throw new Error('Failed to delete calendar event');
  }
}

async function syncAvailabilityFromGoogle(
  accessToken: string,
  calendarId: string,
  connectionId: string,
  supabase: any
): Promise<number> {
  const now = new Date();
  const thirtyDaysLater = new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000));

  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events?` +
    `timeMin=${now.toISOString()}&` +
    `timeMax=${thirtyDaysLater.toISOString()}&` +
    `singleEvents=true&` +
    `orderBy=startTime`,
    {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error('Failed to fetch calendar events');
  }

  const data = await response.json();
  const events: GoogleCalendarEvent[] = data.items || [];

  // Clear existing blocked slots for this connection
  await supabase
    .from('google_calendar_blocked_slots')
    .delete()
    .eq('connection_id', connectionId);

  // Insert new blocked slots
  let processedCount = 0;
  for (const event of events) {
    if (event.status === 'confirmed' && event.start.dateTime && event.end.dateTime) {
      await supabase
        .from('google_calendar_blocked_slots')
        .upsert({
          connection_id: connectionId,
          google_event_id: event.id,
          event_title: event.summary,
          start_datetime: event.start.dateTime,
          end_datetime: event.end.dateTime,
          is_all_day: false,
        }, {
          onConflict: 'connection_id,google_event_id',
        });
      processedCount++;
    }
  }

  return processedCount;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      'https://nkqqwzehyakeegrockyt.supabase.co',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { action, inspectionBookingId, agentId } = await req.json();

    if (action === 'sync_inspection_to_calendar' && inspectionBookingId) {
      // Get inspection booking details
      const { data: booking, error: bookingError } = await supabase
        .from('inspection_bookings')
        .select(`
          *,
          properties (title, location),
          profiles!inspection_bookings_user_id_fkey (full_name, email, phone)
        `)
        .eq('id', inspectionBookingId)
        .single();

      if (bookingError || !booking) {
        throw new Error('Inspection booking not found');
      }

      // Get agent's Google Calendar connection
      const { data: connection, error: connectionError } = await supabase
        .from('agent_google_calendar_connections')
        .select('*')
        .eq('agent_id', booking.agent_id)
        .eq('is_active', true)
        .eq('sync_enabled', true)
        .single();

      if (connectionError || !connection) {
        throw new Error('No active Google Calendar connection found');
      }

      const accessToken = await getValidAccessToken(connection, supabase);

      // Create calendar event
      const startDateTime = new Date(`${booking.scheduled_date}T${booking.scheduled_time}`);
      const endDateTime = new Date(startDateTime.getTime() + (60 * 60 * 1000)); // 1 hour duration

      const eventData = {
        summary: `Property Inspection - ${booking.properties?.title || 'Property'}`,
        description: `
Property: ${booking.properties?.title || 'N/A'}
Location: ${booking.properties?.location || 'N/A'}
Client: ${booking.profiles?.full_name || 'N/A'}
Client Email: ${booking.profiles?.email || 'N/A'}
Client Phone: ${booking.profiles?.phone || 'N/A'}
Booking Reference: ${booking.booking_reference}
Notes: ${booking.notes || 'None'}
        `.trim(),
        start: {
          dateTime: startDateTime.toISOString(),
          timeZone: 'Africa/Lagos',
        },
        end: {
          dateTime: endDateTime.toISOString(),
          timeZone: 'Africa/Lagos',
        },
        location: booking.properties?.location,
      };

      const eventId = await createGoogleCalendarEvent(
        accessToken,
        connection.calendar_id,
        eventData
      );

      // Store mapping in database
      await supabase
        .from('inspection_google_events')
        .upsert({
          inspection_booking_id: inspectionBookingId,
          connection_id: connection.id,
          google_event_id: eventId,
          calendar_id: connection.calendar_id,
        }, {
          onConflict: 'inspection_booking_id,connection_id',
        });

      // Log sync activity
      await supabase
        .from('google_calendar_sync_logs')
        .insert({
          connection_id: connection.id,
          sync_type: 'booking_created',
          sync_direction: 'eHomes_to_google',
          status: 'success',
          items_processed: 1,
          completed_at: new Date().toISOString(),
          duration_ms: 0,
        });

      return new Response(
        JSON.stringify({ success: true, eventId }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (action === 'sync_availability_from_google' && agentId) {
      // Get agent's Google Calendar connection
      const { data: connection, error: connectionError } = await supabase
        .from('agent_google_calendar_connections')
        .select('*')
        .eq('agent_id', agentId)
        .eq('is_active', true)
        .eq('sync_enabled', true)
        .single();

      if (connectionError || !connection) {
        throw new Error('No active Google Calendar connection found');
      }

      const accessToken = await getValidAccessToken(connection, supabase);
      const processedCount = await syncAvailabilityFromGoogle(
        accessToken,
        connection.calendar_id,
        connection.id,
        supabase
      );

      // Update last sync time
      await supabase
        .from('agent_google_calendar_connections')
        .update({ last_sync_at: new Date().toISOString() })
        .eq('id', connection.id);

      // Log sync activity
      await supabase
        .from('google_calendar_sync_logs')
        .insert({
          connection_id: connection.id,
          sync_type: 'availability_sync',
          sync_direction: 'google_to_eHomes',
          status: 'success',
          items_processed: processedCount,
          completed_at: new Date().toISOString(),
          duration_ms: 0,
        });

      return new Response(
        JSON.stringify({ success: true, processedCount }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    throw new Error('Invalid action');

  } catch (error) {
    console.error('Google Calendar sync error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});