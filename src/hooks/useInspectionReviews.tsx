import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';
import { toast } from '@/hooks/use-toast';

export interface InspectionReview {
  id: string;
  inspection_booking_id: string;
  reviewer_id: string;
  agent_id: string;
  rating: number;
  review_text?: string;
  response_time_rating?: number;
  professionalism_rating?: number;
  punctuality_rating?: number;
  created_at: string;
  updated_at: string;
}

export interface AgentPerformanceMetrics {
  id: string;
  agent_id: string;
  total_reviews: number;
  average_rating: number;
  total_inspections: number;
  completed_inspections: number;
  cancelled_inspections: number;
  no_show_count: number;
  response_rate: number;
  last_updated_properties: number;
  subscription_tier: string;
  penalty_points: number;
  created_at: string;
  updated_at: string;
}

export const useInspectionReviews = () => {
  const { user } = useCustomAuth();
  const [reviews, setReviews] = useState<InspectionReview[]>([]);
  const [agentMetrics, setAgentMetrics] = useState<AgentPerformanceMetrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch reviews for current user (as reviewer)
  const fetchUserReviews = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('inspection_reviews')
        .select(`
          *,
          inspection_bookings:inspection_booking_id(
            booking_reference,
            scheduled_date,
            properties:property_id(title, location)
          )
        `)
        .eq('reviewer_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReviews(data || []);
    } catch (err) {
      console.error('Error fetching user reviews:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch reviews');
    } finally {
      setLoading(false);
    }
  };

  // Fetch reviews for an agent
  const fetchAgentReviews = async (agentId: string) => {
    try {
      const { data, error } = await supabase
        .from('inspection_reviews')
        .select(`
          *,
          reviewer:reviewer_id(full_name),
          inspection_bookings:inspection_booking_id(
            booking_reference,
            scheduled_date,
            properties:property_id(title, location)
          )
        `)
        .eq('agent_id', agentId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('Error fetching agent reviews:', err);
      return [];
    }
  };

  // Fetch agent performance metrics
  const fetchAgentMetrics = async (agentId?: string) => {
    const targetId = agentId || user?.id;
    if (!targetId) return;

    try {
      const { data, error } = await supabase
        .from('agent_performance_metrics')
        .select('*')
        .eq('agent_id', targetId)
        .single();

      if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "no rows returned"
      
      if (!agentId) {
        setAgentMetrics(data);
      }
      return data;
    } catch (err) {
      console.error('Error fetching agent metrics:', err);
      return null;
    }
  };

  // Create inspection review
  const createReview = async (reviewData: {
    inspectionBookingId: string;
    agentId: string;
    rating: number;
    reviewText?: string;
    responseTimeRating?: number;
    professionalismRating?: number;
    punctualityRating?: number;
  }) => {
    if (!user) throw new Error('User not authenticated');

    try {
      // Check if review already exists
      const { data: existingReview } = await supabase
        .from('inspection_reviews')
        .select('id')
        .eq('inspection_booking_id', reviewData.inspectionBookingId)
        .eq('reviewer_id', user.id)
        .single();

      if (existingReview) {
        throw new Error('Review already exists for this inspection');
      }

      const { data, error } = await supabase
        .from('inspection_reviews')
        .insert({
          inspection_booking_id: reviewData.inspectionBookingId,
          reviewer_id: user.id,
          agent_id: reviewData.agentId,
          rating: reviewData.rating,
          review_text: reviewData.reviewText,
          response_time_rating: reviewData.responseTimeRating,
          professionalism_rating: reviewData.professionalismRating,
          punctuality_rating: reviewData.punctualityRating
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Review submitted successfully",
      });

      fetchUserReviews();
      return data;
    } catch (err) {
      console.error('Error creating review:', err);
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to submit review',
        variant: "destructive",
      });
      throw err;
    }
  };

  // Update inspection review
  const updateReview = async (reviewId: string, updates: Partial<InspectionReview>) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const { data, error } = await supabase
        .from('inspection_reviews')
        .update(updates)
        .eq('id', reviewId)
        .eq('reviewer_id', user.id)
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Review updated successfully",
      });

      fetchUserReviews();
      return data;
    } catch (err) {
      console.error('Error updating review:', err);
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to update review',
        variant: "destructive",
      });
      throw err;
    }
  };

  // Check if user can review an inspection
  const canReviewInspection = async (inspectionBookingId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      // Check if inspection is completed
      const { data: booking, error: bookingError } = await supabase
        .from('inspection_bookings')
        .select('booking_status, user_id')
        .eq('id', inspectionBookingId)
        .single();

      if (bookingError || !booking) return false;

      // User must be the one who booked the inspection and it must be completed
      if (booking.user_id !== user.id || booking.booking_status !== 'completed') {
        return false;
      }

      // Check if review already exists
      const { data: existingReview } = await supabase
        .from('inspection_reviews')
        .select('id')
        .eq('inspection_booking_id', inspectionBookingId)
        .eq('reviewer_id', user.id)
        .single();

      return !existingReview;
    } catch (err) {
      console.error('Error checking review eligibility:', err);
      return false;
    }
  };

  useEffect(() => {
    if (user) {
      fetchUserReviews();
      fetchAgentMetrics();
    }
  }, [user]);

  return {
    reviews,
    agentMetrics,
    loading,
    error,
    createReview,
    updateReview,
    fetchAgentReviews,
    fetchAgentMetrics,
    canReviewInspection,
    refetch: () => {
      fetchUserReviews();
      fetchAgentMetrics();
    }
  };
};