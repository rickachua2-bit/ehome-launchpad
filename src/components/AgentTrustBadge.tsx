import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Shield, Star, Award, Zap, Crown, CheckCircle } from "lucide-react";
import { useAgentTrust } from "@/hooks/useAgentTrust";

interface AgentTrustBadgeProps {
  agentId?: string;
  showDetails?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const AgentTrustBadge = ({ 
  agentId, 
  showDetails = false, 
  size = 'md',
  className 
}: AgentTrustBadgeProps) => {
  const { trustRating, getBadgeInfo } = useAgentTrust();

  if (!trustRating) {
    return null;
  }

  const badgeInfo = getBadgeInfo(trustRating.badge_level);
  
  const getIcon = (badgeLevel: string) => {
    switch (badgeLevel) {
      case 'trusted':
        return Crown;
      case 'platinum':
        return Shield;
      case 'gold':
        return Award;
      case 'silver':
        return Star;
      case 'bronze':
        return Zap;
      default:
        return CheckCircle;
    }
  };

  const Icon = getIcon(trustRating.badge_level);
  
  const sizeClasses = {
    sm: {
      badge: 'text-xs px-2 py-1',
      icon: 'h-3 w-3',
      text: 'text-xs'
    },
    md: {
      badge: 'text-sm px-2.5 py-1',
      icon: 'h-4 w-4',
      text: 'text-sm'
    },
    lg: {
      badge: 'text-sm px-3 py-1.5',
      icon: 'h-5 w-5',
      text: 'text-base'
    }
  };

  const badgeElement = (
    <Badge 
      className={`
        ${badgeInfo.bgColor} 
        ${badgeInfo.color}
        ${sizeClasses[size].badge}
        inline-flex items-center gap-1.5 font-medium border-0
        ${className || ''}
      `}
    >
      <Icon className={sizeClasses[size].icon} />
      {badgeInfo.name}
    </Badge>
  );

  const badgeWithTooltip = (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>
          <div className={`
            ${badgeInfo.bgColor} 
            ${badgeInfo.color}
            ${sizeClasses[size].badge}
            inline-flex items-center gap-1.5 font-medium border-0 rounded-md
            ${className || ''}
          `}>
            <Icon className={sizeClasses[size].icon} />
            {badgeInfo.name}
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <div className="space-y-1">
            <p className="font-medium">{badgeInfo.name}</p>
            <p className={sizeClasses[size].text}>{badgeInfo.description}</p>
            <p className={`${sizeClasses[size].text} text-muted-foreground`}>
              Trust Score: {trustRating.trust_score.toFixed(1)}%
            </p>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );

  if (!showDetails) {
    return badgeWithTooltip;
  }

  return (
    <Card className={className}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {badgeElement}
          </div>
          <div className="text-right">
            <div className={`font-bold ${badgeInfo.color}`}>
              {trustRating.trust_score.toFixed(1)}%
            </div>
            <div className="text-xs text-muted-foreground">Trust Score</div>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{badgeInfo.description}</p>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="font-medium">{trustRating.total_properties}</div>
              <div className="text-xs text-muted-foreground">Total Properties</div>
            </div>
            <div>
              <div className="font-medium">{trustRating.timely_updates}</div>
              <div className="text-xs text-muted-foreground">Timely Updates</div>
            </div>
            <div>
              <div className="font-medium">{trustRating.user_reports_resolved}</div>
              <div className="text-xs text-muted-foreground">Reports Resolved</div>
            </div>
            <div>
              <div className="font-medium">
                {trustRating.total_properties > 0 
                  ? ((trustRating.timely_updates / trustRating.total_properties) * 100).toFixed(0)
                  : 0
                }%
              </div>
              <div className="text-xs text-muted-foreground">Update Rate</div>
            </div>
          </div>

          {trustRating.badge_earned_at && (
            <div className="text-xs text-muted-foreground pt-2 border-t">
              Badge earned: {new Date(trustRating.badge_earned_at).toLocaleDateString()}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};