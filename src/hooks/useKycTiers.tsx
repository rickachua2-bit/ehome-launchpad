import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export type KycTier = 'tier_1_basic' | 'tier_2_business_lite' | 'tier_3_verified_business' | 'tier_4_enterprise';

interface KycTierLimits {
  wallet_cap: number;
  daily_limit: number;
  listing_limit: number | null;
  featured_ads: boolean;
  escrow_allowed: boolean;
  rent_to_own_allowed: boolean;
  manual_approval_required: boolean;
}

interface KycTierInfo {
  tier: KycTier;
  limits: KycTierLimits;
  display_name: string;
  description: string;
  requirements: string[];
}

interface KycUpgradeRequest {
  id: string;
  current_tier: KycTier;
  requested_tier: KycTier;
  request_status: string;
  uploaded_documents: any;
  rejection_reason?: string;
  created_at: string;
  updated_at: string;
}

export function useKycTiers() {
  const [currentTier, setCurrentTier] = useState<KycTier>('tier_1_basic');
  const [tierLimits, setTierLimits] = useState<KycTierLimits | null>(null);
  const [upgradeRequests, setUpgradeRequests] = useState<KycUpgradeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const tierInfo: Record<KycTier, KycTierInfo> = {
    tier_1_basic: {
      tier: 'tier_1_basic',
      limits: { wallet_cap: 100000, daily_limit: 50000, listing_limit: null, featured_ads: false, escrow_allowed: true, rent_to_own_allowed: false, manual_approval_required: false },
      display_name: 'Tier 1 - Basic',
      description: 'Perfect for browsing and basic transactions',
      requirements: ['Full Name', 'Email', 'Phone', 'OTP Verification']
    },
    tier_2_business_lite: {
      tier: 'tier_2_business_lite',
      limits: { wallet_cap: 500000, daily_limit: 200000, listing_limit: 20, featured_ads: false, escrow_allowed: true, rent_to_own_allowed: false, manual_approval_required: false },
      display_name: 'Tier 2 - Business Lite',
      description: 'For small vendors and service providers',
      requirements: ['Business Name', 'Business Type', 'Phone + OTP', 'Optional CAC']
    },
    tier_3_verified_business: {
      tier: 'tier_3_verified_business',
      limits: { wallet_cap: 5000000, daily_limit: 2000000, listing_limit: null, featured_ads: true, escrow_allowed: true, rent_to_own_allowed: true, manual_approval_required: false },
      display_name: 'Tier 3 - Verified Business',
      description: 'Full access for verified professionals',
      requirements: ['CAC Certificate', 'Valid ID', 'Automated API Verification']
    },
    tier_4_enterprise: {
      tier: 'tier_4_enterprise',
      limits: { wallet_cap: 50000000, daily_limit: 10000000, listing_limit: null, featured_ads: true, escrow_allowed: true, rent_to_own_allowed: true, manual_approval_required: true },
      display_name: 'Tier 4 - Enterprise',
      description: 'Maximum privileges for large organizations',
      requirements: ['All Tier 3 documents', 'Tax ID', 'Utility Bill', 'Manual Admin Approval']
    }
  };

  useEffect(() => {
    loadUserTierInfo();
    loadUpgradeRequests();
  }, []);

  const loadUserTierInfo = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get user's current tier from users table
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('kyc_tier')
        .eq('id', user.id)
        .single();

      if (userError) throw userError;

      const tier = userData?.kyc_tier as KycTier || 'tier_1_basic';
      setCurrentTier(tier);

      // Get tier limits
      const { data: limitsData, error: limitsError } = await supabase
        .rpc('get_kyc_tier_limits', { user_tier: tier });

      if (limitsError) throw limitsError;

      if (limitsData && limitsData.length > 0) {
        setTierLimits({
          wallet_cap: limitsData[0].wallet_cap,
          daily_limit: limitsData[0].daily_limit,
          listing_limit: limitsData[0].listing_limit,
          featured_ads: limitsData[0].featured_ads,
          escrow_allowed: limitsData[0].escrow_allowed,
          rent_to_own_allowed: limitsData[0].rent_to_own_allowed,
          manual_approval_required: limitsData[0].manual_approval_required
        });
      }
    } catch (err) {
      console.error('Error loading tier info:', err);
      setError(err instanceof Error ? err.message : 'Failed to load tier information');
    } finally {
      setLoading(false);
    }
  };

  const loadUpgradeRequests = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('kyc_tier_upgrade_requests')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setUpgradeRequests(data || []);
    } catch (err) {
      console.error('Error loading upgrade requests:', err);
    }
  };

  const requestTierUpgrade = async (targetTier: KycTier, documents: any[] = []) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('kyc_tier_upgrade_requests')
        .insert({
          user_id: user.id,
          current_tier: currentTier,
          requested_tier: targetTier,
          uploaded_documents: documents,
          request_status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;

      await loadUpgradeRequests();
      toast.success('Tier upgrade request submitted successfully');

      return { success: true, data };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to submit upgrade request';
      setError(errorMessage);
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const canUpgradeTo = (targetTier: KycTier): boolean => {
    const tierLevels: Record<KycTier, number> = {
      tier_1_basic: 1,
      tier_2_business_lite: 2,
      tier_3_verified_business: 3,
      tier_4_enterprise: 4
    };

    const currentLevel = tierLevels[currentTier];
    const targetLevel = tierLevels[targetTier];

    // Can only upgrade to next tier or higher
    return targetLevel > currentLevel;
  };

  const hasPendingRequest = (targetTier?: KycTier): boolean => {
    if (targetTier) {
      return upgradeRequests.some(req => 
        req.requested_tier === targetTier && 
        ['pending', 'under_review'].includes(req.request_status)
      );
    }
    return upgradeRequests.some(req => 
      ['pending', 'under_review'].includes(req.request_status)
    );
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getTierColor = (tier: KycTier): string => {
    const colors = {
      tier_1_basic: 'text-gray-600 bg-gray-100',
      tier_2_business_lite: 'text-blue-600 bg-blue-100',
      tier_3_verified_business: 'text-green-600 bg-green-100',
      tier_4_enterprise: 'text-purple-600 bg-purple-100'
    };
    return colors[tier] || colors.tier_1_basic;
  };

  const getCurrentTierInfo = (): KycTierInfo => {
    return tierInfo[currentTier];
  };

  const getAllTiers = (): KycTierInfo[] => {
    return Object.values(tierInfo);
  };

  return {
    currentTier,
    tierLimits,
    upgradeRequests,
    loading,
    error,
    tierInfo,
    requestTierUpgrade,
    canUpgradeTo,
    hasPendingRequest,
    formatCurrency,
    getTierColor,
    getCurrentTierInfo,
    getAllTiers,
    refreshTierInfo: loadUserTierInfo,
    refreshUpgradeRequests: loadUpgradeRequests,
    clearError: () => setError(null)
  };
}