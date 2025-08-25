import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';
import { useToast } from './use-toast';

export interface FeaturedListing {
  id: string;
  listing_id: string;
  listing_type: string;
  provider_id: string;
  provider_type: string;
  featured_duration: string;
  price_paid: number;
  started_at: string;
  expires_at: string;
  is_active: boolean;
  payment_reference?: string;
}

export interface FeaturedPricing {
  id: string;
  listing_type: string;
  duration_type: string;
  price: number;
  currency: string;
  is_active: boolean;
}

export function useFeaturedListings(providerType?: string, providerId?: string) {
  const [featuredListings, setFeaturedListings] = useState<FeaturedListing[]>([]);
  const [featuredPricing, setFeaturedPricing] = useState<FeaturedPricing[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useCustomAuth();
  const { toast } = useToast();

  // Fetch featured pricing for all listing types
  const fetchFeaturedPricing = async () => {
    try {
      const { data, error } = await supabase
        .from('featured_pricing')
        .select('*')
        .eq('is_active', true)
        .order('listing_type')
        .order('price');

      if (error) {
        console.error('Error fetching featured pricing:', error);
        return;
      }

      setFeaturedPricing(data || []);
    } catch (error) {
      console.error('Error in fetchFeaturedPricing:', error);
    }
  };

  // Fetch provider's active featured listings
  const fetchFeaturedListings = async () => {
    if (!providerId || !providerType) return;

    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('featured_listings')
        .select('*')
        .eq('provider_id', providerId)
        .eq('provider_type', providerType)
        .eq('is_active', true)
        .gte('expires_at', new Date().toISOString())
        .order('expires_at', { ascending: false });

      if (error) {
        console.error('Error fetching featured listings:', error);
        return;
      }

      setFeaturedListings(data || []);
    } catch (error) {
      console.error('Error in fetchFeaturedListings:', error);
      toast({
        title: "Error",
        description: "Failed to load featured listings",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Get pricing for specific listing type and duration
  const getPricing = (listingType: string, durationType: 'daily' | 'weekly' | 'monthly') => {
    return featuredPricing.find(
      p => p.listing_type === listingType && p.duration_type === durationType
    );
  };

  // Check if a specific listing is currently featured
  const isListingFeatured = (listingId: string, listingType: string) => {
    return featuredListings.some(
      fl => fl.listing_id === listingId && 
           fl.listing_type === listingType && 
           fl.is_active && 
           new Date(fl.expires_at) > new Date()
    );
  };

  // Get featured listing details for a specific listing
  const getFeaturedListingDetails = (listingId: string, listingType: string) => {
    return featuredListings.find(
      fl => fl.listing_id === listingId && 
           fl.listing_type === listingType && 
           fl.is_active && 
           new Date(fl.expires_at) > new Date()
    );
  };

  // Get days remaining for a featured listing
  const getDaysRemaining = (featuredListing: FeaturedListing) => {
    const expiresAt = new Date(featuredListing.expires_at);
    const now = new Date();
    const diffTime = expiresAt.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return Math.max(0, diffDays);
  };

  // Create a new featured listing
  const createFeaturedListing = async (
    listingId: string,
    listingType: 'property' | 'service' | 'product' | 'vehicle',
    duration: 'daily' | 'weekly' | 'monthly',
    paymentReference: string
  ) => {
    if (!providerId || !providerType) {
      toast({
        title: "Error",
        description: "Provider information not available",
        variant: "destructive"
      });
      return false;
    }

    try {
      // Get pricing for this listing type and duration
      const pricing = getPricing(listingType, duration);
      if (!pricing) {
        toast({
          title: "Error",
          description: "Pricing not found for this listing type and duration",
          variant: "destructive"
        });
        return false;
      }

      // Calculate expiration date
      const now = new Date();
      const expiresAt = new Date(now);
      
      switch (duration) {
        case 'daily':
          expiresAt.setDate(now.getDate() + 1);
          break;
        case 'weekly':
          expiresAt.setDate(now.getDate() + 7);
          break;
        case 'monthly':
          expiresAt.setMonth(now.getMonth() + 1);
          break;
      }

      const { data, error } = await supabase
        .from('featured_listings')
        .insert({
          listing_id: listingId,
          listing_type: listingType,
          provider_id: providerId,
          provider_type: providerType,
          featured_duration: duration,
          price_paid: pricing.price,
          expires_at: expiresAt.toISOString(),
          payment_reference: paymentReference,
          is_active: true
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating featured listing:', error);
        toast({
          title: "Error",
          description: "Failed to create featured listing",
          variant: "destructive"
        });
        return false;
      }

      // Update the listing's featured status in its respective table
      let updateError;
      switch (listingType) {
        case 'property':
          ({ error: updateError } = await supabase
            .from('properties')
            .update({ 
              is_featured: true, 
              featured_until: expiresAt.toISOString() 
            })
            .eq('id', listingId));
          break;
        case 'service':
          ({ error: updateError } = await supabase
            .from('services')
            .update({ 
              is_featured: true, 
              featured_until: expiresAt.toISOString() 
            })
            .eq('id', listingId));
          break;
        case 'product':
          ({ error: updateError } = await supabase
            .from('products')
            .update({ 
              is_featured: true, 
              featured_until: expiresAt.toISOString() 
            })
            .eq('id', listingId));
          break;
      }

      if (updateError) {
        console.error('Error updating listing featured status:', updateError);
      }

      await fetchFeaturedListings();
      
      toast({
        title: "Success",
        description: `Listing featured successfully for ${duration} duration`,
      });
      
      return true;
    } catch (error) {
      console.error('Error in createFeaturedListing:', error);
      toast({
        title: "Error",
        description: "Failed to create featured listing",
        variant: "destructive"
      });
      return false;
    }
  };

  useEffect(() => {
    fetchFeaturedPricing();
  }, []);

  useEffect(() => {
    if (providerId && providerType) {
      fetchFeaturedListings();
    }
  }, [providerId, providerType]);

  return {
    featuredListings,
    featuredPricing,
    loading,
    getPricing,
    isListingFeatured,
    getFeaturedListingDetails,
    getDaysRemaining,
    createFeaturedListing,
    refetch: fetchFeaturedListings
  };
}