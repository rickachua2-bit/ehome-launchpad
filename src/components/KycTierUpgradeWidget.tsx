import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Shield, 
  TrendingUp, 
  Star,
  Building,
  CreditCard,
  MapPin,
  Hash,
  ArrowRight,
  CheckCircle,
  Lock
} from 'lucide-react';
import { KycDocumentUpload } from './KycDocumentUpload';
import { KycTier } from '@/hooks/useKycTiers';

interface KycTierUpgradeWidgetProps {
  currentTier: KycTier;
  userRole: 'agent' | 'developer';
  userId: string;
  propertiesCount?: number;
  maxProperties?: number;
  escrowLimit?: number;
}

interface TierBenefits {
  tier: KycTier;
  name: string;
  badge: string;
  properties: string;
  escrow: string;
  features: string[];
  requirements: string[];
  color: string;
  icon: React.ComponentType<{ className?: string }>;
}

const tierBenefits: TierBenefits[] = [
  {
    tier: 'tier_1_basic',
    name: 'Basic Verification',
    badge: 'Tier 1',
    properties: '5 listings',
    escrow: '₦500k limit',
    features: ['Property listings', 'Basic inspections', 'Client messaging'],
    requirements: ['NIN Number', 'Government ID'],
    color: 'bg-blue-500',
    icon: Shield
  },
  {
    tier: 'tier_2_business_lite',
    name: 'Business Verified',
    badge: 'Tier 2',
    properties: '20 listings',
    escrow: '₦5M limit',
    features: ['Featured listings', 'Priority support', 'Business dashboard', 'Advanced analytics'],
    requirements: ['CAC Certificate', 'Proof of Office Address'],
    color: 'bg-green-500',
    icon: Building
  },
  {
    tier: 'tier_3_verified_business',
    name: 'Fully Verified',
    badge: 'Tier 3',
    properties: 'Unlimited',
    escrow: 'No limit',
    features: ['Premium services', 'Priority placement', 'VIP support', 'API access', 'White-label options'],
    requirements: ['TIN Number', 'Address verification', 'Manual review'],
    color: 'bg-purple-500',
    icon: Star
  }
];

