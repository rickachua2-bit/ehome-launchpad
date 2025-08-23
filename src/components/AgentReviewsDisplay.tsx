import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Star, Calendar, User } from 'lucide-react';
import { useInspectionReviews, InspectionReview } from '@/hooks/useInspectionReviews';
import { format } from 'date-fns';

interface AgentReviewsDisplayProps {
  agentId: string;
  showHeader?: boolean;
  maxReviews?: number;
}

export const AgentReviewsDisplay = ({ 
  agentId, 
  showHeader = true, 
  maxReviews 
}: AgentReviewsDisplayProps) => {
  const { fetchAgentReviews, fetchAgentMetrics } = useInspectionReviews();
  const [reviews, setReviews] = useState<InspectionReview[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [reviewsData, metricsData] = await Promise.all([
          fetchAgentReviews(agentId),
          fetchAgentMetrics(agentId)
        ]);
        
        setReviews(maxReviews ? reviewsData.slice(0, maxReviews) : reviewsData);
        setMetrics(metricsData);
      } catch (error) {
        console.error('Error loading agent reviews:', error);
      } finally {
        setLoading(false);
      }
    };

    if (agentId) {
      loadData();
    }
  }, [agentId, maxReviews]);

  const StarRating = ({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) => (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} ${
            star <= rating
              ? 'fill-yellow-400 text-yellow-400'
              : 'text-gray-200'
          }`}
        />
      ))}
      <span className={`ml-1 font-medium ${size === 'sm' ? 'text-sm' : 'text-base'}`}>
        {rating.toFixed(1)}
      </span>
    </div>
  );

  if (loading) {
    return (
      <Card>
        {showHeader && (
          <CardHeader>
            <CardTitle>Reviews & Ratings</CardTitle>
          </CardHeader>
        )}
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-20 bg-muted rounded-lg"></div>
            <div className="h-20 bg-muted rounded-lg"></div>
            <div className="h-20 bg-muted rounded-lg"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      {showHeader && (
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              Reviews & Ratings
            </CardTitle>
            {metrics && (
              <div className="text-right">
                <div className="text-2xl font-bold">
                  {metrics.average_rating?.toFixed(1) || '0.0'}
                </div>
                <div className="text-sm text-muted-foreground">
                  {metrics.total_reviews} review{metrics.total_reviews !== 1 ? 's' : ''}
                </div>
              </div>
            )}
          </div>
        </CardHeader>
      )}

      <CardContent className="space-y-4">
        {/* Summary Stats */}
        {metrics && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted/30 rounded-lg">
            <div className="text-center">
              <div className="text-lg font-semibold">{metrics.average_rating?.toFixed(1) || '0.0'}</div>
              <div className="text-xs text-muted-foreground">Avg Rating</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold">{metrics.total_reviews}</div>
              <div className="text-xs text-muted-foreground">Reviews</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold">{metrics.completed_inspections}</div>
              <div className="text-xs text-muted-foreground">Inspections</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold">{metrics.response_rate?.toFixed(0) || '0'}%</div>
              <div className="text-xs text-muted-foreground">Response Rate</div>
            </div>
          </div>
        )}

        {/* Individual Reviews */}
        {reviews.length === 0 ? (
          <div className="text-center py-8">
            <Star className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
            <p className="text-muted-foreground">No reviews yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        <User className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium text-sm">Anonymous User</div>
                      <div className="text-xs text-muted-foreground">
                        <Calendar className="inline h-3 w-3 mr-1" />
                        {format(new Date(review.created_at), 'MMM dd, yyyy')}
                      </div>
                    </div>
                  </div>
                  <StarRating rating={review.rating} />
                </div>

                {/* Detailed Ratings */}
                {(review.response_time_rating || review.professionalism_rating || review.punctuality_rating) && (
                  <div className="grid grid-cols-3 gap-4 text-xs">
                    {review.response_time_rating && (
                      <div>
                        <div className="text-muted-foreground mb-1">Response Time</div>
                        <StarRating rating={review.response_time_rating} />
                      </div>
                    )}
                    {review.professionalism_rating && (
                      <div>
                        <div className="text-muted-foreground mb-1">Professionalism</div>
                        <StarRating rating={review.professionalism_rating} />
                      </div>
                    )}
                    {review.punctuality_rating && (
                      <div>
                        <div className="text-muted-foreground mb-1">Punctuality</div>
                        <StarRating rating={review.punctuality_rating} />
                      </div>
                    )}
                  </div>
                )}

                {/* Review Text */}
                {review.review_text && (
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    "{review.review_text}"
                  </p>
                )}

                {/* Property Info */}
                {(review as any).inspection_bookings?.properties && (
                  <div className="text-xs text-muted-foreground pt-2 border-t">
                    Property: {(review as any).inspection_bookings.properties.title}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};