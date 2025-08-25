import React, { useState, useEffect } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  AlertTriangle, 
  ArrowUp, 
  CheckCircle,
  DollarSign,
  Shield,
  Lock
} from 'lucide-react';
import { KycTierBadge } from './KycTierBadge';
import { useKycValidation } from '@/hooks/useKycValidation';
import { useKycTiers } from '@/hooks/useKycTiers';

interface EscrowLimitCheckerProps {
  amount?: number;
  onAmountChange?: (amount: number) => void;
  onUpgradeClick?: () => void;
  showInput?: boolean;
  userId?: string;
  className?: string;
}

export const EscrowLimitChecker: React.FC<EscrowLimitCheckerProps> = ({
  amount = 0,
  onAmountChange,
  onUpgradeClick,
  showInput = true,
  userId,
  className = ""
}) => {
  const [inputAmount, setInputAmount] = useState(amount.toString());
  const [isValid, setIsValid] = useState(true);
  const [validationMessage, setValidationMessage] = useState('');
  const [upgradeMessage, setUpgradeMessage] = useState('');
  
  const { currentTier, tierLimits } = useKycTiers();
  const { checkEscrowLimit, formatCurrency, getTierDisplayName } = useKycValidation();

  useEffect(() => {
    if (amount > 0) {
      validateAmount(amount);
    }
  }, [amount, currentTier, tierLimits]);

  const validateAmount = async (checkAmount: number) => {
    if (!checkAmount || checkAmount <= 0) {
      setIsValid(true);
      setValidationMessage('');
      setUpgradeMessage('');
      return;
    }

    const result = await checkEscrowLimit(checkAmount, userId);
    if (result) {
      setIsValid(result.allowed);
      setValidationMessage(result.message);
      setUpgradeMessage(result.upgrade_suggestion);
    }
  };

  const handleAmountChange = (value: string) => {
    setInputAmount(value);
    const numValue = parseFloat(value.replace(/[^0-9.]/g, '')) || 0;
    
    if (onAmountChange) {
      onAmountChange(numValue);
    }
    
    validateAmount(numValue);
  };

  const formatInputValue = (value: string): string => {
    const numValue = parseFloat(value.replace(/[^0-9.]/g, ''));
    if (isNaN(numValue)) return '';
    return numValue.toLocaleString('en-NG');
  };

  const getMaxEscrowAmount = (): number => {
    return tierLimits?.escrow_allowed ? 
      (tierLimits.wallet_cap || tierLimits.daily_limit || 500000) : 
      500000;
  };

  const getNextTierBenefit = (): string => {
    switch (currentTier) {
      case 'tier_1_basic':
        return 'Upgrade to Tier 2 for ₦5M escrow limit';
      case 'tier_2_business_lite':
        return 'Upgrade to Tier 3 for unlimited escrow';
      default:
        return '';
    }
  };

  const maxAmount = getMaxEscrowAmount();
  const currentAmount = parseFloat(inputAmount.replace(/[^0-9.]/g, '')) || 0;
  const utilizationPercentage = (currentAmount / maxAmount) * 100;
  const nextTierBenefit = getNextTierBenefit();

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Current Tier Status */}
      <div className="flex items-center justify-between">
        <KycTierBadge tier={currentTier} />
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Escrow Limit</p>
          <p className="font-medium">
            {tierLimits?.escrow_allowed ? formatCurrency(maxAmount) : 'Escrow Disabled'}
          </p>
        </div>
      </div>

      {/* Amount Input */}
      {showInput && (
        <div className="space-y-2">
          <Label htmlFor="escrow-amount">Transaction Amount</Label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              id="escrow-amount"
              type="text"
              placeholder="Enter amount"
              value={inputAmount}
              onChange={(e) => handleAmountChange(e.target.value)}
              className={`pl-10 ${!isValid ? 'border-red-500' : ''}`}
            />
          </div>
          
          {currentAmount > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {formatCurrency(currentAmount)} of {formatCurrency(maxAmount)}
              </span>
              <span className={`font-medium ${utilizationPercentage > 90 ? 'text-red-600' : utilizationPercentage > 70 ? 'text-amber-600' : 'text-green-600'}`}>
                {utilizationPercentage.toFixed(1)}%
              </span>
            </div>
          )}
        </div>
      )}

      {/* Validation Results */}
      {!isValid && validationMessage && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-2">
              <p>{validationMessage}</p>
              {upgradeMessage && (
                <p className="text-sm">
                  <strong>Solution:</strong> {upgradeMessage}
                </p>
              )}
              {onUpgradeClick && upgradeMessage && (
                <Button variant="outline" size="sm" onClick={onUpgradeClick} className="mt-2">
                  <ArrowUp className="w-4 h-4 mr-1" />
                  Upgrade Now
                </Button>
              )}
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Success State */}
      {isValid && currentAmount > 0 && tierLimits?.escrow_allowed && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            <div className="flex items-center justify-between">
              <span>✅ Transaction amount is within your tier limits</span>
              <Badge variant="default" className="text-green-600">
                <Shield className="w-3 h-3 mr-1" />
                Approved
              </Badge>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Escrow Not Available */}
      {!tierLimits?.escrow_allowed && (
        <Alert variant="destructive">
          <Lock className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-2">
              <p>Escrow transactions are not available for {getTierDisplayName(currentTier)}.</p>
              {nextTierBenefit && (
                <p className="text-sm">
                  <strong>Upgrade required:</strong> {nextTierBenefit}
                </p>
              )}
              {onUpgradeClick && (
                <Button variant="outline" size="sm" onClick={onUpgradeClick} className="mt-2">
                  <ArrowUp className="w-4 h-4 mr-1" />
                  Enable Escrow
                </Button>
              )}
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* High Utilization Warning */}
      {isValid && currentAmount > 0 && utilizationPercentage > 80 && utilizationPercentage <= 100 && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-2">
              <p>
                You're using {utilizationPercentage.toFixed(1)}% of your escrow limit. 
                {nextTierBenefit && ` ${nextTierBenefit}.`}
              </p>
              {onUpgradeClick && nextTierBenefit && (
                <Button variant="outline" size="sm" onClick={onUpgradeClick} className="mt-2">
                  <ArrowUp className="w-4 h-4 mr-1" />
                  Increase Limit
                </Button>
              )}
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Tier Benefits Preview */}
      {currentTier !== 'tier_3_verified_business' && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <ArrowUp className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-900">Unlock Higher Limits</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            {currentTier === 'tier_1_basic' && (
              <>
                <div className="bg-white/70 rounded p-2">
                  <div className="font-medium text-blue-800">Tier 2 - Business</div>
                  <div className="text-blue-600">₦5M escrow limit</div>
                </div>
                <div className="bg-white/50 rounded p-2 opacity-75">
                  <div className="font-medium text-green-800">Tier 3 - Verified</div>
                  <div className="text-green-600">Unlimited escrow</div>
                </div>
              </>
            )}
            {currentTier === 'tier_2_business_lite' && (
              <div className="bg-white/70 rounded p-2">
                <div className="font-medium text-green-800">Tier 3 - Fully Verified</div>
                <div className="text-green-600">Unlimited escrow transactions</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};