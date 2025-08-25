import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Star, Flag, Reply, Shield } from 'lucide-react';
import { PropertyReview } from '@/hooks/usePropertyReviews';
import { formatDistanceToNow } from 'date-fns';
import { useCustomAuth } from '@/hooks/useCustomAuth';

interface PropertyReviewCardProps {
  review: PropertyReview;
  onReply: (reviewId: string, replyText: string) => Promise<void>;
  onReport: (reviewId: string, reason: string, description?: string) => Promise<void>;
  canReply?: boolean;
}

export const PropertyReviewCard = ({ 
  review, 
  onReply, 
  onReport, 
  canReply = false 
}: PropertyReviewCardProps) => {
  const { user } = useCustomAuth();
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState('');

  const handleReply = async () => {
    if (!replyText.trim()) return;
    
    setReplyLoading(true);
    try {
      await onReply(review.id, replyText);
      setReplyText('');
      setShowReplyForm(false);
    } catch (err) {
      // Error handling is done in the hook
    } finally {
      setReplyLoading(false);
    }
  };

  const handleReport = async () => {
    if (!reportReason.trim()) return;
    
    try {
      await onReport(review.id, reportReason);
      setShowReportForm(false);
      setReportReason('');
    } catch (err) {
      // Error handling is done in the hook
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < rating 
            ? 'fill-yellow-400 text-yellow-400' 
            : 'text-gray-300'
        }`}
      />
    ));
  };

  const getTransactionTypeBadge = (type: string, isVerified: boolean) => {
    if (!isVerified) {
      return <Badge variant="outline">General Review</Badge>;
    }

    const variants = {
      inspection: { label: 'Inspection', className: 'bg-blue-100 text-blue-800' },
      rent: { label: 'Rental', className: 'bg-green-100 text-green-800' },
      sale: { label: 'Purchase', className: 'bg-purple-100 text-purple-800' },
      rent_to_own: { label: 'Rent-to-Own', className: 'bg-orange-100 text-orange-800' }
    };

    const variant = variants[type as keyof typeof variants] || variants.inspection;
    
    return (
      <Badge className={`${variant.className} gap-1`}>
        <Shield className="h-3 w-3" />
        Verified {variant.label}
      </Badge>
    );
  };

  return (
    <Card className="mb-4">
      <CardContent className="p-6">
        {/* Review Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary text-primary-foreground">
                {review.reviewer?.full_name?.split(' ').map(n => n[0]).join('') || 'U'}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <h4 className="font-medium text-foreground">
                  {review.reviewer?.full_name || 'Anonymous User'}
                </h4>
                {getTransactionTypeBadge(review.transaction_type, review.is_verified)}
              </div>
              
              <div className="flex items-center space-x-2 mb-2">
                <div className="flex items-center space-x-1">
                  {renderStars(review.rating)}
                </div>
                <span className="text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(review.created_at), { addSuffix: true })}
                </span>
              </div>
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex items-center space-x-2">
            {canReply && !showReplyForm && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowReplyForm(true)}
                className="text-muted-foreground hover:text-foreground"
              >
                <Reply className="h-4 w-4 mr-1" />
                Reply
              </Button>
            )}
            
            {user && user.id !== review.reviewer_id && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowReportForm(true)}
                className="text-muted-foreground hover:text-destructive"
              >
                <Flag className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Review Content */}
        {review.comment && (
          <p className="text-foreground mb-4 leading-relaxed">
            {review.comment}
          </p>
        )}

        {/* Agent Replies */}
        {review.replies && review.replies.length > 0 && (
          <div className="space-y-3 mt-4 pt-4 border-t">
            {review.replies.map(reply => (
              <div key={reply.id} className="bg-muted/30 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Badge variant="secondary">Agent Response</Badge>
                  <span className="text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(reply.created_at), { addSuffix: true })}
                  </span>
                </div>
                <p className="text-foreground text-sm">
                  {reply.reply_text}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Reply Form */}
        {showReplyForm && (
          <div className="mt-4 pt-4 border-t space-y-3">
            <Textarea
              placeholder="Write your response..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              className="min-h-20"
            />
            <div className="flex justify-end space-x-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowReplyForm(false)}
              >
                Cancel
              </Button>
              <Button 
                size="sm"
                onClick={handleReply}
                disabled={replyLoading || !replyText.trim()}
              >
                {replyLoading ? 'Posting...' : 'Post Reply'}
              </Button>
            </div>
          </div>
        )}

        {/* Report Form */}
        {showReportForm && (
          <div className="mt-4 pt-4 border-t space-y-3">
            <Textarea
              placeholder="Why are you reporting this review?"
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="min-h-20"
            />
            <div className="flex justify-end space-x-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowReportForm(false)}
              >
                Cancel
              </Button>
              <Button 
                size="sm"
                variant="destructive"
                onClick={handleReport}
                disabled={!reportReason.trim()}
              >
                Report
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};