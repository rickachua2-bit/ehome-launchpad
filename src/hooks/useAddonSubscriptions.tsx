import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';
import { toast } from 'sonner';

export interface AddonCatalog {
  id: string;
  addon_type: 'ai_360_tour' | 'ai_calling_agent' | 'verified_leads' | 'ai_listing_content_writer';
  name: string;
  description: string;
  monthly_price_agent: number;
  monthly_price_developer: number;
  features: string[];
  usage_limits: {
    tours_per_month?: number;
    images_per_tour?: number;
    max_file_size_mb?: number;
    unlimited?: boolean;
  };
  is_active: boolean;
}

export interface AddonSubscription {
  id: string;
  addon_id: string;
  status: 'active' | 'expired' | 'cancelled' | 'pending';
  started_at: string;
  expires_at: string;
  monthly_amount: number;
  auto_renewal: boolean;
  addon: AddonCatalog;
}

export const useAddonSubscriptions = () => {
  const { user } = useCustomAuth();
  const [subscriptions, setSubscriptions] = useState<AddonSubscription[]>([]);
  const [availableAddons, setAvailableAddons] = useState<AddonCatalog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);

      // Fetch available addons
      const { data: addons, error: addonsError } = await supabase
        .from('addon_catalog')
        .select('*')
        .eq('is_active', true);

      if (addonsError) throw addonsError;
      setAvailableAddons((addons as AddonCatalog[]) || []);

      // Fetch user's subscriptions
      const { data: subs, error: subsError } = await supabase
        .from('user_addon_subscriptions')
        .select('*, addon:addon_catalog(*)')
        .eq('user_id', user.id);

      if (subsError) throw subsError;
      setSubscriptions((subs as AddonSubscription[]) || []);

    } catch (err: any) {
      console.error('Error fetching addon data:', err);
      setError(err.message);
      toast.error('Failed to load addon subscriptions');
    } finally {
      setLoading(false);
    }
  };

  const hasAddon = (addonType: string): boolean => {
    // Check if addon is free (price is 0) - free addons are always available
    const addon = availableAddons.find(a => a.addon_type === addonType);
    if (addon && addon.monthly_price_agent === 0 && addon.monthly_price_developer === 0) {
      return true;
    }
    
    return subscriptions.some(
      sub => sub.addon.addon_type === addonType && 
      sub.status === 'active' &&
      new Date(sub.expires_at) > new Date()
    );
  };

  const getAddonSubscription = (addonType: string): AddonSubscription | null => {
    return subscriptions.find(
      sub => sub.addon.addon_type === addonType && 
      sub.status === 'active' &&
      new Date(sub.expires_at) > new Date()
    ) || null;
  };

  const subscribeToAddon = async (addonId: string, paymentReference?: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('subscribe-addon', {
        body: { addonId, paymentReference }
      });

      if (error) throw error;

      toast.success('Successfully subscribed to addon!');
      await fetchData();
      return data;
    } catch (err: any) {
      console.error('Error subscribing to addon:', err);
      toast.error(err.message || 'Failed to subscribe to addon');
      throw err;
    }
  };

  const cancelSubscription = async (subscriptionId: string) => {
    try {
      const { error } = await supabase
        .from('user_addon_subscriptions')
        .update({ status: 'cancelled', auto_renewal: false })
        .eq('id', subscriptionId)
        .eq('user_id', user?.id);

      if (error) throw error;

      toast.success('Subscription cancelled successfully');
      await fetchData();
    } catch (err: any) {
      console.error('Error cancelling subscription:', err);
      toast.error('Failed to cancel subscription');
      throw err;
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  return {
    subscriptions,
    availableAddons,
    loading,
    error,
    hasAddon,
    getAddonSubscription,
    subscribeToAddon,
    cancelSubscription,
    refetch: fetchData
  };
};
