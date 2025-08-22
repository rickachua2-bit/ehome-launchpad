import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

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
  const { toast } = useToast();

  useEffect(() => {
    fetchWallet();
    fetchTransactions();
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

      // This would integrate with actual payment gateway (Paystack, etc.)
      // For now, we'll simulate a successful payment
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

      if (amount > wallet.balance) {
        toast({
          title: "Insufficient Funds",
          description: "You don't have enough balance for this withdrawal",
          variant: "destructive",
        });
        return false;
      }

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
    loading,
    error,
    addFunds,
    requestWithdrawal,
    formatCurrency,
    refetch: () => {
      fetchWallet();
      fetchTransactions();
    },
  };
};