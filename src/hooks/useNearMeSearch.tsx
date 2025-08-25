import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { useToast } from '@/hooks/use-toast';
import type { Property } from '@/hooks/useProperties';

interface NearMeProperty extends Property {
  distance_km: number;
}

interface LocationCoordinates {
  lat: number;
  lng: number;
}

interface NearMeFilters {
  propertyType?: string;
  listingType?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
}

export const useNearMeSearch = () => {
  const [properties, setProperties] = useState<NearMeProperty[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<LocationCoordinates | null>(null);
  const [locationPermission, setLocationPermission] = useState<'granted' | 'denied' | 'prompt'>('prompt');
  const { user } = useCustomAuth();
  const { toast } = useToast();

  // Get user's current location
  const getCurrentLocation = (): Promise<LocationCoordinates> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(coords);
          setLocationPermission('granted');
          resolve(coords);
        },
        (error) => {
          setLocationPermission('denied');
          let errorMessage = 'Unable to retrieve your location';
          
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Location permission denied by user';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Location information is unavailable';
              break;
            case error.TIMEOUT:
              errorMessage = 'Location request timed out';
              break;
          }
          
          reject(new Error(errorMessage));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // Cache location for 5 minutes
        }
      );
    });
  };

  // Search properties near a location
  const searchNearMe = async (
    coordinates: LocationCoordinates,
    radius: number = 10,
    filters?: NearMeFilters
  ) => {
    try {
      setLoading(true);
      setError(null);

      // Call Supabase RPC function for location-based search
      const { data, error: searchError } = await supabase.rpc(
        'search_properties_near_location',
        {
          search_lat: coordinates.lat,
          search_lng: coordinates.lng,
          radius_km: radius,
          property_type_param: filters?.propertyType || null,
          listing_type_param: filters?.listingType || null,
          min_price_param: filters?.minPrice || null,
          max_price_param: filters?.maxPrice || null,
          bedrooms_param: filters?.bedrooms || null
        }
      );

      if (searchError) {
        throw searchError;
      }

      // Transform the data to match our Property interface
      const transformedProperties: NearMeProperty[] = Array.isArray(data) ? data.map((item: any) => ({
        id: item.property_id,
        title: item.title,
        description: item.description,
        price: item.price,
        location: item.location,
        property_type: item.property_type,
        availability: item.listing_type,
        listing_type: item.listing_type,
        bedrooms: item.bedrooms,
        bathrooms: item.bathrooms,
        size_sqft: item.size_sqft,
        latitude: item.latitude,
        longitude: item.longitude,
        distance_km: parseFloat(item.distance_km),
        images: item.images || [],
        amenities: item.amenities || [],
        is_verified: item.agent_verified || false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        agents: item.agent_name ? {
          id: '',
          name: item.agent_name,
          email: '',
          is_verified: item.agent_verified || false,
          rating: 0,
          total_reviews: 0
        } : undefined
      })) : [];

      setProperties(transformedProperties);

      // Track analytics if user is logged in
      if (user && transformedProperties.length > 0) {
        await Promise.all(
          transformedProperties.slice(0, 10).map(property =>
            supabase.from('property_location_analytics').insert({
              property_id: property.id,
              user_id: user.id,
              discovery_method: 'near_me',
              user_lat: coordinates.lat,
              user_lng: coordinates.lng,
              distance_km: property.distance_km,
              search_radius: radius
            })
          )
        );
      }

      toast({
        title: "Properties Found",
        description: `Found ${transformedProperties.length} properties within ${radius}km of your location.`
      });

      return transformedProperties;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to search nearby properties';
      setError(errorMessage);
      toast({
        title: "Search Failed",
        description: errorMessage,
        variant: "destructive"
      });
      return [];
    } finally {
      setLoading(false);
    }
  };

  // Search with user's current location
  const searchNearCurrentLocation = async (radius: number = 10, filters?: NearMeFilters) => {
    try {
      let coordinates = userLocation;
      
      if (!coordinates) {
        coordinates = await getCurrentLocation();
      }

      return await searchNearMe(coordinates, radius, filters);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get location';
      setError(errorMessage);
      toast({
        title: "Location Error",
        description: errorMessage,
        variant: "destructive"
      });
      return [];
    }
  };

  // Get distance between two points
  const calculateDistance = (
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number
  ): number => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Format distance for display
  const formatDistance = (distanceKm: number): string => {
    if (distanceKm < 1) {
      return `${Math.round(distanceKm * 1000)}m away`;
    }
    return `${distanceKm.toFixed(1)}km away`;
  };

  return {
    properties,
    loading,
    error,
    userLocation,
    locationPermission,
    getCurrentLocation,
    searchNearMe,
    searchNearCurrentLocation,
    calculateDistance,
    formatDistance
  };
};