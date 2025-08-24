import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { KycTierBadge } from './KycTierBadge';
import { ArrowUpRight, Shield, AlertTriangle, CreditCard } from 'lucide-react';
import { useKycTiers, type KycTier } from '@/hooks/useKycTiers';

interface TransactionLimitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: () => void;
  currentTier: KycTier;
  attemptedAmount: number;
  transactionType: string;
  blockReason: string;
  nextTier: string;
}

export const TransactionLimitModal = ({
  isOpen,
  onClose,
  onUpgrade,
  currentTier,
  attemptedAmount,
  transactionType,
  blockReason,
  nextTier
}: TransactionLimitModalProps) => {
  const { tierInfo, formatCurrency } = useKycTiers();
  
  const currentTierInfo = tierInfo[currentTier];
  const nextTierKey = getNextTierKey(currentTier);
  const nextTierInfo = nextTierKey ? tierInfo[nextTierKey] : null;

  const getTransactionTypeDisplay = (type: string) => {
    const types: Record<string, string> = {
      wallet_funding: 'Wallet Funding',
      withdrawal: 'Withdrawal',
      escrow_payment: 'Escrow Payment',
      rent_to_own: 'Rent-to-Own Payment',
      property_payment: 'Property Payment',
      inspection_fee: 'Inspection Fee',
      featured_listing: 'Featured Listing',
      utilities_payment: 'Utilities Payment'
    };
    return types[type] || 'Transaction';
  };

  const getBlockReasonDisplay = (reason: string) => {
    const reasons: Record<string, { title: string; description: string }> = {
      wallet_cap_exceeded: {
        title: 'Wallet Limit Exceeded',
        description: 'This transaction would exceed your wallet balance limit.'
      },
      transaction_limit_exceeded: {
        title: 'Transaction Limit Exceeded',
        description: 'This transaction exceeds your per-transaction limit.'
      },
      daily_limit_exceeded: {
        title: 'Daily Limit Exceeded',
        description: 'You have reached your daily transaction limit.'
      },
      escrow_limit_exceeded: {
        title: 'Escrow Limit Exceeded',
        description: 'This escrow payment exceeds your tier limit.'
      },
      rent_to_own_not_allowed: {
        title: 'Feature Not Available',
        description: 'Rent-to-own is not available for your current tier.'
      },
      featured_ads_not_allowed: {
        title: 'Feature Not Available',
        description: 'Featured listings are not available for your current tier.'
      }
    };
    return reasons[reason] || { title: 'Transaction Blocked', description: 'This transaction cannot be processed with your current limits.' };
  };

  const blockInfo = getBlockReasonDisplay(blockReason);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            {blockInfo.title}
          </DialogTitle>
          <DialogDescription>
            {blockInfo.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Transaction Details */}
          <Alert>
            <CreditCard className="w-4 h-4" />
            <AlertDescription>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Transaction Type:</span>
                  <span>{getTransactionTypeDisplay(transactionType)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium">Amount:</span>
                  <span className="font-mono text-destructive">₦{attemptedAmount.toLocaleString()}</span>
                </div>
              </div>
            </AlertDescription>
          </Alert>

          {/* Current Tier Info */}
          <div className="bg-muted/50 p-4 rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-medium">Current Tier:</span>
              <KycTierBadge tier={currentTier} size="sm" />
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-muted-foreground">Wallet Limit:</span>
                <div className="font-mono">{formatCurrency(currentTierInfo.limits.wallet_cap)}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Per Transaction:</span>
                <div className="font-mono">{formatCurrency(currentTierInfo.limits.daily_limit)}</div>
              </div>
            </div>
          </div>

          {/* Upgrade Benefits */}
          {nextTierInfo && (
            <div className="bg-gradient-to-r from-primary/10 to-accent/10 p-4 rounded-lg border border-primary/20">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-4 h-4 text-primary" />
                <span className="font-medium text-primary">Upgrade to {nextTier}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Wallet Limit:</span>
                  <div className="font-mono text-primary font-medium">
                    {formatCurrency(nextTierInfo.limits.wallet_cap)}
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground">Per Transaction:</span>
                  <div className="font-mono text-primary font-medium">
                    {formatCurrency(nextTierInfo.limits.daily_limit)}
                  </div>
                </div>
              </div>
              
              {/* Additional Benefits */}
              <div className="mt-3 space-y-1">
                {nextTierInfo.limits.featured_ads && !currentTierInfo.limits.featured_ads && (
                  <Badge variant="secondary" className="text-xs">✨ Featured Listings</Badge>
                )}
                {nextTierInfo.limits.rent_to_own_allowed && !currentTierInfo.limits.rent_to_own_allowed && (
                  <Badge variant="secondary" className="text-xs">🏠 Rent-to-Own</Badge>
                )}
                {nextTierInfo.limits.escrow_allowed && !currentTierInfo.limits.escrow_allowed && (
                  <Badge variant="secondary" className="text-xs">🔒 Full Escrow</Badge>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button onClick={onUpgrade} className="flex-1">
              <ArrowUpRight className="w-4 h-4 mr-2" />
              Upgrade Now
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

function getNextTierKey(currentTier: KycTier): KycTier | null {
  const tiers: KycTier[] = ['tier_1_basic', 'tier_2_business_lite', 'tier_3_verified_business', 'tier_4_enterprise'];
  const currentIndex = tiers.indexOf(currentTier);
  return currentIndex < tiers.length - 1 ? tiers[currentIndex + 1] : null;
}