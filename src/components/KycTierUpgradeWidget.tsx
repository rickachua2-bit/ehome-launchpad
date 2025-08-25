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
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CurrentIcon className="w-5 h-5" />
            KYC Verification Status
            <Badge variant="outline" className="ml-auto">
              {currentTierInfo.badge} - {currentTierInfo.name}
            </Badge>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Current Status */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Verification Progress</span>
              <span className="text-sm text-muted-foreground">{getProgressPercentage()}%</span>
            </div>
            <Progress value={getProgressPercentage()} className="w-full" />
          </div>

          {/* Current Limits */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg">
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Properties Listed</div>
              <div className="text-lg font-semibold">
                {propertiesCount} / {maxProperties === -1 ? '∞' : maxProperties}
              </div>
              {maxProperties !== -1 && propertiesCount >= maxProperties * 0.8 && (
                <div className="text-xs text-amber-600 mt-1">
                  Nearly at limit!
                </div>
              )}
            </div>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Escrow Limit</div>
              <div className="text-lg font-semibold">
                {escrowLimit === -1 ? 'No Limit' : formatCurrency(escrowLimit)}
              </div>
            </div>
          </div>

          {/* Tier Comparison */}
          <div className="space-y-4">
            <h4 className="font-medium">Available Tiers</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {tierBenefits.map((tier) => 
                renderTierCard(
                  tier, 
                  tier.tier === currentTier,
                  tier.tier === nextTierInfo?.tier
                )
              )}
            </div>
          </div>

          {/* Upgrade CTA */}
          {nextTierInfo && (
            <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-medium text-blue-900">Ready to Upgrade?</h4>
                  <p className="text-sm text-blue-700 mb-3">
                    Upload {nextTierInfo.requirements.join(' and ')} to unlock {nextTierInfo.properties} and {nextTierInfo.escrow} escrow limit.
                  </p>
                  <Button 
                    size="sm"
                    onClick={() => {
                      setSelectedUpgradeTier(nextTierInfo.tier);
                      setUpgradeModalOpen(true);
                    }}
                  >
                    Upgrade to {nextTierInfo.badge}
                    <ArrowRight className="w-3 h-3 ml-1" />
                  </Button>
                </div>
              </div>
            </div>
          )}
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