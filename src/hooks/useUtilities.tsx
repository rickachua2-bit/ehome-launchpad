import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useWallet } from './useWallet';
import { toast } from '@/hooks/use-toast';

export interface UtilityProvider {
  id: string;
  name: string;
  category: 'electricity' | 'water' | 'internet' | 'waste';
  logo_url?: string;
  service_fee_percentage: number;
}

export interface UtilityAccount {
  id: string;
  user_id: string;
  provider_id: string;
  account_number: string;
  account_name?: string;
  provider: UtilityProvider;
}

export interface UtilityBill {
  id: string;
  account_id: string;
  user_id: string;
  provider_id: string;
  bill_reference: string;
  amount: number;
  service_fee: number;
  total_amount: number;
  due_date: string;
  status: 'unpaid' | 'paid' | 'overdue';
  provider: UtilityProvider;
}

export interface UtilityPayment {
  id: string;
  user_id: string;
  provider_id: string;
  payment_reference: string;
  amount: number;
  service_fee: number;
  total_amount: number;
  payment_method: 'wallet' | 'card' | 'bank_transfer' | 'mobile_money';
  payment_status: 'pending' | 'completed' | 'failed' | 'refunded';
  created_at: string;
  provider: UtilityProvider;
}

export interface RecurringPayment {
  id: string;
  user_id: string;
  account_id: string;
  provider_id: string;
  payment_method: string;
  frequency: 'weekly' | 'monthly' | 'quarterly';
  amount?: number;
  is_active: boolean;
  next_payment_date?: string;
  provider: UtilityProvider;
  account: UtilityAccount;
}

