import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  Star, 
  Users, 
  Shield, 
  ArrowRight,
  CheckCircle,
  Zap
} from 'lucide-react';
import { useVendorPermissions, type VendorTier } from '@/hooks/useVendorPermissions';
import { VendorTierUpgradeModal } from './VendorTierUpgradeModal';

interface TierUpgradePromptProps {
  currentTier: VendorTier;
}

export const TierUpgradePrompt: React.FC<TierUpgradePromptProps> = ({ currentTier }) => {
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const { vendorData, permissions, refetch } = useVendorPermissions();

  const tierInfo = {
    tier_1_basic: {
      name: 'Basic Vendor (Tier 1)',
      icon: <Users className="h-5 w-5" />,
      color: 'text-muted-foreground',
      progress: 33,
      nextTier: 'tier_2_verified',
      nextTierName: 'Verified Vendor (Tier 2)',
      benefits: ['List up to 50 products', 'Featured in search', 'Promotional campaigns', 'Bulk upload tools'],
      requirements: 'Upload CAC document',
      upgradeFee: 'Free'
    },
    tier_2_verified: {
      name: 'Verified Vendor (Tier 2)',
      icon: <Shield className="h-5 w-5" />,
      color: 'text-emerald-600',
      progress: 66,
      nextTier: 'tier_3_trusted',
      nextTierName: 'Trusted Vendor (Tier 3)',
      benefits: ['Unlimited products', 'Premium featured placement', 'Advanced analytics', 'Dedicated support'],
      requirements: 'Upload CAC + Business Permit',
      upgradeFee: 'Free'
    }
  };

  const currentTierInfo = tierInfo[currentTier as keyof typeof tierInfo];
  
  if (!currentTierInfo || currentTier === 'tier_3_trusted') {
    return null;
  }

  const handleUpgradeSuccess = () => {
    refetch();
    setShowUpgradeModal(false);
  };

  return (
    <>
      <Card className="border-emerald-200 bg-gradient-to-r from-emerald-50 to-emerald-100/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg bg-emerald-100 ${currentTierInfo.color}`}>
                {currentTierInfo.icon}
              </div>
              <div>
                <CardTitle className="text-lg">
                  Upgrade to {currentTierInfo.nextTierName}
                </CardTitle>
                <CardDescription>
                  Upload documents to unlock more features instantly
                </CardDescription>
              </div>
            </div>
            <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
              {currentTierInfo.upgradeFee}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Current Tier</span>
              <span className="font-medium">{currentTierInfo.name}</span>
            </div>
            <Progress value={currentTierInfo.progress} className="h-2" />
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Progress to {currentTierInfo.nextTierName}</span>
              <span className="text-primary font-medium">{currentTierInfo.progress}%</span>
            </div>
          </div>

          {/* Benefits */}
          <div className="space-y-3">
            <h4 className="font-medium flex items-center gap-2">
              <Zap className="h-4 w-4 text-emerald-600" />
              What you'll get with {currentTierInfo.nextTierName}:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {currentTierInfo.benefits.map((benefit, index) => (
                <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>
            
            {/* Requirements */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 mt-3">
              <p className="text-sm text-emerald-800">
                <strong>Required:</strong> {(currentTierInfo as any).requirements}
              </p>
            </div>
          </div>

          {/* Current Usage */}
          {vendorData && (
            <div className="bg-muted/50 rounded-lg p-3 space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Products Used</span>
                <span className="font-medium">
                  {vendorData.current_products_count} / {permissions?.maxProducts === Infinity ? '∞' : permissions?.maxProducts}
                </span>
              </div>
              <Progress 
                value={permissions?.maxProducts === Infinity ? 0 : (vendorData.current_products_count / permissions?.maxProducts!) * 100} 
                className="h-1.5"
              />
              {permissions?.maxProducts !== Infinity && vendorData.current_products_count >= permissions?.maxProducts * 0.8 && (
                <p className="text-xs text-amber-600">
                  You're approaching your product limit. Upgrade to add more products!
                </p>
              )}
            </div>
          )}

          {/* Action */}
          <div className="flex gap-3 pt-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1"
              onClick={() => {/* Show tier comparison */}}
            >
              Compare Tiers
            </Button>
            <Button 
              size="sm" 
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={() => setShowUpgradeModal(true)}
            >
              <TrendingUp className="h-4 w-4 mr-2" />
              Upgrade Now
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <VendorTierUpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        currentTier={currentTier}
        onUpgradeSuccess={handleUpgradeSuccess}
      />
    </>
  );
};