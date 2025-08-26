import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';

interface LogisticsProfile {
  id: string;
  user_id: string;
  tier: number;
  status: string;
  wallet_balance: number;
  vehicles_allowed: number;
  created_at: string;
  updated_at: string;
}

export const useLogisticsProfile = () => {
  const { user } = useCustomAuth();
  const [profile, setProfile] = useState<LogisticsProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user || user.role !== 'logistics_provider') {
        setLoading(false);
        return;
      }

      try {
        const { data, error: fetchError } = await supabase
          .from('logistics_users')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (fetchError) {
          console.error('Error fetching logistics profile:', fetchError);
          setError(fetchError.message);
        } else if (data) {
          setProfile(data);
        } else {
          // Profile doesn't exist - this should trigger auto-creation via trigger
          setError('Logistics profile not found. Please contact support.');
        }
      } catch (err: any) {
        console.error('Unexpected error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  const hasLogisticsAccess = () => {
    return user?.role === 'logistics_provider' && profile && profile.status === 'active';
  };

  const getTierBenefits = () => {
    if (!profile) return null;
    
    switch (profile.tier) {
      case 1:
        return {
          name: 'Tier 1 (Basic)',
          vehiclesAllowed: 2,
          features: ['Local deliveries', 'Basic wallet', 'Up to 2 vehicles'],
          color: 'text-green-600'
        };
      case 2:
        return {
          name: 'Tier 2 (Verified)',
          vehiclesAllowed: 5,
          features: ['Interstate deliveries', 'Priority matching', 'Up to 5 vehicles', 'Advanced analytics'],
          color: 'text-blue-600'
        };
      case 3:
        return {
          name: 'Tier 3 (Premium)',
          vehiclesAllowed: 999,
          features: ['Unlimited vehicles', 'Premium rates', 'Priority support', 'Custom branding'],
          color: 'text-purple-600'
        };
      default:
        return null;
    }
  };

  return {
    profile,
    loading,
    error,
    hasLogisticsAccess,
    getTierBenefits,
    isLogisticsProvider: user?.role === 'logistics_provider'
  };
};