export const useUtilities = () => {
  const [providers, setProviders] = useState<UtilityProvider[]>([]);
  const [accounts, setAccounts] = useState<UtilityAccount[]>([]);
  const [bills, setBills] = useState<UtilityBill[]>([]);
  const [payments, setPayments] = useState<UtilityPayment[]>([]);
  const [recurringPayments, setRecurringPayments] = useState<RecurringPayment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { wallet, addFunds } = useWallet();

  // Fetch utility providers
  const fetchProviders = async () => {
    try {
      const { data, error } = await supabase
        .from('utility_providers')
        .select('*')
        .eq('is_active', true)
        .order('category', { ascending: true });
      
      if (error) throw error;
      setProviders((data || []) as UtilityProvider[]);
    } catch (err) {
      console.error('Error fetching providers:', err);
      setError('Failed to fetch utility providers');
    }
  };

  // Fetch user's utility accounts
  const fetchAccounts = async () => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user?.id) return;

      const { data, error } = await supabase
        .from('utility_accounts')
        .select(`
          *,
          provider:utility_providers(*)
        `)
        .eq('user_id', user.user.id)
        .eq('is_active', true);
      
      if (error) throw error;
      setAccounts((data || []) as UtilityAccount[]);
    } catch (err) {
      console.error('Error fetching accounts:', err);
      setError('Failed to fetch utility accounts');
    }
  };

  // Fetch utility bills
  const fetchBills = async () => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user?.id) return;

      const { data, error } = await supabase
        .from('utility_bills')
        .select(`
          *,
          provider:utility_providers(*)
        `)
        .eq('user_id', user.user.id)
        .order('due_date', { ascending: true });
      
      if (error) throw error;
      setBills((data || []) as UtilityBill[]);
    } catch (err) {
      console.error('Error fetching bills:', err);
      setError('Failed to fetch utility bills');
    }
  };

  // Fetch payment history
  const fetchPayments = async () => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user?.id) return;

      const { data, error } = await supabase
        .from('utility_payments')
        .select(`
          *,
          provider:utility_providers(*)
        `)
        .eq('user_id', user.user.id)
        .order('created_at', { ascending: false })
        .limit(50);
      
      if (error) throw error;
      setPayments((data || []) as UtilityPayment[]);
    } catch (err) {
      console.error('Error fetching payments:', err);
      setError('Failed to fetch payment history');
    }
  };

  // Fetch recurring payments
  const fetchRecurringPayments = async () => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user?.id) return;

      const { data, error } = await supabase
        .from('utility_recurring_payments')
        .select(`
          *,
          provider:utility_providers(*),
          account:utility_accounts(
            *,
            provider:utility_providers(*)
          )
        `)
        .eq('user_id', user.user.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setRecurringPayments((data || []) as RecurringPayment[]);
    } catch (err) {
      console.error('Error fetching recurring payments:', err);
      setError('Failed to fetch recurring payments');
    }
  };

  // Add utility account
  const addAccount = async (providerId: string, accountNumber: string, accountName?: string) => {
    try {
      setLoading(true);
      const { data: user } = await supabase.auth.getUser();
      if (!user.user?.id) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('utility_accounts')
        .insert([{
          user_id: user.user.id,
          provider_id: providerId,
          account_number: accountNumber,
          account_name: accountName
        }])
        .select()
        .single();

      if (error) throw error;
      
      toast({
        title: "Account Added",
        description: "Utility account has been added successfully",
      });

      await fetchAccounts();
      return data;
    } catch (err) {
      console.error('Error adding account:', err);
      setError('Failed to add utility account');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Verify bill details (simulate API call)
  const verifyBill = async (providerId: string, accountNumber: string) => {
    try {
      setLoading(true);
      
      // Simulate API call - in real implementation, this would call provider's API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock bill data
      const mockBill = {
        accountNumber,
        customerName: 'John Doe',
        amount: Math.floor(Math.random() * 500) + 50,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        billReference: 'BILL' + Date.now(),
        serviceFee: 12.50
      };

      return mockBill;
    } catch (err) {
      console.error('Error verifying bill:', err);
      setError('Failed to verify bill details');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Pay utility bill
  const payBill = async (
    providerId: string,
    accountId: string,
    amount: number,
    paymentMethod: 'wallet' | 'card' | 'bank_transfer' | 'mobile_money',
    billReference?: string
  ) => {
    try {
      setLoading(true);
      const { data: user } = await supabase.auth.getUser();
      if (!user.user?.id) throw new Error('User not authenticated');

      // Get provider details for service fee
      const { data: provider } = await supabase
        .from('utility_providers')
        .select('service_fee_percentage')
        .eq('id', providerId)
        .single();

      const serviceFee = amount * ((provider?.service_fee_percentage || 2.5) / 100);
      const totalAmount = amount + serviceFee;

      // Handle wallet payment
      if (paymentMethod === 'wallet') {
        if (!wallet || wallet.balance < totalAmount) {
          throw new Error('Insufficient wallet balance');
        }

        // Deduct from wallet (this would normally be handled in a secure backend)
        const walletResponse = await addFunds(-totalAmount, 'utility_payment');
      }

      // Create payment record
      const { data, error } = await supabase
        .from('utility_payments')
        .insert([{
          user_id: user.user.id,
          provider_id: providerId,
          account_id: accountId,
          amount: amount,
          service_fee: serviceFee,
          total_amount: totalAmount,
          payment_method: paymentMethod,
          payment_status: 'completed'
        }])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Payment Successful",
        description: `Utility bill paid successfully. Reference: ${data.payment_reference}`,
      });

      await fetchPayments();
      return data;
    } catch (err) {
      console.error('Error processing payment:', err);
      setError('Payment failed');
      toast({
        title: "Payment Failed",
        description: err instanceof Error ? err.message : 'Payment processing failed',
        variant: "destructive",
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Setup recurring payment
  const setupRecurringPayment = async (
    accountId: string,
    providerId: string,
    paymentMethod: string,
    frequency: 'weekly' | 'monthly' | 'quarterly',
    amount?: number
  ) => {
    try {
      setLoading(true);
      const { data: user } = await supabase.auth.getUser();
      if (!user.user?.id) throw new Error('User not authenticated');

      const nextPaymentDate = new Date();
      if (frequency === 'weekly') nextPaymentDate.setDate(nextPaymentDate.getDate() + 7);
      else if (frequency === 'monthly') nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1);
      else if (frequency === 'quarterly') nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 3);

      const { data, error } = await supabase
        .from('utility_recurring_payments')
        .insert([{
          user_id: user.user.id,
          account_id: accountId,
          provider_id: providerId,
          payment_method: paymentMethod,
          frequency,
          amount,
          next_payment_date: nextPaymentDate.toISOString().split('T')[0]
        }])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Recurring Payment Setup",
        description: "Automatic payment has been scheduled successfully",
      });

      await fetchRecurringPayments();
      return data;
    } catch (err) {
      console.error('Error setting up recurring payment:', err);
      setError('Failed to setup recurring payment');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Cancel recurring payment
  const cancelRecurringPayment = async (id: string) => {
    try {
      setLoading(true);
      const { error } = await supabase
        .from('utility_recurring_payments')
        .update({ is_active: false })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Recurring Payment Cancelled",
        description: "Automatic payment has been cancelled",
      });

      await fetchRecurringPayments();
    } catch (err) {
      console.error('Error cancelling recurring payment:', err);
      setError('Failed to cancel recurring payment');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviders();
    fetchAccounts();
    fetchBills();
    fetchPayments();
    fetchRecurringPayments();
  }, []);

  return {
    providers,
    accounts,
    bills,
    payments,
    recurringPayments,
    loading,
    error,
    addAccount,
    verifyBill,
    payBill,
    setupRecurringPayment,
    cancelRecurringPayment,
    refreshData: () => {
      fetchAccounts();
      fetchBills();
      fetchPayments();
      fetchRecurringPayments();
    }
  };
};