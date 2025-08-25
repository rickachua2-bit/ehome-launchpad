import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';
import { toast } from 'sonner';

interface AutoRenewalData {
  subscriptions: any[];
  featuredListings: any[];
  paymentMethods: any[];
  notifications: any[];
  loading: boolean;
}

export const useAutoRenewal = (providerType: string, providerId: string) => {
  const { user } = useCustomAuth();
  const [data, setData] = useState<AutoRenewalData>({
    subscriptions: [],
    featuredListings: [],
    paymentMethods: [],
    notifications: [],
    loading: true
  });

  useEffect(() => {
    if (user) {
      fetchAutoRenewalData();
      // Set up real-time subscriptions
      setupRealTimeListeners();
    }
  }, [user, providerType, providerId]);

  const fetchAutoRenewalData = async () => {
    try {
      setData(prev => ({ ...prev, loading: true }));

      // Fetch subscriptions with auto-renewal info
      const { data: subscriptions } = await supabase
        .from('provider_subscriptions')
        .select(`
          *,
          subscription_plans(*)
        `)
        .eq('provider_type', providerType)
        .eq('provider_id', providerId)
        .eq('status', 'active');

      // Fetch featured listings with auto-renewal info
      const { data: featuredListings } = await supabase
        .from('featured_listings')
        .select('*')
        .eq('provider_type', providerType)
        .eq('provider_id', providerId)
        .eq('is_active', true);

      // Fetch payment methods
      const { data: paymentMethods } = await supabase
        .from('payment_methods')
        .select('*')
        .eq('user_id', user?.id)
        .eq('provider_type', providerType)
        .eq('provider_id', providerId)
        .eq('is_active', true);

      // Fetch recent notifications (simpler query to avoid type issues)
      const { data: notifications } = await supabase
        .from('subscription_notifications')
        .select('id, title, message, created_at, is_sent')
        .eq('user_id', user?.id || '')
        .order('created_at', { ascending: false })
        .limit(10);

      setData({
        subscriptions: subscriptions || [],
        featuredListings: featuredListings || [],
        paymentMethods: paymentMethods || [],
        notifications: notifications || [],
        loading: false
      });

    } catch (error) {
      console.error('Error fetching auto-renewal data:', error);
      setData(prev => ({ ...prev, loading: false }));
    }
  };

  const setupRealTimeListeners = () => {
    // Listen for subscription changes
    const subscriptionChannel = supabase
      .channel('subscription_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'provider_subscriptions',
          filter: `provider_id=eq.${providerId}`
        },
        () => fetchAutoRenewalData()
      );

    // Listen for featured listing changes  
    const featuredChannel = supabase
      .channel('featured_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'featured_listings',
          filter: `provider_id=eq.${providerId}`
        },
        () => fetchAutoRenewalData()
      );

    // Listen for notification changes
    const notificationChannel = supabase
      .channel('notification_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'subscription_notifications',
          filter: `user_id=eq.${user?.id}`
        },
        (payload) => {
          // Show toast for new notifications
          if (payload.new) {
            toast.info(payload.new.title, {
              description: payload.new.message
            });
          }
          fetchAutoRenewalData();
        }
      );

    subscriptionChannel.subscribe();
    featuredChannel.subscribe();
    notificationChannel.subscribe();

    // Cleanup on unmount
    return () => {
      supabase.removeChannel(subscriptionChannel);
      supabase.removeChannel(featuredChannel);
      supabase.removeChannel(notificationChannel);
    };
  };

  const enableAutoRenewal = async (referenceId: string, referenceType: 'subscription' | 'featured_listing') => {
    try {
      if (data.paymentMethods.length === 0) {
        throw new Error('Please add a payment method first');
      }

      const table = referenceType === 'subscription' ? 'provider_subscriptions' : 'featured_listings';
      const defaultPaymentMethod = data.paymentMethods.find(pm => pm.is_default) || data.paymentMethods[0];

      const { error } = await supabase
        .from(table)
        .update({
          auto_renew: true,
          payment_method_token: defaultPaymentMethod.authorization_code,
          renewal_attempts: 0,
          renewal_failure_reason: null
        })
        .eq('id', referenceId);

      if (error) throw error;

      toast.success('Auto-renewal enabled successfully');
      fetchAutoRenewalData();
    } catch (error) {
      console.error('Error enabling auto-renewal:', error);
      toast.error(error.message || 'Failed to enable auto-renewal');
    }
  };

  const disableAutoRenewal = async (referenceId: string, referenceType: 'subscription' | 'featured_listing') => {
    try {
      const table = referenceType === 'subscription' ? 'provider_subscriptions' : 'featured_listings';

      const { error } = await supabase
        .from(table)
        .update({
          auto_renew: false,
          renewal_attempts: 0,
          renewal_failure_reason: null
        })
        .eq('id', referenceId);

      if (error) throw error;

      toast.success('Auto-renewal disabled successfully');
      fetchAutoRenewalData();
    } catch (error) {
      console.error('Error disabling auto-renewal:', error);
      toast.error('Failed to disable auto-renewal');
    }
  };

  const retryFailedRenewal = async (referenceId: string, referenceType: 'subscription' | 'featured_listing') => {
    try {
      const { error } = await supabase.functions.invoke('auto-renewal-processor', {
        body: {
          force_retry: true,
          reference_id: referenceId,
          reference_type: referenceType
        }
      });

      if (error) throw error;

      toast.success('Renewal retry initiated');
      fetchAutoRenewalData();
    } catch (error) {
      console.error('Error retrying renewal:', error);
      toast.error('Failed to retry renewal');
    }
  };

  const markNotificationAsRead = async (notificationId: string) => {
    try {
      const { error } = await supabase
        .from('subscription_notifications')
        .update({ is_sent: true })
        .eq('id', notificationId);

      if (error) throw error;
      fetchAutoRenewalData();
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  return {
    ...data,
    enableAutoRenewal,
    disableAutoRenewal,
    retryFailedRenewal,
    markNotificationAsRead,
    refetch: fetchAutoRenewalData
  };
};