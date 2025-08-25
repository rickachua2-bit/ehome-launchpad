import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, Calendar, Users, TrendingUp, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface CobrokingRequest {
  id: string;
  title: string;
  description: string;
  location: string;
  property_type: string;
  listing_type: string;
  budget_min?: number;
  budget_max?: number;
  total_commission_amount: number;
  available_commission_percentage: number;
  posting_agent_commission_percentage: number;
  max_participants: number;
  current_participants_count: number;
  request_status: string;
  priority_level: string;
  auto_approval_enabled: boolean;
  expires_at: string;
  created_at: string;
  posting_agent_id: string;
  requirements_description?: string;
  tags?: string[];
}

interface MarketplaceRequestCardProps {
  request: CobrokingRequest;
  onApply: (requestId: string) => void;
}

export const MarketplaceRequestCard = ({ request, onApply }: MarketplaceRequestCardProps) => {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  const formatBudget = (min?: number, max?: number) => {
    if (!min && !max) return 'Budget not specified';
    if (min && max) return `₦${min.toLocaleString()} - ₦${max.toLocaleString()}`;
    if (min) return `From ₦${min.toLocaleString()}`;
    if (max) return `Up to ₦${max.toLocaleString()}`;
    return 'Budget not specified';
  };

  const isExpiringSoon = () => {
    const expiresAt = new Date(request.expires_at);
    const now = new Date();
    const hoursUntilExpiry = (expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60);
    return hoursUntilExpiry <= 24 && hoursUntilExpiry > 0;
  };

  const spotsRemaining = request.max_participants - request.current_participants_count;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg leading-tight mb-2">{request.title}</CardTitle>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <MapPin className="h-3 w-3" />
              <span>{request.location}</span>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Badge variant={getPriorityColor(request.priority_level)} className="text-xs">
              {request.priority_level}
            </Badge>
            {isExpiringSoon() && (
              <Badge variant="destructive" className="text-xs">
                <Clock className="h-3 w-3 mr-1" />
                Expiring Soon
              </Badge>
            )}
          </div>
        </div>
        
        <CardDescription className="line-clamp-2">
          {request.description}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Property Details */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-muted-foreground">Type:</span>
            <div className="font-medium capitalize">{request.property_type}</div>
          </div>
          <div>
            <span className="text-muted-foreground">Listing:</span>
            <div className="font-medium capitalize">{request.listing_type}</div>
          </div>
        </div>

        {/* Budget */}
        <div className="text-sm">
          <span className="text-muted-foreground">Budget:</span>
          <div className="font-medium">{formatBudget(request.budget_min, request.budget_max)}</div>
        </div>

        {/* Commission Info */}
        <div className="bg-primary/5 rounded-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Available Commission</span>
            <div className="text-lg font-bold text-primary">
              {request.available_commission_percentage}%
            </div>
          </div>
          <div className="text-xs text-muted-foreground">
            Commission Pool: ₦{request.total_commission_amount.toLocaleString()}
          </div>
        </div>

        {/* Participation Info */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Users className="h-3 w-3" />
            <span>{spotsRemaining} spots remaining</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <Calendar className="h-3 w-3" />
            <span>{formatDistanceToNow(new Date(request.created_at))} ago</span>
          </div>
        </div>

        {/* Tags */}
        {request.tags && request.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {request.tags.slice(0, 3).map((tag, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
            {request.tags.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{request.tags.length - 3} more
              </Badge>
            )}
          </div>
        )}

        {/* Auto Approval Badge */}
        {request.auto_approval_enabled && (
          <Badge variant="default" className="text-xs w-fit">
            <TrendingUp className="h-3 w-3 mr-1" />
            Auto-Approval Enabled
          </Badge>
        )}

        {/* Action Button */}
        <Button 
          onClick={() => onApply(request.id)}
          className="w-full"
          disabled={spotsRemaining === 0}
        >
          {spotsRemaining === 0 ? 'No Spots Available' : 'Apply to Join'}
        </Button>
      </CardContent>
    </Card>
  );
};