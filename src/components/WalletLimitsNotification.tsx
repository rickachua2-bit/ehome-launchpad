import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { KycTierBadge } from './KycTierBadge';
import { AlertTriangle, TrendingUp, Shield, X, ChevronRight } from 'lucide-react';

type KycTier = 'tier_1_basic' | 'tier_2_business_lite' | 'tier_3_verified_business' | 'tier_4_enterprise';

interface LimitExceededData {
  reason: 'wallet_cap_exceeded' | 'transaction_limit_exceeded' | 'daily_limit_exceeded';
  current_tier: KycTier;
  current_limit: number;
  attempted_amount: number;
  message: string;
}

interface WalletLimitsNotificationProps {
  data: LimitExceededData | null;
  onClose: () => void;
  onUpgradeClick: () => void;
}

export const WalletLimitsNotification = ({ 
  data, 
  onClose, 
  onUpgradeClick 
}: WalletLimitsNotificationProps) => {
  if (!data) return null;

  const getNextTier = (currentTier: KycTier): KycTier | null => {
    const tierOrder: KycTier[] = ['tier_1_basic', 'tier_2_business_lite', 'tier_3_verified_business', 'tier_4_enterprise'];
    const currentIndex = tierOrder.indexOf(currentTier);
    return currentIndex < tierOrder.length - 1 ? tierOrder[currentIndex + 1] : null;
  };

  const getTierBenefits = (tier: string) => {
    const benefits = {
      'tier_2_business_lite': {
        walletCap: '₦500,000',
        dailyLimit: '₦200,000',
        features: ['Escrow payments', 'Business transactions', 'Higher limits']
      },
      'tier_3_verified_business': {
        walletCap: '₦5,000,000',
        dailyLimit: '₦2,000,000',
        features: ['Rent-to-own programs', 'Featured listings', 'Premium escrow']
      },
      'tier_4_enterprise': {
        walletCap: '₦50,000,000',
        dailyLimit: '₦10,000,000',
        features: ['Corporate escrow', 'Bulk payments', 'Enterprise dashboard']
      }
    };
    return benefits[tier as keyof typeof benefits];
  };

  const getAlertVariant = () => {
    switch (data.reason) {
      case 'wallet_cap_exceeded':
        return 'warning';
      case 'transaction_limit_exceeded':
        return 'destructive';
      case 'daily_limit_exceeded':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getIcon = () => {
    switch (data.reason) {
      case 'wallet_cap_exceeded':
        return <AlertTriangle className="w-5 h-5" />;
      case 'transaction_limit_exceeded':
        return <Shield className="w-5 h-5" />;
      case 'daily_limit_exceeded':
        return <AlertTriangle className="w-5 h-5" />;
      default:
        return <AlertTriangle className="w-5 h-5" />;
    }
  };

  const nextTier = getNextTier(data.current_tier);
  const nextTierBenefits = nextTier ? getTierBenefits(nextTier) : null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="max-w-md w-full border-2 border-destructive/20 shadow-xl">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-destructive/10 text-destructive">
                {getIcon()}
              </div>
              <div>
                <h3 className="font-semibold text-lg">Transaction Blocked</h3>
                <KycTierBadge tier={data.current_tier} size="sm" />
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>

          <Alert className={`mb-4 border-${getAlertVariant()}/20 bg-${getAlertVariant()}/5`}>
            <AlertDescription className="text-sm">
              {data.message}
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            <div className="bg-muted/50 p-3 rounded-lg">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Attempted Amount:</span>
                <span className="font-semibold">₦{data.attempted_amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-sm mt-1">
                <span className="text-muted-foreground">Current Limit:</span>
                <span className="font-semibold">₦{data.current_limit.toLocaleString()}</span>
              </div>
            </div>

            {nextTier && nextTierBenefits && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  Upgrade to unlock higher limits
                </div>
                
                <div className="bg-gradient-to-r from-primary/10 to-accent/10 p-3 rounded-lg border border-primary/20">
                  <div className="flex items-center justify-between mb-2">
                    <KycTierBadge tier={nextTier} />
                    <ChevronRight className="w-4 h-4 text-primary" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                    <div>
                      <p className="text-muted-foreground">Wallet Limit</p>
                      <p className="font-semibold text-primary">{nextTierBenefits.walletCap}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Daily Limit</p>
                      <p className="font-semibold text-primary">{nextTierBenefits.dailyLimit}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    {nextTierBenefits.features.map((feature, index) => (
                      <div key={index} className="flex items-center gap-2 text-xs">
                        <div className="w-1 h-1 bg-primary rounded-full"></div>
                        <span className="text-primary/80">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button 
                    className="flex-1" 
                    onClick={onUpgradeClick}
                  >
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Upgrade KYC Tier
                  </Button>
                  <Button variant="outline" onClick={onClose}>
                    Later
                  </Button>
                </div>
              </div>
            )}

            {!nextTier && (
              <div className="text-center py-4">
                <Badge variant="secondary" className="mb-2">
                  Maximum Tier Reached
                </Badge>
                <p className="text-sm text-muted-foreground">
                  You are already on the highest KYC tier. Contact support for special limits.
                </p>
                <Button variant="outline" className="mt-3" onClick={onClose}>
                  Close
                </Button>
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t text-xs text-center text-muted-foreground flex items-center justify-center gap-1">
            <Shield className="w-3 h-3" />
            All transactions require OTP verification for security
          </div>
        </CardContent>
      </Card>
    </div>
  );
};