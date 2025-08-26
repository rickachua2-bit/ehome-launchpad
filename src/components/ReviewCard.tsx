import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, CheckCircle, ThumbsUp, Flag } from "lucide-react";
import { VendorTierBadge, type VendorTier } from "@/components/VendorTierBadge";
import { cn } from "@/lib/utils";

interface ReviewCardProps {
  id: string;
  reviewerName: string;
  reviewerAvatar?: string;
  rating: number;
  comment: string;
  createdAt: string;
  isVerifiedPurchase?: boolean;
  vendorName?: string;
  vendorTier?: VendorTier;
  vendorReply?: {
    comment: string;
    repliedAt: string;
  };
  helpfulCount?: number;
  onMarkHelpful?: (reviewId: string) => void;
  onReportReview?: (reviewId: string) => void;
  className?: string;
}

export const ReviewCard = ({
  id,
  reviewerName,
  reviewerAvatar,
  rating,
  comment,
  createdAt,
  isVerifiedPurchase,
  vendorName,
  vendorTier,
  vendorReply,
  helpfulCount,
  onMarkHelpful,
  onReportReview,
  className
}: ReviewCardProps) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleMarkHelpful = () => {
    if (onMarkHelpful) {
      onMarkHelpful(id);
    }
  };

  const handleReportReview = () => {
    if (onReportReview) {
      onReportReview(id);
    }
  };

  return (
    <Card className={cn("", className)}>
      <CardContent className="p-4 space-y-4">
        {/* Reviewer Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <img 
                src={reviewerAvatar || '/placeholder.svg'} 
                alt={reviewerName}
                className="w-10 h-10 rounded-full object-cover border border-border"
              />
            </div>
            
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-foreground">{reviewerName}</span>
                {isVerifiedPurchase && (
                  <Badge variant="outline" className="text-xs">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Verified Purchase
                  </Badge>
                )}
              </div>
              
              {/* Rating Stars */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={cn(
                        "w-4 h-4",
                        i < rating 
                          ? "fill-yellow-400 text-yellow-400" 
                          : "text-muted-foreground"
                      )} 
                    />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">
                  {formatDate(createdAt)}
                </span>
              </div>
            </div>
          </div>

          {/* Vendor Tier Badge */}
          {vendorName && vendorTier && (
            <div className="flex flex-col items-end gap-1">
              <span className="text-xs text-muted-foreground">Review for</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{vendorName}</span>
                <VendorTierBadge tier={vendorTier} size="sm" />
              </div>
            </div>
          )}
        </div>

        {/* Review Comment */}
        <div className="space-y-2">
          <p className="text-foreground leading-relaxed">{comment}</p>
        </div>

        {/* Vendor Reply */}
        {vendorReply && (
          <div className="bg-muted/30 rounded-lg p-3 border-l-4 border-primary">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium text-foreground">Vendor Reply</span>
              <span className="text-xs text-muted-foreground">
                {formatDate(vendorReply.repliedAt)}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{vendorReply.comment}</p>
          </div>
        )}

        {/* Review Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <div className="flex items-center gap-3">
            {onMarkHelpful && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleMarkHelpful}
                className="text-muted-foreground hover:text-primary"
              >
                <ThumbsUp className="w-4 h-4 mr-1" />
                Helpful {helpfulCount && helpfulCount > 0 && `(${helpfulCount})`}
              </Button>
            )}
          </div>

          {onReportReview && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleReportReview}
              className="text-muted-foreground hover:text-destructive"
            >
              <Flag className="w-4 h-4 mr-1" />
              Report
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};