export const KycTierUpgradeWidget: React.FC<KycTierUpgradeWidgetProps> = ({
  currentTier,
  userRole,
  userId,
  propertiesCount = 0,
  maxProperties = 5,
  escrowLimit = 500000
}) => {
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [selectedUpgradeTier, setSelectedUpgradeTier] = useState<KycTier>('tier_2_business_lite');

  const getCurrentTierInfo = () => {
    return tierBenefits.find(tier => tier.tier === currentTier) || tierBenefits[0];
  };

  const getNextTierInfo = () => {
    const currentIndex = tierBenefits.findIndex(tier => tier.tier === currentTier);
    return currentIndex < tierBenefits.length - 1 ? tierBenefits[currentIndex + 1] : null;
  };

  const currentTierInfo = getCurrentTierInfo();
  const nextTierInfo = getNextTierInfo();
  const CurrentIcon = currentTierInfo.icon;

  const getProgressPercentage = () => {
    if (currentTier === 'tier_3_verified_business') return 100;
    if (currentTier === 'tier_2_business_lite') return 66;
    return 33;
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) {
      return `₦${(amount / 1000000).toFixed(1)}M`;
    } else if (amount >= 1000) {
      return `₦${(amount / 1000).toFixed(0)}k`;
    }
    return `₦${amount}`;
  };

  const renderTierCard = (tier: TierBenefits, isCurrent: boolean, isNext: boolean) => {
    const TierIcon = tier.icon;
    
    return (
      <div 
        key={tier.tier}
        className={`
          relative p-4 rounded-lg border-2 transition-all
          ${isCurrent 
            ? 'border-primary bg-primary/5 shadow-md' 
            : isNext 
              ? 'border-dashed border-muted-foreground/30 bg-muted/20 hover:border-primary/50' 
              : 'border-muted bg-muted/10 opacity-60'
          }
        `}
      >
        {isCurrent && (
          <Badge className="absolute -top-2 left-4 bg-primary text-primary-foreground">
            Current Tier
          </Badge>
        )}
        
        <div className="flex items-center gap-3 mb-3">
          <div className={`p-2 rounded-full ${tier.color} text-white`}>
            <TierIcon className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-semibold">{tier.badge}</h4>
            <p className="text-sm text-muted-foreground">{tier.name}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
          <div>
            <span className="text-muted-foreground">Properties:</span>
            <div className="font-medium">{tier.properties}</div>
          </div>
          <div>
            <span className="text-muted-foreground">Escrow:</span>
            <div className="font-medium">{tier.escrow}</div>
          </div>
        </div>

        <div className="space-y-1">
          {tier.features.slice(0, 3).map((feature, index) => (
            <div key={index} className="flex items-center gap-2 text-xs">
              <CheckCircle className="w-3 h-3 text-green-500" />
              <span>{feature}</span>
            </div>
          ))}
          {tier.features.length > 3 && (
            <div className="text-xs text-muted-foreground">
              +{tier.features.length - 3} more features
            </div>
          )}
        </div>

        {isNext && (
          <Button
            size="sm"
            className="w-full mt-3"
            onClick={() => {
              setSelectedUpgradeTier(tier.tier);
              setUpgradeModalOpen(true);
            }}
          >
            Upgrade to {tier.badge}
            <ArrowRight className="w-3 h-3 ml-1" />
          </Button>
        )}
      </div>
    );
  };

  return (
    <>
      <Card className="w-full overflow-hidden border-0 shadow-sm bg-gradient-to-br from-background to-muted/20">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-3 text-base">
            <div className="p-2 rounded-lg bg-primary/10 animate-pulse">
              <CurrentIcon className="w-4 h-4 text-primary" />
            </div>
            <span className="flex-1">KYC Status</span>
            <Badge 
              variant="outline" 
              className="bg-primary/5 text-primary border-primary/20 hover-scale transition-all duration-200"
            >
              {currentTierInfo.badge}
            </Badge>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Progress Section with Modern Design */}
          <div className="space-y-3 p-4 bg-muted/30 rounded-xl border">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-foreground">Verification Level</span>
              <span className="text-sm font-bold text-primary">{getProgressPercentage()}%</span>
            </div>
            <div className="relative">
              <Progress 
                value={getProgressPercentage()} 
                className="w-full h-2 bg-muted" 
              />
              <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 rounded-full animate-pulse opacity-50" />
            </div>
            <p className="text-xs text-muted-foreground">
              {currentTier === 'tier_3_verified_business' 
                ? 'Fully verified! All features unlocked.' 
                : `${nextTierInfo?.requirements.length || 0} requirements to unlock next tier`
              }
            </p>
          </div>

          {/* Quick Stats with Modern Cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 rounded-lg border border-blue-200 dark:border-blue-800 hover-scale transition-all duration-200">
              <div className="text-xs text-blue-600 dark:text-blue-400 font-medium mb-1">Properties</div>
              <div className="text-lg font-bold text-blue-900 dark:text-blue-100">
                {propertiesCount} / {maxProperties === -1 ? '∞' : maxProperties}
              </div>
              {maxProperties !== -1 && propertiesCount >= maxProperties * 0.8 && (
                <div className="text-xs text-amber-600 mt-1 font-medium animate-pulse">
                  Nearly at limit!
                </div>
              )}
            </div>
            
            <div className="p-3 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 rounded-lg border border-green-200 dark:border-green-800 hover-scale transition-all duration-200">
              <div className="text-xs text-green-600 dark:text-green-400 font-medium mb-1">Escrow Limit</div>
              <div className="text-lg font-bold text-green-900 dark:text-green-100">
                {escrowLimit === -1 ? 'No Limit' : formatCurrency(escrowLimit)}
              </div>
            </div>
          </div>

          {/* Upgrade CTA with Enhanced Design */}
          {nextTierInfo && (
            <div className="relative overflow-hidden bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5 border border-primary/20 rounded-xl p-4 animate-fade-in">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 animate-pulse opacity-30" />
              <div className="relative flex items-start space-x-3">
                <div className="p-2 bg-primary/10 rounded-full">
                  <TrendingUp className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-foreground mb-1">Ready for {nextTierInfo.badge}?</h4>
                  <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                    Upload <span className="font-medium text-primary">{nextTierInfo.requirements.join(' & ')}</span> to unlock 
                    <span className="font-medium text-accent"> {nextTierInfo.properties}</span> and 
                    <span className="font-medium text-accent"> {nextTierInfo.escrow}</span> escrow limit.
                  </p>
                  <Button 
                    size="sm"
                    className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-md hover:shadow-lg transition-all duration-200 hover-scale"
                    onClick={() => {
                      setSelectedUpgradeTier(nextTierInfo.tier);
                      setUpgradeModalOpen(true);
                    }}
                  >
                    <Shield className="w-3 h-3 mr-2" />
                    Upgrade to {nextTierInfo.badge}
                    <ArrowRight className="w-3 h-3 ml-2" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Quick Features Preview */}
          <div className="space-y-2">
            <h5 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Current Benefits</h5>
            <div className="flex flex-wrap gap-1">
              {currentTierInfo.features.slice(0, 3).map((feature, index) => (
                <Badge 
                  key={index} 
                  variant="outline" 
                  className="text-xs bg-muted/50 hover:bg-muted transition-colors duration-200"
                >
                  <CheckCircle className="w-2.5 h-2.5 mr-1 text-green-500" />
                  {feature}
                </Badge>
              ))}
              {currentTierInfo.features.length > 3 && (
                <Badge variant="outline" className="text-xs text-muted-foreground">
                  +{currentTierInfo.features.length - 3} more
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upgrade Modal */}
      <Dialog open={upgradeModalOpen} onOpenChange={setUpgradeModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Upgrade Your KYC Tier</DialogTitle>
            <DialogDescription>
              Upload the required documents to upgrade to {tierBenefits.find(t => t.tier === selectedUpgradeTier)?.badge} and unlock more features.
            </DialogDescription>
          </DialogHeader>
          
          <KycDocumentUpload
            userRole={userRole}
            currentTier={selectedUpgradeTier}
            showOptionalDocuments={true}
            isSignupFlow={false}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};