import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type KycTier = 'tier_1_basic' | 'tier_2_business_lite' | 'tier_3_verified_business' | 'tier_4_enterprise';

interface KycTierLimits {
  maxProperties: number;
  escrowLimit: number;
  canAccessFeaturedListings: boolean;
  canAccessPremiumServices: boolean;
  canAccessPrioritySupport: boolean;
  // Legacy compatibility properties
  wallet_cap: number;
  daily_limit: number;
  escrow_allowed: boolean;
  rent_to_own_allowed: boolean;
  featured_ads: boolean;
  listing_limit: number;
}

interface UseKycTiersReturn {
  currentTier: KycTier;
  limits: KycTierLimits;
  loading: boolean;
  refreshTier: () => Promise<void>;
  getTierLimits: (tier: KycTier) => KycTierLimits;
  getTierDisplayName: (tier: KycTier) => string;
  getNextTier: (currentTier: KycTier) => KycTier | null;
  // Legacy compatibility properties
  tierLimits: KycTierLimits;
  formatCurrency: (amount: number) => string;
  getCurrentTierInfo: () => any;
  getAllTiers: () => any[];
  upgradeRequests?: any[];
  canUpgradeTo?: (tier: KycTier) => boolean;
  hasPendingRequest?: (tier: KycTier) => boolean;
  requestTierUpgrade?: (tier: KycTier) => Promise<void>;
  tierInfo?: any;
}

const tierLimitsMap: Record<KycTier, KycTierLimits> = {
  tier_1_basic: {
    maxProperties: 20, // Updated for vendor product limit
    escrowLimit: 500000,
    canAccessFeaturedListings: false,
    canAccessPremiumServices: false,
    canAccessPrioritySupport: false,
    // Legacy compatibility
    wallet_cap: 500000,
    daily_limit: 50000,
    escrow_allowed: true,
    rent_to_own_allowed: false,
    featured_ads: false,
    listing_limit: 20 // Updated for vendor product limit
  },
  tier_2_business_lite: {
    maxProperties: 50, // Increased for verified vendors
    escrowLimit: 5000000,
    canAccessFeaturedListings: true,
    canAccessPremiumServices: true,
    canAccessPrioritySupport: true,
    // Legacy compatibility
    wallet_cap: 5000000,
    daily_limit: 500000,
    escrow_allowed: true,
    rent_to_own_allowed: true,
    featured_ads: true,
    listing_limit: 50 // Updated to match maxProperties
  },
  tier_3_verified_business: {
    maxProperties: -1, // Unlimited
    escrowLimit: -1, // Unlimited
    canAccessFeaturedListings: true,
    canAccessPremiumServices: true,
    canAccessPrioritySupport: true,
    // Legacy compatibility
    wallet_cap: -1,
    daily_limit: -1,
    escrow_allowed: true,
    rent_to_own_allowed: true,
    featured_ads: true,
    listing_limit: -1
  },
  tier_4_enterprise: {
    maxProperties: -1, // Unlimited
    escrowLimit: -1, // Unlimited
    canAccessFeaturedListings: true,
    canAccessPremiumServices: true,
    canAccessPrioritySupport: true,
    // Legacy compatibility
    wallet_cap: -1,
    daily_limit: -1,
    escrow_allowed: true,
    rent_to_own_allowed: true,
    featured_ads: true,
    listing_limit: -1
  }
};

const tierDisplayNames: Record<KycTier, string> = {
  tier_1_basic: 'Basic Verification',
  tier_2_business_lite: 'Business Verified',
  tier_3_verified_business: 'Fully Verified',
  tier_4_enterprise: 'Enterprise'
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
    const tierOrder: KycTier[] = ['tier_1_basic', 'tier_2_business_lite', 'tier_3_verified_business', 'tier_4_enterprise'];
    const currentIndex = tierOrder.indexOf(currentTier);
    
    if (currentIndex >= 0 && currentIndex < tierOrder.length - 1) {
      return tierOrder[currentIndex + 1];
    }
    
    return null;
  };

  const formatCurrency = (amount: number): string => {
    if (amount === -1) return 'Unlimited';
    if (amount >= 1000000) {
      return `₦${(amount / 1000000).toFixed(1)}M`;
    } else if (amount >= 1000) {
      return `₦${(amount / 1000).toFixed(0)}k`;
    }
    return `₦${amount}`;
  };

  const getCurrentTierInfo = () => {
    return {
      tier: currentTier,
      displayName: getTierDisplayName(currentTier),
      limits: getTierLimits(currentTier)
    };
  };

  const getAllTiers = () => {
    return Object.keys(tierLimitsMap).map(tier => ({
      tier: tier as KycTier,
      displayName: getTierDisplayName(tier as KycTier),
      limits: getTierLimits(tier as KycTier)
    }));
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
    getNextTier,
    // Legacy compatibility
    tierLimits: getTierLimits(currentTier),
    formatCurrency,
    getCurrentTierInfo,
    getAllTiers,
    upgradeRequests: [],
    canUpgradeTo: (tier: KycTier) => true,
    hasPendingRequest: (tier: KycTier) => false,
    requestTierUpgrade: async (tier: KycTier) => {},
    tierInfo: getCurrentTierInfo()
  };
};