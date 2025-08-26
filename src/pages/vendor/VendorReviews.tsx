import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Star, 
  Search, 
  Filter, 
  MessageSquare, 
  ThumbsUp, 
  ThumbsDown,
  RefreshCw,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface Review {
  id: string;
  rating: number;
  review_text: string;
  comment: string;
  user_id: string;
  reviewer_name: string;
  product_name: string;
  order_number: string;
  created_at: string;
  is_verified: boolean;
  vendor_response: string | null;
  response_date: string | null;
}

export default function VendorReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRating, setFilterRating] = useState('all');
  const [respondingTo, setRespondingTo] = useState<string | null>(null);
  const [responseText, setResponseText] = useState('');

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      
      // Get current user's vendor profile
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: vendorData } = await supabase
        .from('vendors')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!vendorData) throw new Error('Vendor profile not found');

      // For now, return empty array since reviews table structure needs to be confirmed
      const transformedReviews: Review[] = [];
      
      // TODO: Implement proper review fetching when review schema is confirmed
      // const { data, error } = await supabase
      //   .from('product_reviews')
      //   .select('*')
      //   .eq('vendor_id', vendorData.id)
      //   .order('created_at', { ascending: false });

      setReviews(transformedReviews);
    } catch (error: any) {
      console.error('Error fetching reviews:', error);
      toast.error('Failed to load reviews');
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitResponse = async (reviewId: string) => {
    if (!responseText.trim()) {
      toast.error('Please enter a response');
      return;
    }

    try {
      // TODO: Update when review schema is confirmed
      // const { error } = await supabase
      //   .from('product_reviews')
      //   .update({
      //     vendor_response: responseText,
      //     response_date: new Date().toISOString()
      //   })
      //   .eq('id', reviewId);
      
      const error = null; // Placeholder

      if (error) throw error;
      
      setReviews(prev => prev.map(review => 
        review.id === reviewId 
          ? { 
              ...review, 
              vendor_response: responseText,
              response_date: new Date().toISOString()
            } 
          : review
      ));
      
      setRespondingTo(null);
      setResponseText('');
      toast.success('Response submitted successfully');
    } catch (error: any) {
      console.error('Error submitting response:', error);
      toast.error('Failed to submit response');
    }
  };

  const renderStars = (rating: number, size = 'w-4 h-4') => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${size} ${
              star <= rating 
                ? 'fill-yellow-400 text-yellow-400' 
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  const getAverageRating = () => {
    if (reviews.length === 0) return "0.0";
    const total = reviews.reduce((sum, review) => sum + review.rating, 0);
    return (total / reviews.length).toFixed(1);
  };

  const getRatingDistribution = () => {
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(review => {
      distribution[review.rating as keyof typeof distribution]++;
    });
    return distribution;
  };

  const filteredReviews = reviews.filter(review => {
    const matchesSearch = 
      review.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.user_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.review_text.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRating = filterRating === 'all' || 
                         review.rating.toString() === filterRating;
    
    return matchesSearch && matchesRating;
  });

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded-xl"></div>
            ))}
          </div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-40 bg-muted rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const distribution = getRatingDistribution();

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Customer Reviews</h1>
          <p className="text-muted-foreground">
            Manage and respond to customer reviews ({reviews.length} total reviews)
          </p>
        </div>
        
        <div className="flex gap-3">
          <Button variant="outline" onClick={fetchReviews}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Reviews Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Average Rating</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <span className="text-3xl font-bold">{getAverageRating()}</span>
              {renderStars(parseFloat(getAverageRating()) || 0, 'w-5 h-5')}
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Based on {reviews.length} reviews
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Response Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold">
                {reviews.length > 0 
                  ? Math.round((reviews.filter(r => r.vendor_response).length / reviews.length) * 100)
                  : 0}%
              </span>
              <TrendingUp className="w-5 h-5 text-success" />
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {reviews.filter(r => r.vendor_response).length} of {reviews.length} responded
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Recent Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold text-success">
                {reviews.length > 0 ? '+' : ''}0
              </span>
              <Star className="w-5 h-5 text-yellow-400" />
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              New reviews this month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Rating Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Rating Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(distribution).reverse().map(([rating, count]) => (
              <div key={rating} className="flex items-center gap-3">
                <span className="text-sm font-medium w-3">{rating}</span>
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <div className="flex-1 bg-muted rounded-full h-2">
                  <div 
                    className="bg-primary rounded-full h-2 transition-all duration-300"
                    style={{ 
                      width: `${reviews.length > 0 ? (count / reviews.length) * 100 : 0}%` 
                    }}
                  />
                </div>
                <span className="text-sm text-muted-foreground w-8">{count}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search reviews..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              {['all', '5', '4', '3', '2', '1'].map(rating => (
                <Button
                  key={rating}
                  variant={filterRating === rating ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterRating(rating)}
                >
                  {rating === 'all' ? 'All' : `${rating}★`}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reviews List */}
      {filteredReviews.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Star className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">
              {reviews.length === 0 ? 'No reviews yet' : 'No reviews match your search'}
            </h3>
            <p className="text-muted-foreground">
              {reviews.length === 0 
                ? 'Customer reviews will appear here after they purchase and review your products.'
                : 'Try adjusting your search or filters to find what you\'re looking for.'
              }
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((review) => (
            <Card key={review.id}>
              <CardHeader className="pb-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {renderStars(review.rating)}
                    <Badge variant={review.is_verified ? 'default' : 'secondary'}>
                      {review.is_verified ? (
                        <>
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Verified Purchase
                        </>
                      ) : (
                        <>
                          <Clock className="w-3 h-3 mr-1" />
                          Unverified
                        </>
                      )}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(review.created_at), 'MMM dd, yyyy')}
                  </p>
                </div>
                
                <div>
                  <p className="font-medium">{review.reviewer_name}</p>
                  <p className="text-sm text-muted-foreground">
                    Product: {review.product_name}
                    {review.order_number && ` • Order: ${review.order_number}`}
                  </p>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {review.comment && (
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    "{review.comment}"
                  </p>
                )}
                
                {/* Vendor Response */}
                {review.vendor_response ? (
                  <div className="bg-secondary/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <MessageSquare className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium text-primary">Your Response</span>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(review.response_date!), 'MMM dd, yyyy')}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {review.vendor_response}
                    </p>
                  </div>
                ) : (
                  <div>
                    {respondingTo === review.id ? (
                      <div className="space-y-3">
                        <Textarea
                          placeholder="Write your response to this customer..."
                          value={responseText}
                          onChange={(e) => setResponseText(e.target.value)}
                          rows={3}
                        />
                        <div className="flex gap-2">
                          <Button 
                            size="sm"
                            onClick={() => handleSubmitResponse(review.id)}
                          >
                            Submit Response
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => {
                              setRespondingTo(null);
                              setResponseText('');
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => setRespondingTo(review.id)}
                      >
                        <MessageSquare className="w-4 h-4 mr-2" />
                        Respond to Review
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}