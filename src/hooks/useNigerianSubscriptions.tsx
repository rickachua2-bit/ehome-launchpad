import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface SubscriptionTier {
  id: string;
  name: string;
  description?: string;
  role: string;
  tier_level: string;
  price_monthly: number;
  price_quarterly?: number;
  price_yearly?: number;
  max_listings?: number;
  featured_listings: number;
  is_unlimited_listings: boolean;
  features: Record<string, any>;
  is_active: boolean;
}

interface UserSubscription {
  id: string;
  user_id: string;
  tier_id: string;
  status: string;
  billing_cycle: string;
  amount_paid: number;
  currency: string;
  started_at: string;
  expires_at: string;
  auto_renew: boolean;
  payment_reference?: string;
  subscription_tier?: SubscriptionTier;
}

interface SubscriptionNotification {
  id: string;
  user_id: string;
  subscription_id: string;
  notification_type: string;
  days_before_expiry?: number;
  sent_at?: string;
  is_sent: boolean;
}

export const useNigerianSubscriptions = () => {
  const { user, profile } = useAuth();
  const [subscriptionTiers, setSubscriptionTiers] = useState<SubscriptionTier[]>([]);
  const [userSubscription, setUserSubscription] = useState<UserSubscription | null>(null);
  const [notifications, setNotifications] = useState<SubscriptionNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch subscription tiers based on user role
  const fetchSubscriptionTiers = async () => {
    if (!profile?.primary_role) return;

    try {
      // If user is end_user, show agent tiers as default
      const roleToQuery = profile.primary_role === 'end_user' ? 'agent' : profile.primary_role;
      
      const { data, error } = await supabase
        .from('subscription_tiers')
        .select('*')
        .eq('role', roleToQuery)
        .eq('is_active', true)
        .order('price_monthly', { ascending: true });

      if (error) throw error;
      setSubscriptionTiers((data as any) || []);
    } catch (err: any) {
      setError(err.message);
      toast.error('Failed to fetch subscription plans');
    }
  };

  // Fetch user's current subscription
  const fetchUserSubscription = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_subscriptions')
        .select(`
          *,
          subscription_tier:subscription_tiers(*)
        `)
        .eq('user_id', user.id)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(1);

      if (error) {
        throw error;
      }

      // Handle array response - take the first item if it exists
      setUserSubscription(data && data.length > 0 ? data[0] as any : null);
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Fetch subscription notifications
  const fetchNotifications = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('subscription_notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setNotifications(data || []);
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Initialize data
  useEffect(() => {
    if (user && profile) {
      const initializeSubscriptions = async () => {
        setLoading(true);
        await Promise.all([
          fetchSubscriptionTiers(),
          fetchUserSubscription(),
          fetchNotifications()
        ]);
        setLoading(false);
      };
      initializeSubscriptions();
    } else {
      setSubscriptionTiers([]);
      setUserSubscription(null);
      setNotifications([]);
      setLoading(false);
    }
  }, [user, profile]);

  // Subscribe to a plan
  const subscribeToPlan = async (
    tierId: string,
    billingCycle: 'monthly' | 'quarterly' | 'yearly',
    paymentMethod: 'wallet' | 'paystack' = 'paystack'
  ) => {
    if (!user) {
      toast.error('Please login to subscribe');
      return false;
    }

    const tier = subscriptionTiers.find(t => t.id === tierId);
    if (!tier) {
      toast.error('Invalid subscription plan');
      return false;
    }

    let amount = tier.price_monthly;
    if (billingCycle === 'quarterly' && tier.price_quarterly) {
      amount = tier.price_quarterly;
    } else if (billingCycle === 'yearly' && tier.price_yearly) {
      amount = tier.price_yearly;
    }

    try {
      if (paymentMethod === 'paystack') {
        // Integrate with Paystack for subscription payment
        const { data, error } = await supabase.functions.invoke('paystack-payment', {
          body: {
            amount: amount * 100, // Convert to kobo
            email: user.email,
            currency: 'NGN',
            callback_url: `${window.location.origin}/subscriptions?payment=success`,
            metadata: {
              purpose: 'subscription_payment',
              user_id: user.id,
              tier_id: tierId,
              billing_cycle: billingCycle
            }
          }
        });

        if (error) throw error;

        // Create pending subscription record
        const expiresAt = new Date();
        if (billingCycle === 'monthly') {
          expiresAt.setMonth(expiresAt.getMonth() + 1);
        } else if (billingCycle === 'quarterly') {
          expiresAt.setMonth(expiresAt.getMonth() + 3);
        } else if (billingCycle === 'yearly') {
          expiresAt.setFullYear(expiresAt.getFullYear() + 1);
        }

        await supabase
          .from('user_subscriptions')
          .insert({
            user_id: user.id,
            tier_id: tierId,
            status: 'pending',
            billing_cycle: billingCycle,
            amount_paid: amount,
            currency: 'NGN',
            expires_at: expiresAt.toISOString(),
            payment_reference: data?.reference
          });

        // Redirect to Paystack
        if (data?.authorization_url) {
          window.open(data.authorization_url, '_blank');
        }

        return true;
      } else {
        // Handle wallet payment
        toast.info('Wallet payment integration coming soon');
        return false;
      }
    } catch (err: any) {
      setError(err.message);
      toast.error('Failed to process subscription');
      return false;
    }
  };

  // Cancel subscription
  const cancelSubscription = async (subscriptionId: string) => {
    try {
      const { error } = await supabase
        .from('user_subscriptions')
        .update({ 
          status: 'cancelled',
          auto_renew: false 
        })
        .eq('id', subscriptionId)
        .eq('user_id', user?.id);

      if (error) throw error;

      await fetchUserSubscription();
      toast.success('Subscription cancelled successfully');
      return true;
    } catch (err: any) {
      setError(err.message);
      toast.error('Failed to cancel subscription');
      return false;
    }
  };

  // Upgrade/downgrade subscription
  const changeSubscription = async (
    newTierId: string,
    billingCycle: 'monthly' | 'quarterly' | 'yearly'
  ) => {
    if (!userSubscription) {
      toast.error('No active subscription found');
      return false;
    }

    // Cancel current subscription and create new one
    const cancelled = await cancelSubscription(userSubscription.id);
    if (cancelled) {
      return await subscribeToPlan(newTierId, billingCycle);
    }
    return false;
  };

  // Get subscription status
  const getSubscriptionStatus = () => {
    if (!userSubscription) return 'inactive';
    
    const now = new Date();
    const expiresAt = new Date(userSubscription.expires_at);
    
    if (userSubscription.status === 'active' && expiresAt > now) {
      return 'active';
    } else if (userSubscription.status === 'active' && expiresAt <= now) {
      return 'expired';
    }
    
    return userSubscription.status;
  };

  // Check if user has active subscription
  const hasActiveSubscription = () => {
    return getSubscriptionStatus() === 'active';
  };

  // Get remaining days
  const getRemainingDays = () => {
    if (!userSubscription) return 0;
    
    const now = new Date();
    const expiresAt = new Date(userSubscription.expires_at);
    const diffTime = expiresAt.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return Math.max(0, diffDays);
  };

  // Format currency for Nigerian market
  const formatPrice = (amount: number) => {
    return `₦${amount.toLocaleString('en-NG')}`;
  };

  // Get tier by level
  const getTierByLevel = (level: 'basic' | 'pro' | 'premium') => {
    return subscriptionTiers.find(tier => tier.tier_level === level);
  };

  // Refresh subscription data
  const refreshSubscriptions = async () => {
    await Promise.all([
      fetchUserSubscription(),
      fetchNotifications()
    ]);
  };

  return {
    subscriptionTiers,
    userSubscription,
    notifications,
    loading,
    error,
    subscribeToPlan,
    cancelSubscription,
    changeSubscription,
    getSubscriptionStatus,
    hasActiveSubscription,
    getRemainingDays,
    formatPrice,
    getTierByLevel,
    refreshSubscriptions,
    clearError: () => setError(null)
  };
};