import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Star, Clock, User, CheckCircle, Gift } from 'lucide-react';
import { useInspectionReviews } from '@/hooks/useInspectionReviews';
import { useReviewRewards } from '@/hooks/useReviewRewards';
import { RewardModal } from './RewardModal';
import { RewardBanner } from './RewardBanner';

interface InspectionReviewFormProps {
  inspectionId: string;
  agentId: string;
  agentName?: string;
  propertyTitle?: string;
  onSubmitted?: () => void;
  onCancel?: () => void;
}

export const InspectionReviewForm = ({ 
  inspectionId, 
  agentId, 
  agentName = 'Agent',
  propertyTitle,
  onSubmitted,
  onCancel 
}: InspectionReviewFormProps) => {
  const { createReview, loading } = useInspectionReviews();
  const { processReward, currentSettings, canEarnMoreRewards } = useReviewRewards();
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [responseTimeRating, setResponseTimeRating] = useState(0);
  const [professionalismRating, setProfessionalismRating] = useState(0);
  const [punctualityRating, setPunctualityRating] = useState(0);
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [rewardAmount, setRewardAmount] = useState(0);

  const StarRating = ({ 
    value, 
    onChange, 
    label 
  }: { 
    value: number; 
    onChange: (rating: number) => void; 
    label: string;
  }) => (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{label}</Label>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="p-1 hover:scale-110 transition-transform"
          >
            <Star
              className={`h-6 w-6 ${
                star <= value
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'text-gray-300 hover:text-yellow-300'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (rating === 0) {
      alert('Please provide an overall rating');
      return;
    }

    try {
      const reviewData = await createReview({
        inspectionBookingId: inspectionId,
        agentId,
        rating,
        reviewText: reviewText.trim() || undefined,
        responseTimeRating: responseTimeRating || undefined,
        professionalismRating: professionalismRating || undefined,
        punctualityRating: punctualityRating || undefined,
      });

      // Process reward if review was created successfully
      if (reviewData && currentSettings?.is_active && canEarnMoreRewards()) {
        try {
          const rewardResult = await processReward(
            reviewData.id,
            'inspection',
            inspectionId,
            'inspection',
            rating
          );
          
          if (rewardResult.success) {
            setRewardAmount(rewardResult.reward_amount || currentSettings.reward_amount);
            setShowRewardModal(true);
          }
        } catch (rewardError) {
          console.log('Reward processing failed, but review was submitted successfully');
        }
      }

      // Only call onSubmitted after potential reward modal is handled
      if (!showRewardModal) {
        onSubmitted?.();
      }
    } catch (err) {
      // Error handling is done in the hook
    }
  };

  return (
    <>
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5 text-yellow-500" />
            Rate Your Inspection Experience
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {propertyTitle && `Property: ${propertyTitle}`}
            <br />
            Agent: {agentName}
          </p>
        </CardHeader>
        
        <CardContent>
          {/* Reward Banner */}
          {currentSettings?.is_active && canEarnMoreRewards() && (
            <RewardBanner className="mb-6" />
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Overall Rating */}
            <StarRating
              value={rating}
              onChange={setRating}
              label="Overall Rating *"
            />

            {/* Detailed Ratings */}
            <div className="grid gap-4 md:grid-cols-3">
              <StarRating
                value={responseTimeRating}
                onChange={setResponseTimeRating}
                label="Response Time"
              />
              
              <StarRating
                value={professionalismRating}
                onChange={setProfessionalismRating}
                label="Professionalism"
              />
              
              <StarRating
                value={punctualityRating}
                onChange={setPunctualityRating}
                label="Punctuality"
              />
            </div>

            {/* Reward Hint */}
            {currentSettings?.is_active && canEarnMoreRewards() && rating >= (currentSettings.min_review_rating || 1) && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 text-emerald-700">
                  <Gift className="h-4 w-4" />
                  <span className="text-sm font-medium">
                    You'll earn ₦{currentSettings.reward_amount} for this review!
                  </span>
                </div>
              </div>
            )}

            {/* Review Text */}
            <div className="space-y-2">
              <Label htmlFor="review">
                Share Your Experience (Optional)
              </Label>
              <Textarea
                id="review"
                placeholder="Tell us about your experience with this agent..."
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                rows={4}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 justify-end">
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
                disabled={loading || rating === 0}
                className="min-w-32"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Submitting...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" />
                    Submit Review
                    {currentSettings?.is_active && canEarnMoreRewards() && (
                      <span className="ml-1 text-xs bg-white/20 px-2 py-1 rounded-full">
                        +₦{currentSettings.reward_amount}
                      </span>
                    )}
                  </div>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Reward Modal */}
      <RewardModal
        isOpen={showRewardModal}
        onClose={() => {
          setShowRewardModal(false);
          onSubmitted?.();
        }}
        rewardAmount={rewardAmount}
        transactionType="inspection"
      />
    </>
  );
};