import { useKycTiers } from './useKycTiers';
import { useWallet } from './useWallet';
import { useOTPTransaction } from './useOTPTransaction';
import { useToast } from './use-toast';
import { supabase } from '@/integrations/supabase/client';

export type TransactionType = 
  | 'wallet_funding' 
  | 'withdrawal' 
  | 'escrow_payment' 
  | 'rent_to_own' 
  | 'property_payment' 
  | 'inspection_fee'
  | 'featured_listing'
  | 'utilities_payment';

export interface TransactionValidationResult {
  allowed: boolean;
  reason?: string;
  message?: string;
  currentTier?: string;
  requiresUpgrade?: boolean;
  nextTier?: string;
}

export const useTransactionValidation = () => {
  const { currentTier, tierLimits } = useKycTiers();
  const { checkTransactionLimits } = useWallet();
  const { requireOTPForTransaction } = useOTPTransaction();
  const { toast } = useToast();

  const validateTransaction = async (
    amount: number,
    transactionType: TransactionType,
    additionalContext?: any
  ): Promise<TransactionValidationResult> => {
    try {
      // Check basic wallet limits first (only for core wallet operations)
      let walletLimitCheck: any = { allowed: true };
      
      if (['wallet_funding', 'withdrawal', 'escrow_payment', 'rent_to_own', 'property_payment'].includes(transactionType)) {
        walletLimitCheck = await checkTransactionLimits(
          amount, 
          transactionType === 'wallet_funding' ? 'credit' : 'debit',
          transactionType as any
        );
      }

      if (!walletLimitCheck.allowed) {
        return {
          allowed: false,
          reason: walletLimitCheck.reason,
          message: walletLimitCheck.message,
          currentTier: walletLimitCheck.user_tier,
          requiresUpgrade: true,
          nextTier: getNextTierRecommendation(walletLimitCheck.user_tier)
        };
      }

      // Check transaction-specific rules
      const specificCheck = await checkTransactionSpecificRules(amount, transactionType, additionalContext);
      
      if (!specificCheck.allowed) {
        return specificCheck;
      }

      return { allowed: true };
    } catch (error) {
      console.error('Transaction validation error:', error);
      return {
        allowed: false,
        reason: 'validation_error',
        message: 'Unable to validate transaction. Please try again.'
      };
    }
  };

  const checkTransactionSpecificRules = async (
    amount: number,
    transactionType: TransactionType,
    additionalContext?: any
  ): Promise<TransactionValidationResult> => {
    if (!tierLimits) {
      return { allowed: false, reason: 'tier_info_unavailable', message: 'Unable to determine tier limits' };
    }

    switch (transactionType) {
      case 'escrow_payment':
        return checkEscrowLimits(amount);
      
      case 'rent_to_own':
        return checkRentToOwnLimits(amount);
      
      case 'property_payment':
        return checkPropertyPaymentLimits(amount);
      
      case 'inspection_fee':
        // All tiers can pay inspection fees up to their daily limit
        return { allowed: true };
      
      case 'featured_listing':
        return checkFeaturedListingLimits(amount);
      
      default:
        return { allowed: true };
    }
  };

  const checkEscrowLimits = (amount: number): TransactionValidationResult => {
    if (!tierLimits) return { allowed: false };

    const escrowLimits = {
      tier_1_basic: 100000,
      tier_2_business_lite: 500000,
      tier_3_verified_business: 5000000,
      tier_4_enterprise: Infinity
    };

    const limit = escrowLimits[currentTier] || 0;
    
    if (amount > limit) {
      return {
        allowed: false,
        reason: 'escrow_limit_exceeded',
        message: `Escrow payment of ₦${amount.toLocaleString()} exceeds your ${currentTier} limit of ₦${limit.toLocaleString()}.`,
        currentTier,
        requiresUpgrade: true,
        nextTier: getNextTierRecommendation(currentTier)
      };
    }

    return { allowed: true };
  };

  const checkRentToOwnLimits = (amount: number): TransactionValidationResult => {
    if (!tierLimits?.rent_to_own_allowed) {
      return {
        allowed: false,
        reason: 'rent_to_own_not_allowed',
        message: `Rent-to-own is not available for ${currentTier}. Upgrade to Tier 3 or higher.`,
        currentTier,
        requiresUpgrade: true,
        nextTier: 'Tier 3 (Verified Business)'
      };
    }

    return { allowed: true };
  };

  const checkPropertyPaymentLimits = (amount: number): TransactionValidationResult => {
    // For property payments, use regular transaction limits
    return { allowed: true };
  };

  const checkFeaturedListingLimits = (amount: number): TransactionValidationResult => {
    if (!tierLimits?.featured_ads) {
      return {
        allowed: false,
        reason: 'featured_ads_not_allowed',
        message: `Featured listings are not available for ${currentTier}. Upgrade to Tier 3 or higher.`,
        currentTier,
        requiresUpgrade: true,
        nextTier: 'Tier 3 (Verified Business)'
      };
    }

    return { allowed: true };
  };

  const getNextTierRecommendation = (tier?: string): string => {
    switch (tier) {
      case 'tier_1_basic': return 'Tier 2 (Business Lite)';
      case 'tier_2_business_lite': return 'Tier 3 (Verified Business)';
      case 'tier_3_verified_business': return 'Tier 4 (Enterprise)';
      default: return 'Higher Tier';
    }
  };

  const executeTransactionWithValidation = async (
    amount: number,
    transactionType: TransactionType,
    userEmail: string,
    transactionCallback: () => Promise<boolean>,
    additionalContext?: any
  ): Promise<boolean> => {
    // Step 1: Validate transaction limits
    const validation = await validateTransaction(amount, transactionType, additionalContext);
    
    if (!validation.allowed) {
      toast({
        title: "Transaction Blocked",
        description: validation.message,
        variant: "destructive",
      });

      // Send upgrade notification
      if (validation.requiresUpgrade) {
        await sendUpgradeNotification(validation.reason!, validation.currentTier!, transactionType, amount);
      }

      return false;
    }

    // Step 2: Require OTP for all transactions
    try {
      await new Promise<void>((resolve, reject) => {
        requireOTPForTransaction(userEmail, {
          amount,
          transactionType: getOTPTransactionType(transactionType),
          description: getTransactionDescription(amount, transactionType)
        }, resolve);
      });

      // Step 3: Execute the actual transaction
      return await transactionCallback();
    } catch (error) {
      toast({
        title: "Transaction Failed",
        description: "OTP verification failed or transaction could not be completed",
        variant: "destructive",
      });
      return false;
    }
  };

  const getOTPTransactionType = (transactionType: TransactionType): "wallet_funding" | "withdrawal" | "fund_transfer" | "escrow_release" | "property_transaction" | "rent_payment" => {
    const mapping: Record<TransactionType, "wallet_funding" | "withdrawal" | "fund_transfer" | "escrow_release" | "property_transaction" | "rent_payment"> = {
      wallet_funding: 'wallet_funding',
      withdrawal: 'withdrawal',
      escrow_payment: 'escrow_release',
      rent_to_own: 'property_transaction',
      property_payment: 'property_transaction',
      inspection_fee: 'fund_transfer',
      featured_listing: 'fund_transfer',
      utilities_payment: 'fund_transfer'
    };
    return mapping[transactionType];
  };

  const getTransactionDescription = (amount: number, transactionType: TransactionType): string => {
    const descriptions: Record<TransactionType, string> = {
      wallet_funding: `Fund wallet with ₦${amount.toLocaleString()}`,
      withdrawal: `Withdraw ₦${amount.toLocaleString()} from wallet`,
      escrow_payment: `Escrow payment of ₦${amount.toLocaleString()}`,
      rent_to_own: `Rent-to-own payment of ₦${amount.toLocaleString()}`,
      property_payment: `Property payment of ₦${amount.toLocaleString()}`,
      inspection_fee: `Inspection fee payment of ₦${amount.toLocaleString()}`,
      featured_listing: `Featured listing payment of ₦${amount.toLocaleString()}`,
      utilities_payment: `Utilities payment of ₦${amount.toLocaleString()}`
    };
    return descriptions[transactionType] || `Payment of ₦${amount.toLocaleString()}`;
  };

  const sendUpgradeNotification = async (
    reason: string, 
    currentTier: string, 
    transactionType: TransactionType,
    amount: number
  ) => {
    try {
      await supabase.functions.invoke('wallet-limit-notifications', {
        body: {
          user_id: (await supabase.auth.getUser()).data.user?.id,
          notification_type: 'transaction_blocked',
          current_tier: currentTier,
          transaction_type: transactionType,
          attempted_amount: amount,
          block_reason: reason,
          upgrade_required: true
        }
      });
    } catch (error) {
      console.error('Failed to send upgrade notification:', error);
    }
  };

  return {
    validateTransaction,
    executeTransactionWithValidation,
    currentTier,
    tierLimits
  };
};