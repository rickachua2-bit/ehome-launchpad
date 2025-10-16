import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  property_type: string;
  availability: string;
  bedrooms?: number;
  bathrooms?: number;
  size_sqft?: number;
  location: string;
  latitude?: number;
  longitude?: number;
  images: string[];
  amenities: string[];
  is_verified: boolean;
  agent_id?: string;
  created_at: string;
  updated_at: string;
  listing_type?: string;
  inspection_fee?: number;
  // New advanced filtering fields
  furnishing?: 'furnished' | 'semi-furnished' | 'unfurnished';
  is_newly_built?: boolean;
  min_inspection_fee?: number;
  max_inspection_fee?: number;
  // Dynamic listing type details
  rent_details?: {
    rent_amount: number;
    payment_frequency: string;
    security_deposit?: number;
  };
  sale_details?: {
    sale_price: number;
  };
  rent_to_own_details?: {
    monthly_rent: number;
    equity_percentage: number;
    duration_years: number;
    default_penalty?: number;
  };
  pay_to_own_details?: {
    down_payment_percentage: number;
    installment_duration_months: number;
    interest_rate_3_months: number;
    interest_rate_6_months: number;
    interest_rate_12_months: number;
    default_policy?: string;
  };
  service_apartment_details?: {
    daily_rate: number;
    weekly_rate?: number;
    monthly_rate?: number;
    caution_fee: number;
    min_stay_duration?: number;
  };
  // Dynamic pricing fields
  weekday_rate?: number;
  weekend_rate?: number;
  peak_season_rates?: any[];
  agents?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    profile_image?: string;
    bio?: string;
    is_verified: boolean;
    rating: number;
    total_reviews: number;
  };
}

export interface PropertyFilters {
  location?: string;
  propertyType?: string;
  listingType?: string | string[]; // Multi-select support
  availability?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  agentTrustLevel?: string;
  // New advanced filters
  furnishing?: string;
  isNewlyBuilt?: boolean;
  minInspectionFee?: number;
  maxInspectionFee?: number;
  searchQuery?: string; // Free-text search
}

export const useProperties = (filters?: PropertyFilters) => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProperties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    filters?.location,
    filters?.propertyType,
    filters?.listingType,
    filters?.availability,
    filters?.minPrice,
    filters?.maxPrice,
    filters?.bedrooms,
    filters?.bathrooms,
    filters?.agentTrustLevel,
    filters?.furnishing,
    filters?.isNewlyBuilt,
    filters?.minInspectionFee,
    filters?.maxInspectionFee,
    filters?.searchQuery
  ]);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('properties')
        .select(`
          *,
          agents (
            id,
            name,
            email,
            phone,
            profile_image,
            bio,
            is_verified,
            rating,
            total_reviews
          )
        `);

      // Apply filters
      if (filters) {
        // Location filter
        if (filters.location) {
          query = query.ilike('location', `%${filters.location}%`);
        }
        
        // Price range filters
        if (filters.minPrice) {
          query = query.gte('price', filters.minPrice);
        }
        if (filters.maxPrice) {
          query = query.lte('price', filters.maxPrice);
        }
        
        // Property type filter
        if (filters.propertyType) {
          query = query.eq('property_type', filters.propertyType);
        }
        
        // Listing type filter (supports multi-select)
        if (filters.listingType) {
          if (Array.isArray(filters.listingType)) {
            query = query.in('listing_type', filters.listingType);
          } else {
            query = query.eq('listing_type', filters.listingType);
          }
        }
        
        // Bedrooms and bathrooms filters
        if (filters.bedrooms) {
          query = query.gte('bedrooms', filters.bedrooms);
        }
        if (filters.bathrooms) {
          query = query.gte('bathrooms', filters.bathrooms);
        }
        
        // Availability filter
        if (filters.availability) {
          query = query.eq('availability', filters.availability);
        }
        
        // New advanced filters
        if (filters.furnishing) {
          query = query.eq('furnishing', filters.furnishing);
        }
        
        if (filters.isNewlyBuilt !== undefined) {
          query = query.eq('is_newly_built', filters.isNewlyBuilt);
        }
        
        // Inspection fee range
        if (filters.minInspectionFee) {
          query = query.gte('min_inspection_fee', filters.minInspectionFee);
        }
        if (filters.maxInspectionFee) {
          query = query.lte('max_inspection_fee', filters.maxInspectionFee);
        }
        
        // Free-text search query
        if (filters.searchQuery) {
          query = query.or(`title.ilike.%${filters.searchQuery}%,description.ilike.%${filters.searchQuery}%,location.ilike.%${filters.searchQuery}%`);
        }
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      
      // Transform the data to ensure proper typing
      const transformedData = (data || []).map(property => ({
        ...property,
        service_apartment_details: typeof property.service_apartment_details === 'string' 
          ? JSON.parse(property.service_apartment_details as string)
          : property.service_apartment_details,
        weekday_rate: property.weekday_rate || null,
        weekend_rate: property.weekend_rate || null,
        peak_season_rates: property.peak_season_rates || []
      })) as Property[];
      
      setProperties(transformedData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return { properties, loading, error, refetch: fetchProperties };
};

export const useProperty = (id: string) => {
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchProperty();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchProperty = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('properties')
        .select(`
          *,
          agents (
            id,
            name,
            email,
            phone,
            profile_image,
            bio,
            is_verified,
            rating,
            total_reviews
          )
        `)
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      
      // Transform the data to ensure proper typing
      if (data) {
        const transformedProperty = {
          ...data,
          service_apartment_details: typeof data.service_apartment_details === 'string' 
            ? JSON.parse(data.service_apartment_details as string)
            : data.service_apartment_details,
          weekday_rate: data.weekday_rate || null,
          weekend_rate: data.weekend_rate || null,
          peak_season_rates: data.peak_season_rates || []
        } as Property;
        setProperty(transformedProperty);
      } else {
        setProperty(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return { property, loading, error, refetch: fetchProperty };
};