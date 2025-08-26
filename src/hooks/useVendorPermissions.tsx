import { useState, useEffect } from 'react';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { supabase } from '@/integrations/supabase/client';

export type VendorTier = 'tier_1_basic' | 'tier_2_verified' | 'tier_3_trusted';

interface VendorPermissions {
  maxProducts: number;
  canCreatePromotions: boolean;
  canAccessFeaturedAds: boolean;
  canAccessBulkUpload: boolean;
  canAccessAdvancedAnalytics: boolean;
  prioritySupport: boolean;
  label: string;
  color: string;
  description: string;
}

interface VendorData {
  id: string;
  business_name: string;
  tier: VendorTier;
  is_verified: boolean;
  current_products_count: number;
}

export const useVendorPermissions = () => {
  const { user } = useCustomAuth();
  const [vendorData, setVendorData] = useState<VendorData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getTierPermissions = (tier: VendorTier): VendorPermissions => {
    switch (tier) {
      case 'tier_1_basic':
        return {
          maxProducts: 20,
          canCreatePromotions: false,
          canAccessFeaturedAds: false,
          canAccessBulkUpload: false,
          canAccessAdvancedAnalytics: false,
          prioritySupport: false,
          label: 'Basic Vendor (Tier 1)',
          color: 'text-gray-600',
          description: 'Start selling immediately with basic marketplace features'
        };
      case 'tier_2_verified':
        return {
          maxProducts: 50,
          canCreatePromotions: true,
          canAccessFeaturedAds: false,
          canAccessBulkUpload: true,
          canAccessAdvancedAnalytics: false,
          prioritySupport: false,
          label: 'Verified Vendor (Tier 2)',
          color: 'text-green-600',
          description: 'Enhanced features with document verification completed'
        };
      case 'tier_3_trusted':
        return {
          maxProducts: Infinity,
          canCreatePromotions: true,
          canAccessFeaturedAds: true,
          canAccessBulkUpload: true,
          canAccessAdvancedAnalytics: true,
          prioritySupport: true,
          label: 'Trusted Vendor (Tier 3)',
          color: 'text-yellow-600',
          description: 'Premium access with unlimited products and advanced features'
        };
      default:
        return getTierPermissions('tier_1_basic');
    }
  };

  const fetchVendorData = async () => {
    if (!user || user.role !== 'vendor') {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Fetch vendor data with current product count
      const { data: vendor, error: vendorError } = await supabase
        .from('vendors')
        .select(`
          id,
          business_name,
          tier,
          is_verified,
          products!inner(count)
        `)
        .eq('user_id', user.id)
        .single();

      if (vendorError) {
        throw vendorError;
      }

      if (!vendor) {
        console.error('No vendor profile found for user:', user.id);
        throw new Error('Vendor profile not found. Please contact support to set up your vendor account.');
      }

      // Get current products count
      const { count: productsCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('vendor_id', vendor.id)
        .eq('is_available', true);

      setVendorData({
        id: vendor.id,
        business_name: vendor.business_name,
        tier: vendor.tier as VendorTier,
        is_verified: vendor.is_verified,
        current_products_count: productsCount || 0
      });

    } catch (err: any) {
      setError(err.message);
      console.error('Error fetching vendor data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendorData();
  }, [user]);

  const permissions = vendorData ? getTierPermissions(vendorData.tier) : null;

  const canAddProduct = () => {
    if (!vendorData || !permissions) return false;
    return vendorData.current_products_count < permissions.maxProducts;
  };

  const hasPermission = (feature: keyof Omit<VendorPermissions, 'maxProducts' | 'label' | 'color'>) => {
    if (!permissions) return false;
    return permissions[feature];
  };

  const getRemainingProducts = () => {
    if (!vendorData || !permissions) return 0;
    if (permissions.maxProducts === Infinity) return Infinity;
    return Math.max(0, permissions.maxProducts - vendorData.current_products_count);
  };

  const getUpgradeMessage = (feature?: string) => {
    if (!vendorData) return '';
    
    const currentTier = vendorData.tier;
    const nextTier = currentTier === 'tier_1_basic' ? 'tier_2_verified' : 'tier_3_trusted';
    const nextTierLabel = getTierPermissions(nextTier).label;
    
    if (feature) {
      return `Upgrade to ${nextTierLabel} tier to access ${feature}`;
    }
    
    switch (currentTier) {
      case 'tier_1_basic':
        return 'Upgrade your KYC verification to unlock more products and features';
      case 'tier_2_verified':
        return 'Complete full verification to access unlimited products and premium features';
      default:
        return '';
    }
  };

  const getNextTierRequirements = () => {
    if (!vendorData) return '';
    
    switch (vendorData.tier) {
      case 'tier_1_basic':
        return 'Upload CAC document and business permit to upgrade to Verified tier (Tier 2)';
      case 'tier_2_verified':
        return 'Complete full KYC verification including business address confirmation to upgrade to Trusted tier (Tier 3)';
      default:
        return 'You have access to all premium features';
    }
  };

  return {
    vendorData,
    permissions,
    loading,
    error,
    canAddProduct,
    hasPermission,
    getRemainingProducts,
    getUpgradeMessage,
    getNextTierRequirements,
    getTierPermissions,
    refetch: fetchVendorData
  };
};