import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';
import { toast } from '@/hooks/use-toast';

export interface ReviewReward {
  id: string;
  user_id: string;
  review_id: string;
  review_type: string;
  transaction_id?: string;
  transaction_type: string;
  reward_type: string;
  reward_amount: number;
  wallet_transaction_id?: string;
  status: 'pending' | 'processed' | 'failed';
  processed_at?: string;
  created_at: string;
  metadata?: any;
}

export interface RewardSettings {
  id: string;
  reward_type: string;
  reward_amount: number;
  is_active: boolean;
  min_review_rating: number;
  max_rewards_per_user_per_month: number;
  created_at: string;
  updated_at: string;
}

export interface RewardEligibility {
  eligible: boolean;
  reason?: string;
  reward_amount?: number;
  reward_type?: string;
}

export const useReviewRewards = () => {
  const { user } = useCustomAuth();
  const [userRewards, setUserRewards] = useState<ReviewReward[]>([]);
  const [currentSettings, setCurrentSettings] = useState<RewardSettings | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch user's reward history
  const fetchUserRewards = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('review_rewards')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Type assertion with proper status handling
      const rewards = (data || []).map(reward => ({
        ...reward,
        status: reward.status as 'pending' | 'processed' | 'failed'
      })) as ReviewReward[];
      
      setUserRewards(rewards);
    } catch (err) {
      console.error('Error fetching user rewards:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch rewards');
    } finally {
      setLoading(false);
    }
  };

  // Fetch current reward settings
  const fetchRewardSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('review_reward_settings')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      setCurrentSettings(data);
    } catch (err) {
      console.error('Error fetching reward settings:', err);
      setCurrentSettings(null);
    }
  };

  // Check if user is eligible for a reward
  const checkRewardEligibility = async (
    reviewId: string,
    reviewType: string,
    transactionId: string,
    transactionType: string
  ): Promise<RewardEligibility> => {
    if (!user) {
      return { eligible: false, reason: 'User not authenticated' };
    }

    try {
      const { data, error } = await supabase.rpc('check_review_reward_eligibility', {
        p_user_id: user.id,
        p_review_id: reviewId,
        p_review_type: reviewType,
        p_transaction_id: transactionId,
        p_transaction_type: transactionType
      });

      if (error) throw error;
      
      // Handle the response data properly
      if (typeof data === 'object' && data !== null && !Array.isArray(data)) {
        return data as unknown as RewardEligibility;
      } else {
        return { eligible: false, reason: 'Invalid response format' };
      }
    } catch (err) {
      console.error('Error checking reward eligibility:', err);
      return { eligible: false, reason: 'Unable to check eligibility' };
    }
  };

  // Process a review reward
  const processReward = async (
    reviewId: string,
    reviewType: string,
    transactionId: string,
    transactionType: string,
    reviewRating: number = 5
  ) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const { data, error } = await supabase.rpc('process_review_reward', {
        p_user_id: user.id,
        p_review_id: reviewId,
        p_review_type: reviewType,
        p_transaction_id: transactionId,
        p_transaction_type: transactionType,
        p_review_rating: reviewRating
      });

      if (error) throw error;
      
      // Handle the response data properly
      const result = typeof data === 'object' && data !== null ? data as any : {};
      
      if (result.success) {
        toast({
          title: "🎉 Reward Earned!",
          description: `₦${result.reward_amount || 0} has been added to your eHomes wallet!`,
          className: "bg-gradient-to-r from-green-500 to-emerald-600 text-white",
        });
        
        // Refresh user rewards
        fetchUserRewards();
        
        return result;
      } else {
        console.log('Reward not processed:', result.message || 'Unknown error');
        return result;
      }
    } catch (err) {
      console.error('Error processing reward:', err);
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to process reward',
        variant: "destructive",
      });
      throw err;
    }
  };

  // Calculate user's total rewards
  const calculateTotalRewards = () => {
    return userRewards
      .filter(reward => reward.status === 'processed')
      .reduce((total, reward) => total + reward.reward_amount, 0);
  };

  // Get user's monthly reward count
  const getMonthlyRewardCount = () => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    return userRewards.filter(reward => {
      const rewardDate = new Date(reward.created_at);
      return rewardDate.getMonth() === currentMonth && 
             rewardDate.getFullYear() === currentYear &&
             reward.status === 'processed';
    }).length;
  };

  // Check if user can still earn rewards this month
  const canEarnMoreRewards = () => {
    if (!currentSettings) return false;
    return getMonthlyRewardCount() < currentSettings.max_rewards_per_user_per_month;
  };

  useEffect(() => {
    if (user) {
      fetchUserRewards();
    }
    fetchRewardSettings();
  }, [user]);

  return {
    userRewards,
    currentSettings,
    loading,
    error,
    checkRewardEligibility,
    processReward,
    calculateTotalRewards,
    getMonthlyRewardCount,
    canEarnMoreRewards,
    fetchUserRewards,
    fetchRewardSettings,
    refetch: () => {
      fetchUserRewards();
      fetchRewardSettings();
    }
  };
};