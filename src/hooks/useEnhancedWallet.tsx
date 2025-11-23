import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface EnhancedWallet {
  id: string;
  user_id: string;
  available_balance: number;
  escrow_balance: number;
  total_balance?: number;
  currency: string;
  wallet_type: string;
  created_at: string;
  updated_at: string;
}

export interface WalletTransaction {
  id: string;
  wallet_id: string;
  user_id: string;
  transaction_type: string;
  amount: number;
  description: string;
  reference: string;
  status: string;
  payment_method: string;
  source_type?: string;
  metadata?: any;
  created_at: string;
  updated_at: string;
}

export interface WithdrawalRequest {
  id: string;
  user_id: string;
  wallet_id: string;
  amount: number;
  bank_details: any;
  status: string;
  admin_notes?: string;
  paystack_recipient_code?: string;
  paystack_transfer_code?: string;
  processing_fee: number;
  net_amount: number;
  otp_verified: boolean;
  created_at: string;
  updated_at: string;
}

export const useEnhancedWallet = (walletType: 'consumer' | 'earnings' = 'consumer') => {
  const [wallet, setWallet] = useState<EnhancedWallet | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchWallet();
    fetchTransactions();
    fetchWithdrawalRequests();
  }, [walletType]);

  const fetchWallet = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Check if wallet exists
      let { data: existingWallet, error: fetchError } = await supabase
        .from('user_wallets')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        throw fetchError;
      }

      if (!existingWallet) {
        // Create wallet if it doesn't exist
        const { data: newWallet, error: createError } = await supabase
          .from('user_wallets')
          .insert({
            user_id: user.id,
            available_balance: 0,
            escrow_balance: 0,
            currency: 'NGN'
          })
          .select()
          .single();

        if (createError) throw createError;
        setWallet({...newWallet, wallet_type: walletType, total_balance: newWallet.available_balance + newWallet.escrow_balance} as EnhancedWallet);
      } else {
        setWallet({...existingWallet, wallet_type: walletType, total_balance: existingWallet.available_balance + existingWallet.escrow_balance} as EnhancedWallet);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch wallet');
      toast({
        title: "Error",
        description: "Failed to load wallet information",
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
      const mappedTransactions = (data || []).map(transaction => ({
        ...transaction,
        updated_at: transaction.created_at // Use created_at as fallback for updated_at
      }));
      setTransactions(mappedTransactions);
    } catch (err) {
      console.error('Error fetching transactions:', err);
    }
  };

  const fetchWithdrawalRequests = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('withdrawal_requests')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setWithdrawalRequests(data || []);
    } catch (err) {
      console.error('Error fetching withdrawal requests:', err);
    }
  };

  const fundWallet = async (amount: number, paymentMethod: 'paystack' | 'payscribe' = 'paystack') => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !wallet) throw new Error('User not authenticated or wallet not found');

      // Get user role to determine callback URL
      const { data: profile } = await supabase
        .from('profiles')
        .select('primary_role')
        .eq('user_id', user.id)
        .single();

      const role = profile?.primary_role || 'user';
      
      // Determine callback URL based on role
      let callbackPath = '/wallet';
      if (role === 'agent') {
        callbackPath = '/dashboard/agent/wallet';
      } else if (role === 'developer') {
        callbackPath = '/dashboard/developer/wallet';
      } else if (role === 'vendor') {
        callbackPath = '/dashboard/vendor/wallet';
      } else if (role === 'end_user' || role === 'user') {
        callbackPath = '/dashboard/user/wallet';
      }

      // Initialize Paystack payment
      const { data, error } = await supabase.functions.invoke('paystack-payment', {
        body: {
          email: user.email,
          amount: amount * 100, // Convert to kobo
          metadata: {
            user_id: user.id,
            wallet_id: wallet.id,
            purpose: 'wallet_funding',
            user_role: role,
            wallet_type: walletType
          },
          callback_url: `${window.location.origin}${callbackPath}`
        }
      });

      if (error) throw error;

      if (!data?.authorization_url) {
        throw new Error('Payment initialization failed - no authorization URL');
      }

      toast({
        title: "Opening Payment Page",
        description: "You'll be redirected to Paystack to complete your payment",
      });

      // Open Paystack payment page in new tab
      window.open(data.authorization_url, '_blank');

      // Poll for payment status after a short delay
      setTimeout(() => {
        refreshWallet();
      }, 5000);

      return true;
    } catch (err) {
      toast({
        title: "Payment Failed",
        description: err instanceof Error ? err.message : 'Failed to initiate payment',
        variant: "destructive",
      });
      return false;
    }
  };

  const requestWithdrawal = async (
    amount: number, 
    bankDetails: WithdrawalRequest['bank_details']
  ) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !wallet) throw new Error('User not authenticated or wallet not found');

      if (amount > wallet.available_balance) {
        throw new Error('Insufficient balance');
      }

      // Call automated withdrawal edge function
      const { data, error } = await supabase.functions.invoke('process-withdrawal', {
        body: {
          amount,
          bankDetails
        }
      });

      if (error) throw error;

      if (!data?.success) {
        throw new Error(data?.error || 'Withdrawal processing failed');
      }

      toast({
        title: "Withdrawal Processing",
        description: "Your withdrawal is being processed. Funds will arrive in 2-5 minutes.",
      });

      await refreshWallet();
      return true;
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to submit withdrawal request',
        variant: "destructive",
      });
      return false;
    }
  };

  const useWalletForPayment = async (
    amount: number,
    purpose: string,
    metadata?: any
  ) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !wallet) throw new Error('User not authenticated or wallet not found');

      if (amount > wallet.available_balance) {
        throw new Error('Insufficient wallet balance');
      }

      // Create debit transaction
      const reference = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      const { error } = await supabase
        .from('wallet_transactions')
        .insert({
          wallet_id: wallet.id,
          user_id: user.id,
          transaction_type: 'debit',
          amount: -amount,
          description: purpose,
          reference,
          status: 'completed',
          payment_method: 'internal',
          metadata
        });

      if (error) throw error;

      // Update wallet balance
      const { error: updateError } = await supabase
        .from('user_wallets')
        .update({ 
          available_balance: wallet.available_balance - amount 
        })
        .eq('id', wallet.id);

      if (updateError) throw updateError;

      await fetchWallet();
      await fetchTransactions();

      return { success: true, reference };
    } catch (err) {
      return { 
        success: false, 
        error: err instanceof Error ? err.message : 'Payment failed' 
      };
    }
  };

  const downloadReceipt = async (transactionId: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('generate-receipt', {
        body: { transaction_id: transactionId }
      });

      if (error) throw error;

      // Create and download receipt
      const receiptWindow = window.open('', '_blank');
      if (receiptWindow) {
        receiptWindow.document.write(data.receipt_html);
        receiptWindow.document.close();
        receiptWindow.print();
      }

      toast({
        title: "Success",
        description: "Receipt generated successfully",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to generate receipt",
        variant: "destructive",
      });
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const refreshWallet = () => {
    fetchWallet();
    fetchTransactions();
    fetchWithdrawalRequests();
  };

  return {
    wallet,
    transactions,
    withdrawalRequests,
    loading,
    error,
    fundWallet,
    requestWithdrawal,
    useWalletForPayment,
    downloadReceipt,
    formatCurrency,
    refreshWallet
  };
};