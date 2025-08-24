import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy?: number;
  speed?: number;
  heading?: number;
}

interface LocationUpdate {
  provider_id: string;
  booking_id?: string;
  location: LocationData;
}

export const useLocationTracking = (providerId?: string, bookingId?: string) => {
  const [isTracking, setIsTracking] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<LocationData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const watchId = useRef<number | null>(null);
  const { toast } = useToast();

  // Start location tracking for providers
  const startTracking = async () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser');
      return;
    }

    if (!providerId) {
      setError('Provider ID is required for tracking');
      return;
    }

    try {
      setIsTracking(true);
      setError(null);

      // Get initial position
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const location: LocationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            speed: position.coords.speed || undefined,
            heading: position.coords.heading || undefined,
          };

          setCurrentLocation(location);
          await updateProviderLocation(location);
        },
        (error) => {
          setError(`Failed to get initial location: ${error.message}`);
          setIsTracking(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        }
      );

      // Start watching position
      watchId.current = navigator.geolocation.watchPosition(
        async (position) => {
          const location: LocationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            speed: position.coords.speed || undefined,
            heading: position.coords.heading || undefined,
          };

          setCurrentLocation(location);
          await updateProviderLocation(location);
        },
        (error) => {
          console.error('Location tracking error:', error);
          if (error.code === error.PERMISSION_DENIED) {
            setError('Location permission denied. Please enable location access.');
            toast({
              title: 'Location Access Required',
              description: 'Please enable location access to track deliveries.',
              variant: 'destructive',
            });
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 30000,
          maximumAge: 10000, // Update every 10 seconds
        }
      );
    } catch (error) {
      console.error('Error starting location tracking:', error);
      setError('Failed to start location tracking');
      setIsTracking(false);
    }
  };

  // Stop location tracking
  const stopTracking = async () => {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }

    setIsTracking(false);
    setCurrentLocation(null);

    // Update provider as offline if they have a provider ID
    if (providerId) {
      try {
        await supabase
          .from('logistics_providers')
          .update({
            is_online: false,
            last_seen: new Date().toISOString(),
          })
          .eq('id', providerId);
      } catch (error) {
        console.error('Error updating provider status:', error);
      }
    }
  };

  // Update provider location in database
  const updateProviderLocation = async (location: LocationData) => {
    if (!providerId) return;

    try {
      // Update provider's current location
      await supabase
        .from('logistics_providers')
        .update({
          current_lat: location.latitude,
          current_lng: location.longitude,
          is_online: true,
          last_seen: new Date().toISOString(),
        })
        .eq('id', providerId);

      // Update booking location if there's an active booking
      if (bookingId) {
        await supabase
          .from('logistics_bookings')
          .update({
            current_lat: location.latitude,
            current_lng: location.longitude,
            last_location_update: new Date().toISOString(),
          })
          .eq('id', bookingId);

        // Add to location history
        await supabase
          .from('provider_location_history')
          .insert({
            provider_id: providerId,
            booking_id: bookingId,
            latitude: location.latitude,
            longitude: location.longitude,
            speed: location.speed,
            heading: location.heading,
            accuracy: location.accuracy,
          });
      }
    } catch (error) {
      console.error('Error updating provider location:', error);
    }
  };

  // Manual location update (for when GPS is not available)
  const updateLocationManually = async (status: string, description: string) => {
    if (!bookingId) return;

    try {
      await supabase
        .from('booking_tracking_events')
        .insert({
          booking_id: bookingId,
          event_type: status,
          event_description: description,
          location_lat: currentLocation?.latitude,
          location_lng: currentLocation?.longitude,
        });

      toast({
        title: 'Status Updated',
        description: `Booking status updated: ${description}`,
      });
    } catch (error) {
      console.error('Error updating booking status:', error);
      toast({
        title: 'Update Failed',
        description: 'Failed to update booking status.',
        variant: 'destructive',
      });
    }
  };

  // Request permission for location access
  const requestLocationPermission = async (): Promise<boolean> => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported');
      return false;
    }

    try {
      const permission = await navigator.permissions.query({ name: 'geolocation' });
      
      if (permission.state === 'granted') {
        return true;
      } else if (permission.state === 'prompt') {
        // Try to get current position to trigger permission prompt
        return new Promise((resolve) => {
          navigator.geolocation.getCurrentPosition(
            () => resolve(true),
            () => resolve(false),
            { enableHighAccuracy: true, timeout: 5000 }
          );
        });
      } else {
        setError('Location permission denied');
        return false;
      }
    } catch (error) {
      console.error('Error checking location permission:', error);
      return false;
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchId.current !== null) {
        navigator.geolocation.clearWatch(watchId.current);
      }
    };
  }, []);

  return {
    isTracking,
    currentLocation,
    error,
    startTracking,
    stopTracking,
    updateLocationManually,
    requestLocationPermission,
    clearError: () => setError(null),
  };
};