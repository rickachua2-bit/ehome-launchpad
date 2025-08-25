import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';
import { useToast } from './use-toast';

export interface SubscriptionPlan {
  id: string;
  plan_name: string;
  plan_type: string;
  provider_type: string;
  price: number;
  currency: string;
  duration_days: number;
  extra_uploads?: number;
  features: any;
  is_active: boolean;
}

export interface ProviderSubscription {
  id: string;
  provider_id: string;
  provider_type: string;
  plan_id: string;
  status: string;
  started_at: string;
  expires_at: string;
  amount_paid: number;
  payment_reference?: string;
  auto_renew: boolean;
  subscription_plans?: SubscriptionPlan;
}

export interface ProviderLimits {
  provider_type: string;
  free_upload_limit: number;
  expansion_bonus_uploads: number;
  current_upload_count?: number;
}

export function useProviderSubscriptions(providerType: string, providerId?: string) {
  const [subscriptions, setSubscriptions] = useState<ProviderSubscription[]>([]);
  const [availablePlans, setAvailablePlans] = useState<SubscriptionPlan[]>([]);
  const [providerLimits, setProviderLimits] = useState<ProviderLimits | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const { user } = useCustomAuth();
  const { toast } = useToast();

  // Fetch provider limits and plans
  const fetchProviderData = async () => {
    try {
      setLoading(true);

      // Get provider limits
      const { data: limitsData, error: limitsError } = await supabase
        .from('provider_limits')
        .select('*')
        .eq('provider_type', providerType)
        .eq('is_active', true)
        .single();

      if (limitsError) {
        console.error('Error fetching limits:', limitsError);
        return;
      }

      setProviderLimits(limitsData);

      // Get available subscription plans for this provider type
      const { data: plansData, error: plansError } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('provider_type', providerType)
        .eq('is_active', true)
        .order('price', { ascending: true });

      if (plansError) {
        console.error('Error fetching plans:', plansError);
        return;
      }

      setAvailablePlans(plansData || []);

      // If provider ID is provided, get their active subscriptions
      if (providerId) {
        const { data: subscriptionsData, error: subscriptionsError } = await supabase
          .from('provider_subscriptions')
          .select(`
            *,
            subscription_plans (*)
          `)
          .eq('provider_id', providerId)
          .eq('provider_type', providerType)
          .in('status', ['active'])
          .gte('expires_at', new Date().toISOString())
          .order('expires_at', { ascending: false });

        if (subscriptionsError) {
          console.error('Error fetching subscriptions:', subscriptionsError);
          return;
        }

        setSubscriptions(subscriptionsData || []);
      }
    } catch (error) {
      console.error('Error in fetchProviderData:', error);
      toast({
        title: "Error",
        description: "Failed to load subscription data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Check if provider can upload more content
  const canUpload = async (currentProviderId: string) => {
    try {
      const { data, error } = await supabase
        .rpc('can_provider_upload', {
          provider_type_param: providerType,
          provider_id_param: currentProviderId
        });

      if (error) {
        console.error('Error checking upload permission:', error);
        return false;
      }

      return data || false;
    } catch (error) {
      console.error('Error in canUpload:', error);
      return false;
    }
  };

  // Get current upload limit for provider
  const getUploadLimit = async (currentProviderId: string) => {
    try {
      const { data, error } = await supabase
        .rpc('get_provider_upload_limit', {
          provider_type_param: providerType,
          provider_id_param: currentProviderId
        });

      if (error) {
        console.error('Error getting upload limit:', error);
        return providerLimits?.free_upload_limit || 20;
      }

      return data || 20;
    } catch (error) {
      console.error('Error in getUploadLimit:', error);
      return providerLimits?.free_upload_limit || 20;
    }
  };

  // Increment upload count after successful upload
  const incrementUploadCount = async (currentProviderId: string) => {
    try {
      setUploading(true);
      const { error } = await supabase
        .rpc('increment_provider_upload_count', {
          provider_type_param: providerType,
          provider_id_param: currentProviderId
        });

      if (error) {
        console.error('Error incrementing upload count:', error);
        toast({
          title: "Warning",
          description: "Upload successful but count not updated",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error in incrementUploadCount:', error);
    } finally {
      setUploading(false);
    }
  };

  // Get active expansion subscription
  const getActiveExpansionSubscription = () => {
    return subscriptions.find(sub => 
      sub.subscription_plans?.plan_type === 'expansion' && 
      sub.status === 'active' &&
      new Date(sub.expires_at) > new Date()
    );
  };

  // Check if provider has active expansion plan
  const hasActiveExpansionPlan = () => {
    return !!getActiveExpansionSubscription();
  };

  // Get remaining days for expansion subscription
  const getExpansionDaysRemaining = () => {
    const expandSub = getActiveExpansionSubscription();
    if (!expandSub) return 0;
    
    const expiresAt = new Date(expandSub.expires_at);
    const now = new Date();
    const diffTime = expiresAt.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return Math.max(0, diffDays);
  };

  useEffect(() => {
    if (providerType) {
      fetchProviderData();
    }
  }, [providerType, providerId]);

  return {
    subscriptions,
    availablePlans,
    providerLimits,
    loading,
    uploading,
    canUpload,
    getUploadLimit,
    incrementUploadCount,
    hasActiveExpansionPlan,
    getExpansionDaysRemaining,
    refetch: fetchProviderData
  };
}