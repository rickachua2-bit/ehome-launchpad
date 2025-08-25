import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { 
  Shield, 
  Star, 
  Crown, 
  Zap, 
  ArrowUp, 
  CheckCircle,
  AlertCircle,
  Lock
} from 'lucide-react';
import { KycTier } from '@/hooks/useKycTiers';
import { useKycValidation } from '@/hooks/useKycValidation';

interface KycTierBadgeProps {
  tier: KycTier;
  isVerified?: boolean;
  showDetails?: boolean;
  showUpgradeButton?: boolean;
  onUpgradeClick?: () => void;
  className?: string;
  size?: string; // Add size prop for compatibility
}

export const KycTierBadge: React.FC<KycTierBadgeProps> = ({
  tier,
  isVerified = false,
  showDetails = false,
  showUpgradeButton = false,
  onUpgradeClick,
  className = "",
  size = "default" // Add size with default value
}) => {
  const { getTierDisplayName, getTierColor, getTierBenefits } = useKycValidation();

  const getTierIcon = (tier: KycTier) => {
    const iconSize = size === "sm" ? "w-3 h-3" : "w-4 h-4";
    const iconProps = { className: iconSize };
    switch (tier) {
      case 'tier_1_basic':
        return <Shield {...iconProps} />;
      case 'tier_2_business_lite':
        return <Star {...iconProps} />;
      case 'tier_3_verified_business':
        return <Crown {...iconProps} />;
      case 'tier_4_enterprise':
        return <Zap {...iconProps} />;
      default:
        return <Shield {...iconProps} />;
    }
  };

  const getTierVariant = (tier: KycTier) => {
    switch (tier) {
      case 'tier_1_basic':
        return 'secondary';
      case 'tier_2_business_lite':
        return 'default';
      case 'tier_3_verified_business':
        return 'default';
      case 'tier_4_enterprise':
        return 'default';
      default:
        return 'secondary';
    }
  };

  const getUpgradeProgress = (tier: KycTier): number => {
    switch (tier) {
      case 'tier_1_basic':
        return 25;
      case 'tier_2_business_lite':
        return 50;
      case 'tier_3_verified_business':
        return 75;
      case 'tier_4_enterprise':
        return 100;
      default:
        return 0;
    }
  };

  const getNextTier = (tier: KycTier): { name: string; requirements: string[] } | null => {
    switch (tier) {
      case 'tier_1_basic':
        return {
          name: 'Tier 2 - Business',
          requirements: ['Upload CAC Certificate', 'Provide office address proof']
        };
      case 'tier_2_business_lite':
        return {
          name: 'Tier 3 - Fully Verified',
          requirements: ['Upload TIN document', 'Complete address verification']
        };
      case 'tier_3_verified_business':
        return {
          name: 'Tier 4 - Enterprise',
          requirements: ['Contact support for enterprise features']
        };
      default:
        return null;
    }
  };

  if (!showDetails) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <Badge variant={getTierVariant(tier)} className={`${getTierColor(tier)} flex items-center gap-1`}>
          {getTierIcon(tier)}
          {getTierDisplayName(tier)}
        </Badge>
        {isVerified ? (
          <CheckCircle className="w-4 h-4 text-green-600" />
        ) : (
          <AlertCircle className="w-4 h-4 text-amber-600" />
        )}
      </div>
    );
  }

  const nextTier = getNextTier(tier);
  const benefits = getTierBenefits(tier);
  const progress = getUpgradeProgress(tier);

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant={getTierVariant(tier)} className={`${getTierColor(tier)} flex items-center gap-1`}>
              {getTierIcon(tier)}
              {getTierDisplayName(tier)}
            </Badge>
            {isVerified ? (
              <div className="flex items-center gap-1 text-green-600">
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm font-medium">Verified</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-amber-600">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm font-medium">Pending</span>
              </div>
            )}
          </div>
          {showUpgradeButton && nextTier && (
            <Button variant="outline" size="sm" onClick={onUpgradeClick}>
              <ArrowUp className="w-4 h-4 mr-1" />
              Upgrade
            </Button>
          )}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Current Tier Benefits */}
        <div>
          <h4 className="text-sm font-medium mb-2">Current Benefits</h4>
          <ul className="space-y-1">
            {benefits.map((benefit, index) => (
              <li key={index} className="flex items-center gap-2 text-sm">
                <CheckCircle className="w-3 h-3 text-green-600 flex-shrink-0" />
                {benefit}
              </li>
            ))}
          </ul>
        </div>

        {/* Upgrade Progress */}
        {nextTier && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium">Verification Progress</h4>
              <span className="text-sm text-muted-foreground">{progress}%</span>
            </div>
            <Progress value={progress} className="mb-3" />
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <ArrowUp className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-900">
                  Next: {nextTier.name}
                </span>
              </div>
              <p className="text-xs text-blue-700 mb-2">Requirements:</p>
              <ul className="space-y-1">
                {nextTier.requirements.map((req, index) => (
                  <li key={index} className="flex items-center gap-2 text-xs text-blue-700">
                    <Lock className="w-3 h-3 flex-shrink-0" />
                    {req}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {tier === 'tier_4_enterprise' && (
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <Crown className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-900">Enterprise Tier</span>
            </div>
            <p className="text-xs text-purple-700">
              You have access to all premium features and enterprise-level support.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};