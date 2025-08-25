import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { KycTier } from '@/hooks/useKycTiers';

interface ValidationRequest {
  user_id?: string;
  validation_type: 'property_listing' | 'escrow_transaction' | 'featured_ad' | 'premium_service';
  amount?: number;
  current_count?: number;
}

interface ValidationResult {
  success: boolean;
  allowed: boolean;
  tier: KycTier;
  limits: {
    tier: string;
    max_properties: number | null;
    max_escrow_amount: number;
    max_daily_transactions: number;
    featured_ads_allowed: boolean;
    premium_services_allowed: boolean;
  };
  message: string;
  upgrade_suggestion: string;
}

export const useKycValidation = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const validateAction = async (request: ValidationRequest): Promise<ValidationResult | null> => {
    try {
      setLoading(true);
      
      // Get current user if not provided
      let userId = request.user_id;
      if (!userId) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          throw new Error('User not authenticated');
        }
        userId = user.id;
      }

      const { data, error } = await supabase.functions.invoke('kyc-tier-validation', {
        body: {
          ...request,
          user_id: userId
        }
      });

      if (error) {
        console.error('Validation error:', error);
        toast({
          title: "Validation Error",
          description: "Failed to validate KYC limits",
          variant: "destructive"
        });
        return null;
      }

      return data as ValidationResult;
    } catch (error) {
      console.error('KYC validation error:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Validation failed",
        variant: "destructive"
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const checkPropertyListingLimit = async (currentCount: number, userId?: string): Promise<ValidationResult | null> => {
    return validateAction({
      user_id: userId,
      validation_type: 'property_listing',
      current_count: currentCount
    });
  };

  const checkEscrowLimit = async (amount: number, userId?: string): Promise<ValidationResult | null> => {
    return validateAction({
      user_id: userId,
      validation_type: 'escrow_transaction',
      amount
    });
  };

  const checkFeaturedAdAccess = async (userId?: string): Promise<ValidationResult | null> => {
    return validateAction({
      user_id: userId,
      validation_type: 'featured_ad'
    });
  };

  const checkPremiumServiceAccess = async (userId?: string): Promise<ValidationResult | null> => {
    return validateAction({
      user_id: userId,
      validation_type: 'premium_service'
    });
  };

  const showUpgradeDialog = (result: ValidationResult) => {
    toast({
      title: "Upgrade Required",
      description: result.upgrade_suggestion || result.message,
      variant: "default",
    });
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getTierDisplayName = (tier: KycTier): string => {
    const names = {
      'tier_1_basic': 'Tier 1 - Basic',
      'tier_2_business_lite': 'Tier 2 - Business',
      'tier_3_verified_business': 'Tier 3 - Fully Verified',
      'tier_4_enterprise': 'Tier 4 - Enterprise'
    };
    return names[tier] || tier;
  };

  const getTierColor = (tier: KycTier): string => {
    const colors = {
      'tier_1_basic': 'text-gray-600',
      'tier_2_business_lite': 'text-blue-600',
      'tier_3_verified_business': 'text-green-600',
      'tier_4_enterprise': 'text-purple-600'
    };
    return colors[tier] || 'text-gray-600';
  };

  const getTierBenefits = (tier: KycTier): string[] => {
    const benefits = {
      'tier_1_basic': [
        'Up to 5 property listings',
        '₦500k transaction limit',
        'Basic inspection booking'
      ],
      'tier_2_business_lite': [
        'Up to 20 property listings',
        '₦5M transaction limit',
        'Featured ad requests',
        'Priority support'
      ],
      'tier_3_verified_business': [
        'Unlimited property listings',
        'Unlimited transactions',
        'Premium advertising',
        'Advanced analytics',
        'Priority placement'
      ],
      'tier_4_enterprise': [
        'All Tier 3 benefits',
        'Dedicated account manager',
        'Custom integrations',
        'White-label options'
      ]
    };
    return benefits[tier] || [];
  };

  return {
    loading,
    validateAction,
    checkPropertyListingLimit,
    checkEscrowLimit,
    checkFeaturedAdAccess,
    checkPremiumServiceAccess,
    showUpgradeDialog,
    formatCurrency,
    getTierDisplayName,
    getTierColor,
    getTierBenefits
  };
};