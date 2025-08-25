import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
  Crown, 
  Shield, 
  Star, 
  Upload, 
  BarChart3, 
  Megaphone, 
  Package,
  CheckCircle,
  X,
  ArrowRight,
  AlertTriangle
} from 'lucide-react';
import { useVendorPermissions, type VendorTier } from '@/hooks/useVendorPermissions';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

interface TierUpgradePromptProps {
  currentTier: VendorTier;
  feature?: string;
  description?: string;
  onUpgrade?: () => void;
  triggerElement?: React.ReactNode;
  isDialog?: boolean;
}

const tierIcons = {
  'tier_1_basic': Shield,
  'tier_2_verified': Star,
  'tier_3_trusted': Crown
};

const tierColors = {
  'tier_1_basic': 'text-gray-600 bg-gray-100',
  'tier_2_verified': 'text-green-600 bg-green-100',
  'tier_3_trusted': 'text-yellow-600 bg-yellow-100'
};

export const TierUpgradePrompt: React.FC<TierUpgradePromptProps> = ({
  currentTier,
  feature,
  description,
  onUpgrade,
  triggerElement,
  isDialog = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { getTierPermissions, getUpgradeMessage, getNextTierRequirements } = useVendorPermissions();
  const { toast } = useToast();

  const currentTierInfo = getTierPermissions(currentTier);
  const nextTier = currentTier === 'tier_1_basic' ? 'tier_2_verified' : 'tier_3_trusted';
  const nextTierInfo = getTierPermissions(nextTier);
  const NextTierIcon = tierIcons[nextTier];

  const handleUpgrade = () => {
    setIsOpen(false);
    onUpgrade?.();
    toast({
      title: "Redirecting to Upgrade",
      description: "Complete your KYC verification to unlock more features.",
    });
  };

  const content = (
    <div className="space-y-6">
      {/* Current Tier Status */}
      <div className="text-center">
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${tierColors[currentTier]} mb-4`}>
          {React.createElement(tierIcons[currentTier], { className: "w-4 h-4" })}
          <span className="font-semibold">{currentTierInfo.label} Tier</span>
        </div>
        
        {feature && (
          <Alert className="mb-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>{feature}</strong> is not available in your current tier.
              {description && <span className="block mt-1 text-sm text-muted-foreground">{description}</span>}
            </AlertDescription>
          </Alert>
        )}
      </div>

      {/* Next Tier Benefits */}
      <Card>
        <CardHeader className="text-center pb-4">
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${tierColors[nextTier]} mb-2`}>
            <NextTierIcon className="w-4 h-4" />
            <span className="font-semibold">Upgrade to {nextTierInfo.label}</span>
          </div>
          <CardDescription>
            Unlock more features and grow your business
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Products Limit */}
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <Package className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium">Products</p>
                <p className="text-sm text-muted-foreground">
                  Up to {nextTierInfo.maxProducts === Infinity ? 'Unlimited' : nextTierInfo.maxProducts} products
                </p>
              </div>
              <CheckCircle className="w-4 h-4 text-green-600 ml-auto" />
            </div>

            {/* Promotions */}
            {nextTierInfo.canCreatePromotions && (
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Megaphone className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium">Promotions</p>
                  <p className="text-sm text-muted-foreground">Create discount campaigns</p>
                </div>
                <CheckCircle className="w-4 h-4 text-green-600 ml-auto" />
              </div>
            )}

            {/* Bulk Upload */}
            {nextTierInfo.canAccessBulkUpload && (
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Upload className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium">Bulk Upload</p>
                  <p className="text-sm text-muted-foreground">CSV/Excel import</p>
                </div>
                <CheckCircle className="w-4 h-4 text-green-600 ml-auto" />
              </div>
            )}

            {/* Advanced Analytics */}
            {nextTierInfo.canAccessAdvancedAnalytics && (
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <BarChart3 className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium">Advanced Analytics</p>
                  <p className="text-sm text-muted-foreground">Detailed insights & reports</p>
                </div>
                <CheckCircle className="w-4 h-4 text-green-600 ml-auto" />
              </div>
            )}

            {/* Featured Ads */}
            {nextTierInfo.canAccessFeaturedAds && (
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Star className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium">Featured Ads</p>
                  <p className="text-sm text-muted-foreground">Priority visibility</p>
                </div>
                <CheckCircle className="w-4 h-4 text-green-600 ml-auto" />
              </div>
            )}

            {/* Priority Support */}
            {nextTierInfo.prioritySupport && (
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Shield className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium">Priority Support</p>
                  <p className="text-sm text-muted-foreground">Faster response times</p>
                </div>
                <CheckCircle className="w-4 h-4 text-green-600 ml-auto" />
              </div>
            )}
          </div>

          {/* Requirements */}
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>To upgrade:</strong> {getNextTierRequirements()}
            </AlertDescription>
          </Alert>

          {/* CTA Button */}
          <Button 
            onClick={handleUpgrade}
            className="w-full"
            size="lg"
          >
            Upgrade to {nextTierInfo.label} Tier
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  if (isDialog && triggerElement) {
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          {triggerElement}
        </DialogTrigger>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-primary" />
              Upgrade Your Tier
            </DialogTitle>
            <DialogDescription>
              {getUpgradeMessage(feature)}
            </DialogDescription>
          </DialogHeader>
          {content}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Crown className="w-5 h-5 text-primary" />
          Upgrade Your Tier
        </CardTitle>
        <CardDescription>
          {getUpgradeMessage(feature)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {content}
      </CardContent>
    </Card>
  );
};