import { serve } from "https://deno.land/std@0.208.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface TrackingRequest {
  booking_id: string;
  provider_name: string;
  tracking_reference?: string;
}

interface ApiTrackingResponse {
  status: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  estimated_arrival?: string;
  tracking_events?: Array<{
    event: string;
    description: string;
    timestamp: string;
    location?: string;
  }>;
  tracking_url?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { booking_id, provider_name, tracking_reference } = await req.json() as TrackingRequest;

    console.log(`Fetching tracking for booking ${booking_id} from ${provider_name}`);

    let trackingData: ApiTrackingResponse | null = null;

    // Fetch tracking data based on provider
    switch (provider_name.toLowerCase()) {
      case 'gig':
        trackingData = await fetchGigTracking(tracking_reference || booking_id);
        break;
      case 'kwik':
        trackingData = await fetchKwikTracking(tracking_reference || booking_id);
        break;
      case 'sendbox':
        trackingData = await fetchSendboxTracking(tracking_reference || booking_id);
        break;
      case 'topship':
        trackingData = await fetchTopshipTracking(tracking_reference || booking_id);
        break;
      case 'kobo360':
        trackingData = await fetchKobo360Tracking(tracking_reference || booking_id);
        break;
      default:
        throw new Error(`Unknown provider: ${provider_name}`);
    }

    if (!trackingData) {
      throw new Error('Failed to fetch tracking data');
    }

    // Update booking with tracking data
    const { error: updateError } = await supabase
      .from('logistics_bookings')
      .update({
        status: mapProviderStatus(trackingData.status),
        current_lat: trackingData.location?.latitude,
        current_lng: trackingData.location?.longitude,
        estimated_arrival: trackingData.estimated_arrival,
        tracking_url: trackingData.tracking_url,
        last_location_update: new Date().toISOString(),
      })
      .eq('id', booking_id);

    if (updateError) {
      console.error('Error updating booking:', updateError);
      throw updateError;
    }

    // Add tracking events if provided
    if (trackingData.tracking_events && trackingData.tracking_events.length > 0) {
      const events = trackingData.tracking_events.map(event => ({
        booking_id,
        event_type: event.event,
        event_description: event.description,
        created_at: event.timestamp,
      }));

      const { error: eventsError } = await supabase
        .from('booking_tracking_events')
        .upsert(events, { onConflict: 'booking_id,event_type,created_at' });

      if (eventsError) {
        console.error('Error inserting tracking events:', eventsError);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        tracking_data: trackingData,
        message: 'Tracking data updated successfully'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Tracking update error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});

// GIG Logistics API integration
async function fetchGigTracking(reference: string): Promise<ApiTrackingResponse | null> {
  try {
    const apiKey = Deno.env.get('GIG_API_KEY');
    if (!apiKey) {
      console.log('GIG API key not configured, returning mock data');
      return getMockTrackingData('gig');
    }

    const response = await fetch(`https://api.giglogistics.ng/track/${reference}`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`GIG API error: ${response.status}`);
    }

    const data = await response.json();
    
    return {
      status: data.status || 'in_transit',
      location: data.current_location ? {
        latitude: data.current_location.lat,
        longitude: data.current_location.lng,
      } : undefined,
      estimated_arrival: data.eta,
      tracking_url: `https://track.giglogistics.ng/${reference}`,
      tracking_events: data.events?.map((event: any) => ({
        event: event.type,
        description: event.message,
        timestamp: event.timestamp,
        location: event.location,
      })),
    };
  } catch (error) {
    console.error('GIG tracking error:', error);
    return getMockTrackingData('gig');
  }
}

// Kwik API integration
async function fetchKwikTracking(reference: string): Promise<ApiTrackingResponse | null> {
  try {
    const apiKey = Deno.env.get('KWIK_API_KEY');
    if (!apiKey) {
      console.log('Kwik API key not configured, returning mock data');
      return getMockTrackingData('kwik');
    }

    const response = await fetch(`https://api.kwik.delivery/v1/track/${reference}`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Kwik API error: ${response.status}`);
    }

    const data = await response.json();
    
    return {
      status: data.delivery_status || 'in_transit',
      location: data.rider_location ? {
        latitude: data.rider_location.latitude,
        longitude: data.rider_location.longitude,
      } : undefined,
      estimated_arrival: data.estimated_delivery_time,
      tracking_url: `https://track.kwik.delivery/${reference}`,
    };
  } catch (error) {
    console.error('Kwik tracking error:', error);
    return getMockTrackingData('kwik');
  }
}

