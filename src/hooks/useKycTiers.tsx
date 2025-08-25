import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type KycTier = 'tier_1_basic' | 'tier_2_business_lite' | 'tier_3_verified_business';

interface KycTierLimits {
  maxProperties: number;
  escrowLimit: number;
  canAccessFeaturedListings: boolean;
  canAccessPremiumServices: boolean;
  canAccessPrioritySupport: boolean;
}

interface UseKycTiersReturn {
  currentTier: KycTier;
  limits: KycTierLimits;
  loading: boolean;
  refreshTier: () => Promise<void>;
  getTierLimits: (tier: KycTier) => KycTierLimits;
  getTierDisplayName: (tier: KycTier) => string;
  getNextTier: (currentTier: KycTier) => KycTier | null;
}

const tierLimitsMap: Record<KycTier, KycTierLimits> = {
  tier_1_basic: {
    maxProperties: 5,
    escrowLimit: 500000,
    canAccessFeaturedListings: false,
    canAccessPremiumServices: false,
    canAccessPrioritySupport: false
  },
  tier_2_business_lite: {
    maxProperties: 20,
    escrowLimit: 5000000,
    canAccessFeaturedListings: true,
    canAccessPremiumServices: false,
    canAccessPrioritySupport: true
  },
  tier_3_verified_business: {
    maxProperties: -1, // Unlimited
    escrowLimit: -1, // Unlimited
    canAccessFeaturedListings: true,
    canAccessPremiumServices: true,
    canAccessPrioritySupport: true
  }
};

const tierDisplayNames: Record<KycTier, string> = {
  tier_1_basic: 'Basic Verification',
  tier_2_business_lite: 'Business Verified',
  tier_3_verified_business: 'Fully Verified'
};

export const useKycTiers = (userId?: string): UseKycTiersReturn => {
  const [currentTier, setCurrentTier] = useState<KycTier>('tier_1_basic');
  const [loading, setLoading] = useState(true);

  const fetchUserTier = async () => {
    if (!userId) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('users')
        .select('kyc_tier')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching user tier:', error);
        return;
      }

      if (data?.kyc_tier) {
        setCurrentTier(data.kyc_tier as KycTier);
      }
    } catch (error) {
      console.error('Error fetching user tier:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshTier = async () => {
    setLoading(true);
    await fetchUserTier();
  };

  const getTierLimits = (tier: KycTier): KycTierLimits => {
    return tierLimitsMap[tier];
  };

  const getTierDisplayName = (tier: KycTier): string => {
    return tierDisplayNames[tier];
  };

  const getNextTier = (currentTier: KycTier): KycTier | null => {
    const tierOrder: KycTier[] = ['tier_1_basic', 'tier_2_business_lite', 'tier_3_verified_business'];
    const currentIndex = tierOrder.indexOf(currentTier);
    
    if (currentIndex >= 0 && currentIndex < tierOrder.length - 1) {
      return tierOrder[currentIndex + 1];
    }
    
    return null;
  };

  useEffect(() => {
    fetchUserTier();
  }, [userId]);

  return {
    currentTier,
    limits: getTierLimits(currentTier),
    loading,
    refreshTier,
    getTierLimits,
    getTierDisplayName,
    getNextTier
  };
};