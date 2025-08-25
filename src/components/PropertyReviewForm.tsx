import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Star, Send, Shield } from 'lucide-react';

interface PropertyReviewFormProps {
  propertyId: string;
  agentId: string;
  propertyTitle?: string;
  onSubmit: (reviewData: {
    propertyId: string;
    agentId: string;
    rating: number;
    comment?: string;
    transactionType: string;
    transactionId?: string;
  }) => Promise<void>;
  onCancel?: () => void;
  loading?: boolean;
}

export const PropertyReviewForm = ({
  propertyId,
  agentId,
  propertyTitle,
  onSubmit,
  onCancel,
  loading = false
}: PropertyReviewFormProps) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [transactionType, setTransactionType] = useState('');

  const StarRating = ({ 
    value, 
    onChange 
  }: { 
    value: number; 
    onChange: (rating: number) => void; 
  }) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className="p-1 hover:scale-110 transition-transform"
        >
          <Star
            className={`h-8 w-8 ${
              star <= value
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300 hover:text-yellow-300'
            }`}
          />
        </button>
      ))}
    </div>
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (rating === 0) {
      alert('Please provide a rating');
      return;
    }

    if (!transactionType) {
      alert('Please select transaction type');
      return;
    }

    try {
      await onSubmit({
        propertyId,
        agentId,
        rating,
        comment: comment.trim() || undefined,
        transactionType
      });
    } catch (err) {
      // Error handling is done in the hook
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Star className="h-5 w-5 text-yellow-500" />
          Rate This Property
        </CardTitle>
        {propertyTitle && (
          <p className="text-sm text-muted-foreground">
            Share your experience with: {propertyTitle}
          </p>
        )}
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Rating */}
          <div className="space-y-2">
            <Label className="text-base font-medium">Overall Rating *</Label>
            <StarRating value={rating} onChange={setRating} />
            {rating > 0 && (
              <p className="text-sm text-muted-foreground">
                {rating === 1 && "Poor"}
                {rating === 2 && "Fair"}
                {rating === 3 && "Good"}
                {rating === 4 && "Very Good"}
                {rating === 5 && "Excellent"}
              </p>
            )}
          </div>

          {/* Transaction Type */}
          <div className="space-y-2">
            <Label htmlFor="transaction-type" className="text-base font-medium">
              Your Experience Type *
            </Label>
            <Select value={transactionType} onValueChange={setTransactionType}>
              <SelectTrigger>
                <SelectValue placeholder="Select your experience type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="inspection">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-blue-500" />
                    Property Inspection
                  </div>
                </SelectItem>
                <SelectItem value="rent">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-green-500" />
                    Rental Experience
                  </div>
                </SelectItem>
                <SelectItem value="sale">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-purple-500" />
                    Property Purchase
                  </div>
                </SelectItem>
                <SelectItem value="rent_to_own">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-orange-500" />
                    Rent-to-Own
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Review Comment */}
          <div className="space-y-2">
            <Label htmlFor="comment" className="text-base font-medium">
              Your Review (Optional)
            </Label>
            <Textarea
              id="comment"
              placeholder="Share details about your experience with this property..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground">
              Help others by sharing specific details about the property condition, agent service, or transaction process.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-end pt-4">
            {onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={loading}
              >
                Cancel
              </Button>
            )}
            <Button
              type="submit"
              disabled={loading || rating === 0 || !transactionType}
              className="min-w-32"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Submitting...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Send className="h-4 w-4" />
                  Submit Review
                </div>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};