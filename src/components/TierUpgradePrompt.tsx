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
      name: 'Basic Vendor',
      icon: <Users className="h-5 w-5" />,
      color: 'text-muted-foreground',
      progress: 33,
      nextTier: 'tier_2_verified',
      nextTierName: 'Verified Vendor',
      benefits: ['Enhanced visibility', 'Promotions access', 'Bulk upload', '50 product limit'],
      upgradeFee: '₦15,000'
    },
    tier_2_verified: {
      name: 'Verified Vendor',
      icon: <Shield className="h-5 w-5" />,
      color: 'text-success',
      progress: 66,
      nextTier: 'tier_3_trusted',
      nextTierName: 'Trusted Vendor',
      benefits: ['Featured placement', 'Trusted badge', 'Unlimited products', 'Advanced analytics'],
      upgradeFee: '₦35,000'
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
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg bg-primary/10 ${currentTierInfo.color}`}>
                {currentTierInfo.icon}
              </div>
              <div>
                <CardTitle className="text-lg">
                  Upgrade to {currentTierInfo.nextTierName}
                </CardTitle>
                <CardDescription>
                  Unlock more features and grow your business
                </CardDescription>
              </div>
            </div>
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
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
              <Zap className="h-4 w-4 text-primary" />
              What you'll get with {currentTierInfo.nextTierName}:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {currentTierInfo.benefits.map((benefit, index) => (
                <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="h-4 w-4 text-success flex-shrink-0" />
                  <span>{benefit}</span>
                </div>
              ))}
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
                <p className="text-xs text-warning">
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
              className="flex-1"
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