import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';
import { toast } from 'sonner';

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  features: string[];
  listingLimit: number;
}

export interface AgentSubscription {
  id: string;
  plan: string;
  listingsUsed: number;
  listingsLimit: number;
  renewalDate: string;
  status: 'active' | 'expired' | 'cancelled';
  features: string[];
}

export const SUBSCRIPTION_PLANS: Record<string, SubscriptionPlan> = {
  'basic': {
    id: 'basic',
    name: 'Basic',
    price: 5000,
    features: ['5 Property Listings', 'Basic Support', 'Standard Analytics'],
    listingLimit: 5
  },
  'pro': {
    id: 'pro', 
    name: 'Pro',
    price: 15000,
    features: ['20 Property Listings', 'Priority Support', 'Advanced Analytics', 'Featured Listings'],
    listingLimit: 20
  },
  'premium': {
    id: 'premium',
    name: 'Premium', 
    price: 30000,
    features: ['Unlimited Listings', '24/7 Support', 'Premium Analytics', 'Multiple Featured Listings', 'API Access'],
    listingLimit: -1 // -1 means unlimited
  }
};

export const useAgentSubscription = () => {
  const { user } = useCustomAuth();
  const [subscription, setSubscription] = useState<AgentSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSubscription = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);

      // Get agent's current subscription (mock for now - would come from database)
      // For demo purposes, we'll check if user has a subscription in profiles or create default
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      // Get current property count for this agent
      const { count: propertiesCount } = await supabase
        .from('properties')
        .select('*', { count: 'exact', head: true })
        .eq('agent_id', user.id);

      // Mock subscription data (in real app, this would come from subscription table)
      const mockSubscription: AgentSubscription = {
        id: 'sub_123',
        plan: 'basic', // This would come from database
        listingsUsed: propertiesCount || 0,
        listingsLimit: SUBSCRIPTION_PLANS['basic'].listingLimit,
        renewalDate: '2024-12-31',
        status: 'active',
        features: SUBSCRIPTION_PLANS['basic'].features
      };

      setSubscription(mockSubscription);
    } catch (error) {
      console.error('Error fetching subscription:', error);
      setError('Failed to fetch subscription details');
      toast.error('Failed to load subscription details');
    } finally {
      setLoading(false);
    }
  };

  const canAddProperty = () => {
    if (!subscription) return false;
    if (subscription.status !== 'active') return false;
    if (subscription.listingsLimit === -1) return true; // Unlimited
    return subscription.listingsUsed < subscription.listingsLimit;
  };

  const getRemainingListings = () => {
    if (!subscription) return 0;
    if (subscription.listingsLimit === -1) return -1; // Unlimited
    return Math.max(0, subscription.listingsLimit - subscription.listingsUsed);
  };

  const checkSubscriptionLimit = (): { canAdd: boolean; message?: string } => {
    if (!subscription) {
      return { 
        canAdd: false, 
        message: "Unable to verify subscription. Please try again." 
      };
    }

    if (subscription.status !== 'active') {
      return { 
        canAdd: false, 
        message: "Your subscription is not active. Please renew to add properties." 
      };
    }

    if (!canAddProperty()) {
      return { 
        canAdd: false, 
        message: `You have reached your listing limit (${subscription.listingsLimit} properties). Upgrade your subscription to add more properties.` 
      };
    }

    return { canAdd: true };
  };

  const updateListingsCount = async () => {
    // Refresh the subscription data to get updated listings count
    await fetchSubscription();
  };

  useEffect(() => {
    if (user) {
      fetchSubscription();
    }
  }, [user]);

  return {
    subscription,
    loading,
    error,
    canAddProperty,
    getRemainingListings,
    checkSubscriptionLimit,
    updateListingsCount,
    refreshSubscription: fetchSubscription
  };
};