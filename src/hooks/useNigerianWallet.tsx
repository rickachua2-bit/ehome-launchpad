import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { toast } from 'sonner';

interface NigerianWallet {
  id: string;
  user_id: string;
  available_balance: number;
  escrow_balance: number;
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
  const { user, session } = useCustomAuth();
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
      return null;
    }

    if (amount > wallet.available_balance) {
      toast.error('Insufficient balance');
      return null;
    }

    try {
      // First, request OTP
      const { data: otpData, error: otpError } = await supabase.functions.invoke('request-withdrawal-otp', {
        headers: session ? { 'x-app-session-token': session } : undefined,
        body: {
          amount: amount,
          bankDetails: {
            bank_code: bankDetails.bank_code || '',
            account_number: bankDetails.account_number,
            account_name: bankDetails.account_name,
            bank_name: bankDetails.bank_name
          }
        }
      });

      if (otpError) {
        console.error('OTP request error:', otpError);
        throw new Error(otpError.message || 'Failed to request verification code');
      }

      if (!otpData?.success) {
        throw new Error(otpData?.error || 'Failed to request verification code');
      }

      toast.success('Verification code sent to your email');

      // Return OTP data for frontend to show verification dialog
      return {
        requires_otp: true,
        otp_id: otpData.data.otp_id,
        amount: amount,
        bank_details: bankDetails
      };
    } catch (err: any) {
      console.error('Withdrawal request error:', err);
      setError(err.message);
      toast.error(err.message || 'Failed to submit withdrawal request');
      return null;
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