import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { toast } from 'sonner';

interface NigerianWallet {
  id: string;
  user_id: string;
  balance: number;
  currency: string;
  created_at: string;
  updated_at: string;
}

interface WalletTransaction {
  id: string;
  user_id: string;
  wallet_id: string;
  transaction_type: string;
  amount: number;
  description: string;
  reference: string;
  status: string;
  payment_method?: string;
  created_at: string;
}

interface WithdrawalRequest {
  id: string;
  user_id: string;
  amount: number;
  currency: string;
  bank_details: {
    bank_name: string;
    account_number: string;
    account_name: string;
    bank_code?: string;
  };
  status: string;
  admin_notes?: string;
  created_at: string;
}

export const useNigerianWallet = () => {
  const { user } = useCustomAuth();
  const [wallet, setWallet] = useState<NigerianWallet | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch wallet data
  const fetchWallet = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (!data) {
        // Create wallet if it doesn't exist
        const { data: newWallet, error: createError } = await supabase
          .from('wallets')
          .insert({
            user_id: user.id,
            balance: 0,
            currency: 'NGN'
          })
          .select()
          .single();

        if (createError) throw createError;
        setWallet(newWallet);
      } else {
        setWallet(data);
      }
    } catch (err: any) {
      setError(err.message);
      toast.error('Failed to fetch wallet data');
    }
  };

  // Fetch transaction history
  const fetchTransactions = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setTransactions((data as any) || []);
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Fetch withdrawal requests
  const fetchWithdrawalRequests = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('withdrawal_requests')
        .select('*')
        .eq('user_id', user.id)
        .order('requested_at', { ascending: false });

      if (error) throw error;
      
      // Transform the data to match our interface
      const transformedData = data?.map(item => ({
        id: item.id,
        user_id: item.user_id,
        amount: item.amount,
        currency: 'NGN',
        bank_details: item.bank_account_details as {
          bank_name: string;
          account_number: string;
          account_name: string;
          bank_code?: string;
        },
        status: item.status,
        admin_notes: item.admin_notes || undefined,
        created_at: item.requested_at
      })) || [];
      
      setWithdrawalRequests(transformedData);
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Initialize data
  useEffect(() => {
    if (user) {
      const initializeWallet = async () => {
        setLoading(true);
        await Promise.all([
          fetchWallet(),
          fetchTransactions(),
          fetchWithdrawalRequests()
        ]);
        setLoading(false);
      };
      initializeWallet();
    } else {
      setWallet(null);
      setTransactions([]);
      setWithdrawalRequests([]);
      setLoading(false);
    }
  }, [user]);

  // Fund wallet via Paystack
  const fundWallet = async (amount: number, paymentMethod: string = 'paystack') => {
    console.log('🟢 fundWallet called with:', { amount, paymentMethod });
    console.log('🟢 User:', user);
    console.log('🟢 Wallet:', wallet);
    
    if (!user || !wallet) {
      console.log('❌ No user or wallet found');
      toast.error('Please login to fund your wallet');
      return null;
    }

    try {
      console.log('🟡 Calling paystack-payment function...');
      
      // Call Paystack payment function
      const { data, error } = await supabase.functions.invoke('paystack-payment', {
        body: {
          amount: amount * 100, // Convert to kobo
          email: user.email,
          currency: 'NGN',
          callback_url: `${window.location.origin}/dashboard/user/wallet`,
          metadata: {
            purpose: 'wallet_funding',
            user_id: user.id,
            wallet_id: wallet.id
          }
        }
      });

      console.log('🟡 Paystack function response:', { data, error });

      if (error) {
        console.error('❌ Paystack function error:', error);
        throw new Error(error.message || 'Failed to initialize payment');
      }

      // Open Paystack payment page in new tab
      if (data?.authorization_url) {
        window.open(data.authorization_url, '_blank');
        toast.success('Payment window opened. Complete your payment to fund your wallet.');
        return data;
      } else if (data?.error) {
        throw new Error(data.error);
      }

      return data;
    } catch (error: any) {
      console.error('Error funding wallet:', error);
      toast.error(error.message || 'Failed to initiate payment');
      return null;
    }
  };

  // Request withdrawal
  const requestWithdrawal = async (
    amount: number,
    bankDetails: {
      bank_name: string;
      account_number: string;
      account_name: string;
      bank_code?: string;
    }
  ) => {
    if (!user || !wallet) {
      toast.error('Please login to request withdrawal');
      return false;
    }

    if (amount > wallet.balance) {
      toast.error('Insufficient balance');
      return false;
    }

    try {
      // Insert withdrawal request with correct field name
      const { error } = await supabase
        .from('withdrawal_requests')
        .insert({
          user_id: user.id,
          wallet_id: wallet.id,
          amount: amount,
          bank_account_details: bankDetails,
          status: 'pending'
        });

      if (error) throw error;

      // Create debit transaction
      const reference = `WW_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      await supabase
        .from('wallet_transactions')
        .insert({
          user_id: user.id,
          wallet_id: wallet.id,
          transaction_type: 'debit',
          amount: -amount,
          description: 'Withdrawal request',
          reference: reference,
          status: 'pending',
          payment_method: 'bank_transfer'
        });

      // Refresh data
      await fetchWithdrawalRequests();
      await fetchTransactions();
      await fetchWallet(); // Refresh wallet balance
      
      return true;
    } catch (err: any) {
      setError(err.message);
      throw new Error(err.message || 'Failed to submit withdrawal request');
    }
  };

  // Format currency
  const formatCurrency = (amount: number, currency: string = 'NGN') => {
    if (currency === 'NGN') {
      return `₦${amount.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`;
    }
    return `${currency} ${amount.toFixed(2)}`;
  };

  // Generate transaction reference
  const generateReference = (type: string) => {
    const prefix = type === 'funding' ? 'WF' : 'WW';
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  // Refresh wallet data
  const refreshWallet = async () => {
    await Promise.all([
      fetchWallet(),
      fetchTransactions(),
      fetchWithdrawalRequests()
    ]);
  };

  return {
    wallet,
    transactions,
    withdrawalRequests,
    loading,
    error,
    fundWallet,
    requestWithdrawal,
    formatCurrency,
    generateReference,
    refreshWallet,
    clearError: () => setError(null)
  };
};