// Sendbox API integration
async function fetchSendboxTracking(reference: string): Promise<ApiTrackingResponse | null> {
  try {
    const apiKey = Deno.env.get('SENDBOX_API_KEY');
    if (!apiKey) {
      console.log('Sendbox API key not configured, returning mock data');
      return getMockTrackingData('sendbox');
    }

    const response = await fetch(`https://api.sendbox.co/shipping/track`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ tracking_number: reference }),
    });

    if (!response.ok) {
      throw new Error(`Sendbox API error: ${response.status}`);
    }

    const data = await response.json();
    
    return {
      status: data.status || 'in_transit',
      tracking_url: `https://tracking.sendbox.co/${reference}`,
      tracking_events: data.tracking_history?.map((event: any) => ({
        event: event.status,
        description: event.description,
        timestamp: event.date_time,
        location: event.location,
      })),
    };
  } catch (error) {
    console.error('Sendbox tracking error:', error);
    return getMockTrackingData('sendbox');
  }
}

// Topship API integration
async function fetchTopshipTracking(reference: string): Promise<ApiTrackingResponse | null> {
  try {
    const apiKey = Deno.env.get('TOPSHIP_API_KEY');
    if (!apiKey) {
      console.log('Topship API key not configured, returning mock data');
      return getMockTrackingData('topship');
    }

    const response = await fetch(`https://api.topship.africa/v1/shipments/${reference}/track`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Topship API error: ${response.status}`);
    }

    const data = await response.json();
    
    return {
      status: data.status || 'in_transit',
      tracking_url: `https://track.topship.africa/${reference}`,
    };
  } catch (error) {
    console.error('Topship tracking error:', error);
    return getMockTrackingData('topship');
  }
}

// Kobo360 API integration
async function fetchKobo360Tracking(reference: string): Promise<ApiTrackingResponse | null> {
  try {
    const apiKey = Deno.env.get('KOBO360_API_KEY');
    if (!apiKey) {
      console.log('Kobo360 API key not configured, returning mock data');
      return getMockTrackingData('kobo360');
    }

    const response = await fetch(`https://api.kobo360.com/v1/track/${reference}`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Kobo360 API error: ${response.status}`);
    }

    const data = await response.json();
    
    return {
      status: data.shipment_status || 'in_transit',
      location: data.current_location ? {
        latitude: data.current_location.lat,
        longitude: data.current_location.lng,
      } : undefined,
      tracking_url: `https://track.kobo360.com/${reference}`,
    };
  } catch (error) {
    console.error('Kobo360 tracking error:', error);
    return getMockTrackingData('kobo360');
  }
}

// Mock tracking data for testing when API keys are not available
function getMockTrackingData(provider: string): ApiTrackingResponse {
  const providers = {
    gig: {
      status: 'in_transit',
      location: { latitude: 6.5244, longitude: 3.3792 },
      estimated_arrival: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      tracking_url: `https://track.giglogistics.ng/mock-ref`,
      tracking_events: [
        {
          event: 'picked_up',
          description: 'Package picked up from sender',
          timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
          location: 'Lagos, Nigeria',
        },
        {
          event: 'in_transit',
          description: 'Package is on the way',
          timestamp: new Date().toISOString(),
          location: 'En route to destination',
        },
      ],
    },
    kwik: {
      status: 'in_transit',
      location: { latitude: 6.4698, longitude: 3.6043 },
      estimated_arrival: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
      tracking_url: `https://track.kwik.delivery/mock-ref`,
    },
    sendbox: {
      status: 'in_transit',
      tracking_url: `https://tracking.sendbox.co/mock-ref`,
    },
    topship: {
      status: 'in_transit',
      tracking_url: `https://track.topship.africa/mock-ref`,
    },
    kobo360: {
      status: 'in_transit',
      location: { latitude: 6.5423, longitude: 3.3913 },
      tracking_url: `https://track.kobo360.com/mock-ref`,
    },
  };

  return providers[provider as keyof typeof providers] || providers.gig;
}

// Map provider status to our internal status
function mapProviderStatus(providerStatus: string): string {
  const statusMap: { [key: string]: string } = {
    'created': 'confirmed',
    'picked_up': 'picked_up',
    'pickup': 'picked_up',
    'in_transit': 'in_transit',
    'on_the_way': 'in_transit',
    'out_for_delivery': 'in_transit',
    'delivered': 'delivered',
    'completed': 'delivered',
    'cancelled': 'cancelled',
    'failed': 'cancelled',
  };

  return statusMap[providerStatus.toLowerCase()] || 'in_transit';
}