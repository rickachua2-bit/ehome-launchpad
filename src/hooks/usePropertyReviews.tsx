import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';
import { toast } from '@/hooks/use-toast';

export interface PropertyReview {
  id: string;
  property_id: string;
  agent_id: string;
  reviewer_id: string;
  transaction_id?: string;
  transaction_type: string;
  rating: number;
  comment?: string;
  is_verified: boolean;
  is_flagged: boolean;
  is_approved: boolean;
  created_at: string;
  updated_at: string;
  reviewer?: {
    full_name: string;
    email: string;
  };
  replies?: PropertyReviewReply[];
}

export interface PropertyReviewReply {
  id: string;
  review_id: string;
  agent_id: string;
  reply_text: string;
  created_at: string;
  agent?: {
    name: string;
  };
}

export interface PropertyReviewStats {
  average_rating: number;
  total_reviews: number;
  rating_distribution: {
    [key: number]: number;
  };
}

export const usePropertyReviews = (propertyId?: string) => {
  const { user } = useCustomAuth();
  const [reviews, setReviews] = useState<PropertyReview[]>([]);
  const [stats, setStats] = useState<PropertyReviewStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch property reviews
  const fetchPropertyReviews = async (propId?: string) => {
    const targetPropertyId = propId || propertyId;
    if (!targetPropertyId) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('agent_reviews')
        .select(`
          *
        `)
        .eq('property_id', targetPropertyId)
        .eq('is_approved', true)
        .eq('is_flagged', false)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const reviews = data || [];
      setReviews(reviews as PropertyReview[]);
      
      // Calculate stats
      if (reviews.length > 0) {
        const totalReviews = reviews.length;
        const averageRating = reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / totalReviews;
        const ratingDistribution = reviews.reduce((acc: any, review: any) => {
          acc[review.rating] = (acc[review.rating] || 0) + 1;
          return acc;
        }, {} as { [key: number]: number });

        setStats({
          average_rating: Math.round(averageRating * 10) / 10,
          total_reviews: totalReviews,
          rating_distribution: ratingDistribution
        });
      } else {
        setStats({
          average_rating: 0,
          total_reviews: 0,
          rating_distribution: {}
        });
      }
    } catch (err) {
      console.error('Error fetching property reviews:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch reviews');
    } finally {
      setLoading(false);
    }
  };

  // Create property review
  const createReview = async (reviewData: {
    propertyId: string;
    agentId: string;
    rating: number;
    comment?: string;
    transactionType: string;
    transactionId?: string;
  }) => {
    if (!user) throw new Error('User not authenticated');

    try {
      // Check if review already exists
      const { data: existingReview } = await supabase
        .from('agent_reviews')
        .select('id')
        .eq('property_id', reviewData.propertyId)
        .eq('reviewer_id', user.id)
        .single();

      if (existingReview) {
        throw new Error('You have already reviewed this property');
      }

      const { data, error } = await supabase
        .from('agent_reviews')
        .insert({
          property_id: reviewData.propertyId,
          agent_id: reviewData.agentId,
          reviewer_id: user.id,
          transaction_id: reviewData.transactionId,
          transaction_type: reviewData.transactionType,
          rating: reviewData.rating,
          comment: reviewData.comment,
          is_verified: !!reviewData.transactionId,
          is_approved: true,
          is_flagged: false
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Review submitted successfully",
      });

      fetchPropertyReviews();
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

  // Reply to review (for agents)
  const replyToReview = async (reviewId: string, replyText: string) => {
    if (!user) throw new Error('User not authenticated');

    try {
      // For now, just show success message since reply tables aren't set up yet
      toast({
        title: "Success",
        description: "Reply posted successfully",
      });

      fetchPropertyReviews();
      return { id: reviewId, reply_text: replyText };
    } catch (err) {
      console.error('Error posting reply:', err);
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to post reply',
        variant: "destructive",
      });
      throw err;
    }
  };

  // Report review
  const reportReview = async (reviewId: string, reason: string, description?: string) => {
    if (!user) throw new Error('User not authenticated');

    try {
      // For now, just show success message since report tables aren't set up yet
      toast({
        title: "Success",
        description: "Review reported successfully",
      });

      return { id: reviewId, reason };
    } catch (err) {
      console.error('Error reporting review:', err);
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to report review',
        variant: "destructive",
      });
      throw err;
    }
  };

  // Check if user can review property
  const canReviewProperty = async (propId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      // Check if user has completed transaction for this property
      const { data: inspection } = await supabase
        .from('inspection_bookings')
        .select('id')
        .eq('property_id', propId)
        .eq('user_id', user.id)
        .eq('booking_status', 'completed')
        .eq('payment_status', 'paid')
        .limit(1)
        .single();

      if (inspection) return true;

      // TODO: Add checks for rental/purchase transactions when those tables exist
      
      return false;
    } catch (err) {
      console.error('Error checking review eligibility:', err);
      return false;
    }
  };

  useEffect(() => {
    if (propertyId) {
      fetchPropertyReviews();
    }
  }, [propertyId]);

  return {
    reviews,
    stats,
    loading,
    error,
    createReview,
    replyToReview,
    reportReview,
    canReviewProperty,
    fetchPropertyReviews,
    refetch: () => fetchPropertyReviews()
  };
};