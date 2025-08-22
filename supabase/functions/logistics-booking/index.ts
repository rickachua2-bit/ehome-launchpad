import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface LogisticsBookingRequest {
  pickup_address: string;
  pickup_latitude?: number;
  pickup_longitude?: number;
  delivery_address: string;
  delivery_latitude?: number;
  delivery_longitude?: number;
  pickup_date: string;
  pickup_time: string;
  service_type: 'moving' | 'delivery' | 'long_haul';
  vehicle_type: 'van' | 'truck' | 'pickup';
  items_description: string;
  estimated_weight?: number;
  estimated_volume?: number;
  contact_name: string;
  contact_phone: string;
  special_instructions?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    // Get authenticated user
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Authentication required');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data } = await supabase.auth.getUser(token);
    const user = data.user;

    if (!user) {
      throw new Error('User not authenticated');
    }

    const bookingData: LogisticsBookingRequest = await req.json();
    const {
      pickup_address,
      pickup_latitude,
      pickup_longitude,
      delivery_address,
      delivery_latitude,
      delivery_longitude,
      pickup_date,
      pickup_time,
      service_type,
      vehicle_type,
      items_description,
      estimated_weight,
      estimated_volume,
      contact_name,
      contact_phone,
      special_instructions
    } = bookingData;

    // Validate required fields
    if (!pickup_address || !delivery_address || !pickup_date || !pickup_time || 
        !service_type || !vehicle_type || !contact_name || !contact_phone) {
      throw new Error('Missing required booking information');
    }

    console.log('Processing logistics booking:', { 
      service_type, 
      vehicle_type, 
      user_id: user.id 
    });

    // Calculate distance if coordinates are provided
    let distance_km = 0;
    let estimated_duration = 0;
    
    if (pickup_latitude && pickup_longitude && delivery_latitude && delivery_longitude) {
      try {
        // Use Google Maps Distance Matrix API
        const distanceResponse = await fetch(
          `https://maps.googleapis.com/maps/api/distancematrix/json?` +
          `origins=${pickup_latitude},${pickup_longitude}&` +
          `destinations=${delivery_latitude},${delivery_longitude}&` +
          `units=metric&mode=driving&` +
          `key=${Deno.env.get('GOOGLE_MAPS_API_KEY')}`
        );

        const distanceData = await distanceResponse.json();
        
        if (distanceData.status === 'OK' && distanceData.rows[0]?.elements[0]?.status === 'OK') {
          const element = distanceData.rows[0].elements[0];
          distance_km = Math.round(element.distance.value / 1000 * 100) / 100; // Convert to km
          estimated_duration = Math.round(element.duration.value / 60); // Convert to minutes
        }
      } catch (error) {
        console.error('Error calculating distance:', error);
        // Continue without distance - can be calculated later
      }
    }

    // Calculate pricing based on Nigerian market rates
    const calculatePricing = (distance: number, vehicleType: string, serviceType: string) => {
      let basePrice = 0;
      let pricePerKm = 0;

      // Base prices in Naira
      switch (vehicleType) {
        case 'van':
          basePrice = 8000;
          pricePerKm = 150;
          break;
        case 'truck':
          basePrice = 15000;
          pricePerKm = 250;
          break;
        case 'pickup':
          basePrice = 5000;
          pricePerKm = 100;
          break;
      }

      // Service type multipliers
      const serviceMultiplier = {
        'moving': 1.5,
        'delivery': 1.0,
        'long_haul': 2.0
      };

      const distancePrice = distance * pricePerKm;
      const fuelSurcharge = distance * 50; // ₦50 per km fuel surcharge
      const subtotal = (basePrice + distancePrice + fuelSurcharge) * serviceMultiplier[serviceType];
      
      return {
        base_price: basePrice,
        distance_price: distancePrice,
        fuel_surcharge: fuelSurcharge,
        total_amount: Math.round(subtotal)
      };
    };

    const pricing = calculatePricing(distance_km, vehicle_type, service_type);
    const bookingReference = `LB${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    // Store booking in database
    const supabaseService = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    const bookingRecord = {
      booking_reference: bookingReference,
      customer_id: user.id,
      pickup_address,
      pickup_latitude,
      pickup_longitude,
      delivery_address,
      delivery_latitude,
      delivery_longitude,
      pickup_date,
      pickup_time,
      service_type,
      vehicle_type,
      items_description,
      estimated_weight,
      estimated_volume,
      contact_name,
      contact_phone,
      special_instructions,
      distance_km,
      estimated_duration,
      base_price: pricing.base_price,
      distance_price: pricing.distance_price,
      fuel_surcharge: pricing.fuel_surcharge,
      total_amount: pricing.total_amount,
      status: 'pending',
      payment_status: 'pending'
    };

    const { data: booking, error: bookingError } = await supabaseService
      .from('logistics_bookings')
      .insert(bookingRecord)
      .select()
      .single();

    if (bookingError) {
      console.error('Error creating booking:', bookingError);
      throw new Error('Failed to create booking');
    }

    console.log('Logistics booking created successfully:', { 
      booking_reference: bookingReference,
      total_amount: pricing.total_amount 
    });

    // In a real implementation, you would also:
    // 1. Send booking details to logistics providers (Kwik, Kobo360, etc.)
    // 2. Find available drivers/vehicles
    // 3. Send confirmation SMS/email to customer

    return new Response(
      JSON.stringify({
        success: true,
        booking_reference: bookingReference,
        booking_id: booking.id,
        pricing: {
          base_price: pricing.base_price,
          distance_price: pricing.distance_price,
          fuel_surcharge: pricing.fuel_surcharge,
          total_amount: pricing.total_amount,
          currency: 'NGN'
        },
        details: {
          distance_km,
          estimated_duration_minutes: estimated_duration,
          pickup_address,
          delivery_address,
          service_type,
          vehicle_type
        },
        next_steps: [
          'Payment is required to confirm booking',
          'Driver will be assigned after payment confirmation',
          'You will receive SMS updates on booking status'
        ]
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    );

  } catch (error) {
    console.error('Logistics booking error:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    );
  }
});