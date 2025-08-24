import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useKycTiers } from './useKycTiers';
import { useOTPTransaction } from './useOTPTransaction';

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
  const { currentTier: userTier, tierLimits, fetchUserTier } = useKycTiers();
  const { requireOTPForTransaction } = useOTPTransaction();

  useEffect(() => {
    fetchWallet();
    fetchTransactions();
    fetchDailyUsage();
    fetchUserTier();
  }, []);

  const fetchWallet = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('User not authenticated');
        return;
      }

      const { data, error } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        setWallet(data);
      } else {
        // Create wallet if it doesn't exist
        const { data: newWallet, error: createError } = await supabase
          .from('wallets')
          .insert({ user_id: user.id, balance: 0, currency: 'NGN' })
          .select()
          .single();

        if (createError) throw createError;
        setWallet(newWallet);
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
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('user_id', user.id)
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
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('wallet_daily_usage')
        .select('*')
        .eq('user_id', user.id)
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

  const checkTransactionLimits = async (amount: number, transactionType: 'credit' | 'debit') => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { allowed: false, reason: 'authentication_error', message: 'User not authenticated' };

      const { data, error } = await supabase.rpc('check_wallet_transaction_limits', {
        p_user_id: user.id,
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
      
      return result;
    } catch (err) {
      console.error('Error checking transaction limits:', err);
      return { allowed: false, reason: 'system_error', message: 'System error occurred' };
    }
  };

  const addFunds = async (amount: number, paymentMethod: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !wallet) {
        toast({
          title: "Error",
          description: "User not authenticated or wallet not found",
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
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser?.email) {
        toast({
          title: "Error",
          description: "User email not found",
          variant: "destructive",
        });
        return false;
      }

      await new Promise<void>((resolve, reject) => {
        requireOTPForTransaction(currentUser.email!, {
          amount,
          transactionType: 'wallet_funding',
          description: `Add ₦${amount.toLocaleString()} to wallet via ${paymentMethod}`,
          metadata: { paymentMethod }
        }, () => resolve());
      });

      // This would integrate with actual payment gateway (Paystack, etc.)
      const reference = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Add transaction record
      const { error: transactionError } = await supabase
        .from('wallet_transactions')
        .insert({
          wallet_id: wallet.id,
          user_id: user.id,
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
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !wallet) {
        toast({
          title: "Error",
          description: "User not authenticated or wallet not found",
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
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser?.email) {
        toast({
          title: "Error",
          description: "User email not found",
          variant: "destructive",
        });
        return false;
      }

      await new Promise<void>((resolve, reject) => {
        requireOTPForTransaction(currentUser.email!, {
          amount,
          transactionType: 'wallet_withdrawal',
          description: `Withdraw ₦${amount.toLocaleString()} from wallet`,
          metadata: { bankDetails }
        }, () => resolve());
      });

      const { error } = await supabase
        .from('withdrawal_requests')
        .insert({
          user_id: user.id,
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

  const sendTierUpgradeNotification = async (reason: string, currentTier: string) => {
    try {
      await supabase.functions.invoke('kyc-tier-notifications', {
        body: {
          user_id: (await supabase.auth.getUser()).data.user?.id,
          notification_type: 'upgrade_required',
          current_tier: currentTier,
          reason: `Transaction blocked due to ${reason}. Upgrade your KYC tier for higher limits.`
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
      fetchUserTier();
    },
  };
};