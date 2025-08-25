import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Star, Filter, Plus, MessageSquare, Shield } from 'lucide-react';
import { usePropertyReviews } from '@/hooks/usePropertyReviews';
import { PropertyReviewCard } from './PropertyReviewCard';
import { PropertyReviewForm } from './PropertyReviewForm';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';

interface PropertyReviewsSectionProps {
  propertyId: string;
  agentId: string;
  propertyTitle?: string;
  canUserReply?: boolean;
}

export const PropertyReviewsSection = ({ 
  propertyId, 
  agentId, 
  propertyTitle,
  canUserReply = false 
}: PropertyReviewsSectionProps) => {
  const { user } = useCustomAuth();
  const { 
    reviews, 
    stats, 
    loading, 
    createReview, 
    replyToReview, 
    reportReview,
    canReviewProperty 
  } = usePropertyReviews(propertyId);
  
  const [filteredReviews, setFilteredReviews] = useState(reviews);
  const [sortBy, setSortBy] = useState('newest');
  const [filterBy, setFilterBy] = useState('all');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [canReview, setCanReview] = useState(false);

  // Check if user can review
  useEffect(() => {
    if (user && propertyId) {
      canReviewProperty(propertyId).then(setCanReview);
    }
  }, [user, propertyId, canReviewProperty]);

  // Filter and sort reviews
  useEffect(() => {
    let filtered = [...reviews];

    // Filter by transaction type
    if (filterBy !== 'all') {
      filtered = filtered.filter(review => review.transaction_type === filterBy);
    }

    // Sort reviews
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        break;
      case 'highest':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'lowest':
        filtered.sort((a, b) => a.rating - b.rating);
        break;
    }

    setFilteredReviews(filtered);
  }, [reviews, sortBy, filterBy]);

  const renderStars = (rating: number, size: 'sm' | 'lg' = 'sm') => {
    const starSize = size === 'lg' ? 'h-6 w-6' : 'h-4 w-4';
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`${starSize} ${
          i < Math.floor(rating) 
            ? 'fill-yellow-400 text-yellow-400' 
            : i < rating 
            ? 'fill-yellow-200 text-yellow-400' 
            : 'text-gray-300'
        }`}
      />
    ));
  };

  const getRatingDistribution = () => {
    if (!stats) return [];
    
    return [5, 4, 3, 2, 1].map(rating => ({
      rating,
      count: stats.rating_distribution[rating] || 0,
      percentage: stats.total_reviews > 0 
        ? ((stats.rating_distribution[rating] || 0) / stats.total_reviews) * 100 
        : 0
    }));
  };

  const handleCreateReview = async (reviewData: any) => {
    await createReview(reviewData);
    setShowReviewForm(false);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-48 mb-4"></div>
          <div className="h-32 bg-muted rounded mb-4"></div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Reviews Header & Stats */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Property Reviews
            </CardTitle>
            
            {canReview && (
              <Dialog open={showReviewForm} onOpenChange={setShowReviewForm}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-2">
                    <Plus className="h-4 w-4" />
                    Write Review
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <PropertyReviewForm
                    propertyId={propertyId}
                    agentId={agentId}
                    propertyTitle={propertyTitle}
                    onSubmit={handleCreateReview}
                    onCancel={() => setShowReviewForm(false)}
                  />
                </DialogContent>
              </Dialog>
            )}
          </div>
        </CardHeader>
        
        <CardContent>
          {stats && stats.total_reviews > 0 ? (
            <div className="space-y-6">
              {/* Overall Rating */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-foreground">
                      {stats.average_rating}
                    </div>
                    <div className="flex items-center justify-center space-x-1 mb-1">
                      {renderStars(stats.average_rating, 'lg')}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {stats.total_reviews} review{stats.total_reviews !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
                
                {/* Rating Distribution */}
                <div className="flex-1 max-w-sm space-y-2">
                  {getRatingDistribution().map(({ rating, count, percentage }) => (
                    <div key={rating} className="flex items-center space-x-2 text-sm">
                      <span className="w-1">{rating}</span>
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      <div className="flex-1 bg-muted rounded-full h-2">
                        <div 
                          className="bg-yellow-400 h-2 rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="w-8 text-muted-foreground">{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Filters and Sorting */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <Select value={filterBy} onValueChange={setFilterBy}>
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Reviews</SelectItem>
                        <SelectItem value="inspection">
                          <div className="flex items-center gap-2">
                            <Shield className="h-3 w-3 text-blue-500" />
                            Inspections
                          </div>
                        </SelectItem>
                        <SelectItem value="rent">
                          <div className="flex items-center gap-2">
                            <Shield className="h-3 w-3 text-green-500" />
                            Rentals
                          </div>
                        </SelectItem>
                        <SelectItem value="sale">
                          <div className="flex items-center gap-2">
                            <Shield className="h-3 w-3 text-purple-500" />
                            Purchases
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">Newest First</SelectItem>
                      <SelectItem value="oldest">Oldest First</SelectItem>
                      <SelectItem value="highest">Highest Rated</SelectItem>
                      <SelectItem value="lowest">Lowest Rated</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Badge variant="secondary">
                  {filteredReviews.length} review{filteredReviews.length !== 1 ? 's' : ''}
                </Badge>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                No reviews yet
              </h3>
              <p className="text-muted-foreground mb-4">
                Be the first to book an inspection and share your feedback.
              </p>
              {canReview && (
                <Button onClick={() => setShowReviewForm(true)} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Write the First Review
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reviews List */}
      {filteredReviews.length > 0 && (
        <div className="space-y-4">
          {filteredReviews.map(review => (
            <PropertyReviewCard
              key={review.id}
              review={review}
              onReply={replyToReview}
              onReport={reportReview}
              canReply={canUserReply && user?.id === agentId}
            />
          ))}
        </div>
      )}
    </div>
  );
};