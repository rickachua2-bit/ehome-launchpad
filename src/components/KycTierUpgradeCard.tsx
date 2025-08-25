import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  ArrowRight, 
  Check, 
  Clock, 
  Upload, 
  AlertCircle,
  TrendingUp,
  Wallet,
  CreditCard,
  Building,
  Star
} from 'lucide-react';
import { KycTierBadge } from './KycTierBadge';
import { KycTier, useKycTiers } from '@/hooks/useKycTiers';

interface KycTierUpgradeCardProps {
  className?: string;
}

export const KycTierUpgradeCard = ({ className = '' }: KycTierUpgradeCardProps) => {
  const {
    currentTier,
    tierLimits,
    upgradeRequests,
    canUpgradeTo,
    hasPendingRequest,
    formatCurrency,
    getCurrentTierInfo,
    getAllTiers,
    requestTierUpgrade
  } = useKycTiers();

  const [isUpgrading, setIsUpgrading] = useState(false);

  const currentTierInfo = getCurrentTierInfo();
  const allTiers = getAllTiers();
  const nextTier = allTiers.find(tier => canUpgradeTo(tier.tier));
  
  // Calculate progress through tiers (1-4)
  const tierProgress = {
    tier_1_basic: 25,
    tier_2_business_lite: 50,
    tier_3_verified_business: 75,
    tier_4_enterprise: 100
  };

  const currentProgress = tierProgress[currentTier];

  const handleUpgradeClick = async (targetTier: KycTier) => {
    setIsUpgrading(true);
    try {
      await requestTierUpgrade(targetTier);
    } finally {
      setIsUpgrading(false);
    }
  };

  const getUpgradeStatus = () => {
    const pendingRequest = upgradeRequests.find(req => 
      ['pending', 'under_review'].includes(req.request_status)
    );

    if (pendingRequest) {
      return {
        status: pendingRequest.request_status,
        targetTier: pendingRequest.requested_tier,
        message: pendingRequest.request_status === 'pending' 
          ? 'Upgrade request submitted and under review'
          : 'Your documents are being verified'
      };
    }

    return null;
  };

  const upgradeStatus = getUpgradeStatus();

  return (
    <Card className={`bg-gradient-to-br from-card to-card/50 border-border/50 ${className}`}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">KYC Tier Status</CardTitle>
              <CardDescription className="text-sm">
                {currentTierInfo.description}
              </CardDescription>
            </div>
          </div>
          <KycTierBadge tier={currentTier} size="lg" />
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Verification Progress</span>
            <span className="font-medium">{currentProgress}%</span>
          </div>
          <Progress value={currentProgress} className="h-2" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Basic</span>
            <span>Business</span>
            <span>Verified</span>
            <span>Enterprise</span>
          </div>
        </div>

        {/* Current Tier Benefits */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-foreground">Current Limits & Access</h4>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2 text-sm">
              <Wallet className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">Wallet:</span>
              <span className="font-medium">
                {tierLimits ? formatCurrency(tierLimits.wallet_cap) : 'Loading...'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CreditCard className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">Daily:</span>
              <span className="font-medium">
                {tierLimits ? formatCurrency(tierLimits.daily_limit) : 'Loading...'}
              </span>
            </div>
            {tierLimits?.listing_limit && (
              <div className="flex items-center gap-2 text-sm">
                <Building className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Listings:</span>
                <span className="font-medium">{tierLimits.listing_limit}</span>
              </div>
            )}
            {tierLimits?.featured_ads && (
              <div className="flex items-center gap-2 text-sm">
                <Star className="w-4 h-4 text-green-600" />
                <span className="text-green-600 font-medium">Featured Ads</span>
              </div>
            )}
          </div>
        </div>

        {/* Upgrade Status or Next Tier */}
        {upgradeStatus ? (
          <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                Upgrade in Progress
              </span>
            </div>
            <p className="text-sm text-blue-600 dark:text-blue-400 mb-2">
              {upgradeStatus.message}
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xs text-blue-600 dark:text-blue-400">Target:</span>
              <KycTierBadge tier={upgradeStatus.targetTier} size="sm" />
            </div>
          </div>
        ) : nextTier ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-foreground">Upgrade to Next Tier</h4>
              <KycTierBadge tier={nextTier.tier} size="sm" />
            </div>
            
            <div className="p-4 bg-muted/30 rounded-lg">
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="text-sm">
                  <span className="text-muted-foreground">Wallet Cap:</span>
                  <div className="font-medium text-green-600">
                    {formatCurrency(nextTier.limits.wallet_cap)}
                  </div>
                </div>
                <div className="text-sm">
                  <span className="text-muted-foreground">Daily Limit:</span>
                  <div className="font-medium text-green-600">
                    {formatCurrency(nextTier.limits.daily_limit)}
                  </div>
                </div>
              </div>

              <div className="space-y-2 mb-3">
                <span className="text-xs text-muted-foreground font-medium">Requirements:</span>
                {nextTier.requirements.map((requirement, index) => (
                  <div key={index} className="flex items-center gap-2 text-xs">
                    <Check className="w-3 h-3 text-green-600" />
                    <span className="text-muted-foreground">{requirement}</span>
                  </div>
                ))}
              </div>

              <Button
                onClick={() => handleUpgradeClick(nextTier.tier)}
                disabled={isUpgrading || hasPendingRequest(nextTier.tier)}
                className="w-full h-9 text-sm"
                size="sm"
              >
                {isUpgrading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin" />
                    Processing...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    Start Upgrade
                    <ArrowRight className="w-4 h-4" />
                  </div>
                )}
              </Button>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-green-700 dark:text-green-300">
                Maximum Tier Achieved
              </span>
            </div>
            <p className="text-sm text-green-600 dark:text-green-400 mt-1">
              You have access to all platform features and highest limits.
            </p>
          </div>
        )}

        {/* Recent Rejected Request */}
        {upgradeRequests.some(req => req.request_status === 'rejected') && (
          <div className="p-4 bg-red-50 dark:bg-red-950/30 rounded-lg border border-red-200 dark:border-red-800">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <span className="text-sm font-medium text-red-700 dark:text-red-300">
                Previous Upgrade Rejected
              </span>
            </div>
            {(() => {
              const rejectedRequest = upgradeRequests.find(req => req.request_status === 'rejected');
              return rejectedRequest?.rejection_reason ? (
                <p className="text-sm text-red-600 dark:text-red-400">
                  {rejectedRequest.rejection_reason}
                </p>
              ) : (
                <p className="text-sm text-red-600 dark:text-red-400">
                  Please review your documents and try again.
                </p>
              );
            })()}
          </div>
        )}
      </CardContent>
    </Card>
  );
};