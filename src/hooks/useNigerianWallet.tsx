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

  // Fetch wallet data using RPC function to bypass RLS
  const fetchWallet = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .rpc('get_user_wallet', { p_user_id: user.id });

      if (error) {
        console.error('❌ Error fetching wallet:', error);
        throw error;
      }

      if (data && data.length > 0) {
        setWallet(data[0]);
      } else {
        setWallet(null);
      }
    } catch (err: any) {
      console.error('❌ Wallet fetch error:', err);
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

  // Keep wallet balance in sync with completed transactions
  useEffect(() => {
    const completedStatuses = ['completed', 'processed', 'approved'];

    const netBalance = transactions
      .filter((txn) => completedStatuses.includes(txn.status))
      .reduce((sum, txn) => sum + txn.amount, 0);

    setWallet((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        balance: netBalance,
      };
    });
  }, [transactions]);

  // Fund wallet via Paystack
  const fundWallet = async (amount: number, paymentMethod: string = 'paystack') => {
    if (!user || !wallet) {
      toast.error('Please login to fund your wallet');
      return null;
    }

    try {
      const { data, error } = await supabase.functions.invoke('paystack-payment', {
        body: {
          amount: amount * 100, // Convert to kobo
          email: user.email,
          currency: 'NGN',
          callback_url: `${window.location.origin}${window.location.pathname}`,
          metadata: {
            purpose: 'wallet_funding',
            user_id: user.id,
            wallet_id: wallet.id
          }
        }
      });

      if (error) {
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
      const { data: newTransaction } = await supabase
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
        })
        .select()
        .single();

      // Send email notification for withdrawal request
      if (newTransaction) {
        try {
          // Get user's full name from profile
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('user_id', user.id)
            .single();

          await supabase.functions.invoke('send-transaction-email', {
            body: {
              transactionId: newTransaction.id,
              userId: user.id,
              userName: profile?.full_name || 'User',
              userEmail: user.email,
              transactionType: 'debit',
              amount: amount,
              description: `Withdrawal request to ${bankDetails.bank_name}`,
              reference: reference,
              status: 'pending',
              paymentMethod: 'bank_transfer',
              balanceAfter: wallet.balance - amount,
              category: 'withdrawal',
            }
          });
        } catch (emailError) {
          console.error('Failed to send email notification:', emailError);
          // Don't fail the withdrawal if email fails
        }
      }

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