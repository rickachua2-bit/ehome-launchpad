import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useKycTiers } from './useKycTiers';
import { useOTPTransaction } from './useOTPTransaction';
import { useCustomAuth } from './useCustomAuth';

export interface Wallet {
  id: string;
  user_id: string;
  balance: number;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface WalletTransaction {
  id: string;
  wallet_id: string;
  user_id: string;
  transaction_type: 'credit' | 'debit';
  amount: number;
  description: string;
  reference?: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  payment_method?: string;
  created_at: string;
}

export const useWallet = () => {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dailyUsage, setDailyUsage] = useState<any>(null);
  const { toast } = useToast();
  const { currentTier: userTier, tierLimits } = useKycTiers();
  const { requireOTPForTransaction } = useOTPTransaction();
  const { user: customAuthUser } = useCustomAuth();

  useEffect(() => {
    fetchWallet();
    fetchTransactions();
    fetchDailyUsage();
  }, [customAuthUser]);

  const fetchWallet = async () => {
    try {
      // Use custom auth user ID first, fall back to Supabase auth
      let userId = customAuthUser?.id;
      
      if (!userId) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setError('User not authenticated');
          return;
        }
        userId = user.id;
      }

      const { data, error } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        const normalizedWallet: Wallet = {
          ...(data as any),
          balance: (data as any).balance ?? (data as any).available_balance ?? 0,
        };
        setWallet(normalizedWallet);
      } else {
        // Create wallet if it doesn't exist
        const { data: newWallet, error: createError } = await supabase
          .from('wallets')
          .insert({ user_id: userId, balance: 0, available_balance: 0, currency: 'NGN' })
          .select()
          .single();

        if (createError) throw createError;

        const normalizedWallet: Wallet = {
          ...(newWallet as any),
          balance: (newWallet as any).balance ?? (newWallet as any).available_balance ?? 0,
        };
        setWallet(normalizedWallet);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      toast({
        title: "Error",
        description: "Failed to fetch wallet information",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      // Use custom auth user ID first, fall back to Supabase auth
      let userId = customAuthUser?.id;
      
      if (!userId) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        userId = user.id;
      }

      const { data, error } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setTransactions(data as WalletTransaction[] || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const fetchDailyUsage = async () => {
    try {
      // Use custom auth user ID first, fall back to Supabase auth
      let userId = customAuthUser?.id;
      
      if (!userId) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        userId = user.id;
      }

      const { data, error } = await supabase
        .from('wallet_daily_usage')
        .select('*')
        .eq('user_id', userId)
        .eq('transaction_date', new Date().toISOString().split('T')[0])
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching daily usage:', error);
        return;
      }

      setDailyUsage(data);
    } catch (err) {
      console.error('Error fetching daily usage:', err);
    }
  };

  const checkTransactionLimits = async (
    amount: number, 
    transactionType: 'credit' | 'debit',
    specificType?: 'wallet_funding' | 'withdrawal' | 'escrow_payment' | 'rent_to_own' | 'property_payment'
  ) => {
    try {
      // Use custom auth user ID first, fall back to Supabase auth
      let userId = customAuthUser?.id;
      
      if (!userId) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { allowed: false, reason: 'authentication_error', message: 'User not authenticated' };
        userId = user.id;
      }

      const { data, error } = await supabase.rpc('check_wallet_transaction_limits', {
        p_user_id: userId,
        p_amount: amount,
        p_transaction_type: transactionType
      });

      if (error) throw error;
      
      // Type assertion for the RPC response
      const result = data as {
        allowed: boolean;
        reason?: string;
        message?: string;
        user_tier?: string;
        current_limit?: number;
        current_balance?: number;
      };
      
      // Enhanced messaging based on transaction type
      if (!result.allowed && result.reason) {
        const upgradeMessage = getUpgradeMessage(result.reason, result.user_tier, specificType, amount);
        result.message = upgradeMessage;
      }
      
      return result;
    } catch (err) {
      console.error('Error checking transaction limits:', err);
      return { allowed: false, reason: 'system_error', message: 'System error occurred' };
    }
  };

  const getUpgradeMessage = (reason: string, currentTier?: string, transactionType?: string, amount?: number) => {
    const nextTier = getNextTierRecommendation(currentTier);
    const formatAmount = (amt: number) => `₦${amt.toLocaleString()}`;
    
    switch (reason) {
      case 'wallet_cap_exceeded':
        return `Your ${currentTier} wallet limit has been reached. Upgrade to ${nextTier} to increase your wallet capacity and continue funding.`;
      case 'transaction_limit_exceeded':
        return `This ${formatAmount(amount || 0)} transaction exceeds your ${currentTier} limit. Upgrade to ${nextTier} for higher transaction limits.`;
      case 'daily_limit_exceeded':
        return `You've reached your daily transaction limit for ${currentTier}. Upgrade to ${nextTier} or try again tomorrow.`;
      case 'escrow_limit_exceeded':
        return `This escrow payment exceeds your ${currentTier} limits. Upgrade to ${nextTier} for higher escrow capabilities.`;
      default:
        return `Transaction blocked due to ${currentTier} limits. Upgrade to ${nextTier} for higher limits.`;
    }
  };

  const getNextTierRecommendation = (currentTier?: string) => {
    switch (currentTier) {
      case 'tier_1_basic': return 'Tier 2 (Business Lite)';
      case 'tier_2_business_lite': return 'Tier 3 (Verified Business)';
      case 'tier_3_verified_business': return 'Tier 4 (Enterprise)';
      default: return 'a higher tier';
    }
  };

  const addFunds = async (amount: number, paymentMethod: string) => {
    try {
      // Use custom auth user ID first, fall back to Supabase auth
      let userId = customAuthUser?.id;
      let userEmail = customAuthUser?.email;
      
      if (!userId) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user || !wallet) {
          toast({
            title: "Error",
            description: "User not authenticated or wallet not found",
            variant: "destructive",
          });
          return false;
        }
        userId = user.id;
        userEmail = user.email || undefined;
      }
      
      if (!wallet) {
        toast({
          title: "Error",
          description: "Wallet not found",
          variant: "destructive",
        });
        return false;
      }

      // Check transaction limits
      const limitCheck = await checkTransactionLimits(amount, 'credit');
      if (!limitCheck.allowed) {
        let errorMessage = limitCheck.message;
        
        if (limitCheck.reason === 'wallet_cap_exceeded') {
          errorMessage += ` Upgrade to a higher KYC tier to increase your wallet limit.`;
        } else if (limitCheck.reason === 'transaction_limit_exceeded') {
          errorMessage += ` Upgrade to a higher KYC tier for higher transaction limits.`;
        }

        toast({
          title: "Transaction Blocked",
          description: errorMessage,
          variant: "destructive",
        });
        
        // Send notification about tier upgrade
        await sendTierUpgradeNotification(limitCheck.reason, limitCheck.user_tier);
        return false;
      }

      // Initiate OTP verification for wallet funding
      if (!userEmail) {
        toast({
          title: "Error",
          description: "User email not found",
          variant: "destructive",
        });
        return false;
      }

      await new Promise<void>((resolve, reject) => {
        requireOTPForTransaction(userEmail!, {
          amount,
          transactionType: 'wallet_funding',
          description: `Add ₦${amount.toLocaleString()} to wallet via ${paymentMethod}`
        }, () => resolve());
      });

      // This would integrate with actual payment gateway (Paystack, etc.)
      const reference = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Add transaction record
      const { error: transactionError } = await supabase
        .from('wallet_transactions')
        .insert({
          wallet_id: wallet.id,
          user_id: userId,
          transaction_type: 'credit',
          amount,
          description: `Wallet funding via ${paymentMethod}`,
          reference,
          status: 'completed',
          payment_method: paymentMethod,
        });

      if (transactionError) throw transactionError;

      // Update wallet balance
      const { error: updateError } = await supabase
        .from('wallets')
        .update({ balance: wallet.balance + amount })
        .eq('id', wallet.id);

      if (updateError) throw updateError;

      toast({
        title: "Success",
        description: `₦${amount.toLocaleString()} added to your wallet`,
      });

      // Refresh data
      await fetchWallet();
      await fetchTransactions();
      await fetchDailyUsage();
      return true;
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to add funds',
        variant: "destructive",
      });
      return false;
    }
  };

  const requestWithdrawal = async (amount: number, bankDetails: any) => {
    try {
      // Use custom auth user ID first, fall back to Supabase auth
      let userId = customAuthUser?.id;
      let userEmail = customAuthUser?.email;
      
      if (!userId) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user || !wallet) {
          toast({
            title: "Error",
            description: "User not authenticated or wallet not found",
            variant: "destructive",
          });
          return false;
        }
        userId = user.id;
        userEmail = user.email || undefined;
      }
      
      if (!wallet) {
        toast({
          title: "Error",
          description: "Wallet not found",
          variant: "destructive",
        });
        return false;
      }

      // Check transaction limits
      const limitCheck = await checkTransactionLimits(amount, 'debit');
      if (!limitCheck.allowed) {
        let errorMessage = limitCheck.message;
        
        if (limitCheck.reason === 'daily_limit_exceeded') {
          errorMessage += ` You can try again tomorrow or upgrade your KYC tier.`;
        } else if (limitCheck.reason === 'transaction_limit_exceeded') {
          errorMessage += ` Upgrade to a higher KYC tier for higher transaction limits.`;
        }

        toast({
          title: "Withdrawal Blocked",
          description: errorMessage,
          variant: "destructive",
        });
        
        await sendTierUpgradeNotification(limitCheck.reason, limitCheck.user_tier);
        return false;
      }

      // Initiate OTP verification for withdrawal
      if (!userEmail) {
        toast({
          title: "Error",
          description: "User email not found",
          variant: "destructive",
        });
        return false;
      }

      await new Promise<void>((resolve, reject) => {
        requireOTPForTransaction(userEmail!, {
          amount,
          transactionType: 'withdrawal',
          description: `Withdraw ₦${amount.toLocaleString()} from wallet`
        }, () => resolve());
      });

      const { error } = await supabase
        .from('withdrawal_requests')
        .insert({
          user_id: userId,
          wallet_id: wallet.id,
          amount,
          bank_account_details: bankDetails,
          status: 'pending',
        });

      if (error) throw error;

      toast({
        title: "Withdrawal Requested",
        description: "Your withdrawal request is being processed",
      });

      return true;
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to request withdrawal',
        variant: "destructive",
      });
      return false;
    }
  };

  const sendTierUpgradeNotification = async (
    reason: string, 
    currentTier: string,
    transactionType?: string,
    amount?: number
  ) => {
    try {
      // Use custom auth user ID first, fall back to Supabase auth
      let userId = customAuthUser?.id;
      
      if (!userId) {
        const { data: { user } } = await supabase.auth.getUser();
        userId = user?.id;
      }
      
      await supabase.functions.invoke('wallet-limit-notifications', {
        body: {
          user_id: userId,
          notification_type: 'transaction_blocked',
          current_tier: currentTier,
          transaction_type: transactionType || 'general',
          attempted_amount: amount || 0,
          block_reason: reason,
          upgrade_required: true
        }
      });
    } catch (error) {
      console.error('Failed to send tier upgrade notification:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: wallet?.currency || 'NGN',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return {
    wallet,
    transactions,
    dailyUsage,
    loading,
    error,
    userTier,
    tierLimits,
    addFunds,
    requestWithdrawal,
    checkTransactionLimits,
    formatCurrency,
    refetch: () => {
      fetchWallet();
      fetchTransactions();
      fetchDailyUsage();
    },
  };
};