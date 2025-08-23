import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface PayToOwnContract {
  id: string;
  property_id: string;
  user_id: string;
  developer_id: string;
  property_value: number;
  downpayment_required: number;
  installment_amount: number;
  total_installments: number;
  installments_paid: number;
  total_paid: number;
  remaining_balance: number;
  interest_rate: number;
  interest_free_period_months: number;
  next_payment_due: string;
  status: 'active' | 'completed' | 'defaulted';
  payment_mode?: string;
  auto_debit_enabled?: boolean;
  paystack_authorization_code?: string;
  last_auto_debit_attempt?: string;
  auto_debit_failures?: number;
  created_at: string;
  updated_at: string;
  properties?: {
    id: string;
    title: string;
    location: string;
    images: string[];
  };
}

export const usePayToOwn = () => {
  const [contracts, setContracts] = useState<PayToOwnContract[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchPayToOwnContracts();
  }, []);

  const fetchPayToOwnContracts = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('User not authenticated');
        return;
      }

      const { data, error } = await (supabase as any)
        .from('pay_to_own_contracts')
        .select(`
          *,
          properties (
            id,
            title,
            location,
            images
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setContracts(data ? data.map(contract => ({
        ...contract,
        payment_mode: contract.payment_mode || 'manual',
        auto_debit_enabled: contract.auto_debit_enabled || false,
      })) : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const createPayToOwnContract = async (
    propertyId: string,
    propertyValue: number,
    downpaymentRequired: number,
    installmentAmount: number,
    totalInstallments: number,
    interestRate: number,
    developerId: string
  ) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Error",
          description: "User not authenticated",
          variant: "destructive",
        });
        return false;
      }

      const nextPaymentDate = new Date();
      nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1);

      const { error } = await (supabase as any)
        .from('pay_to_own_contracts')
        .insert({
          property_id: propertyId,
          user_id: user.id,
          developer_id: developerId,
          property_value: propertyValue,
          downpayment_required: downpaymentRequired,
          installment_amount: installmentAmount,
          total_installments: totalInstallments,
          installments_paid: 0,
          total_paid: 0,
          remaining_balance: propertyValue,
          interest_rate: interestRate,
          next_payment_due: nextPaymentDate.toISOString().split('T')[0],
          status: 'active',
          payment_mode: 'manual',
          auto_debit_enabled: false,
        });

      if (error) throw error;

      toast({
        title: "Contract Created",
        description: "Your pay-to-own contract has been created successfully",
      });

      await fetchPayToOwnContracts();
      return true;
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to create contract',
        variant: "destructive",
      });
      return false;
    }
  };

  const makeInstallmentPayment = async (contractId: string, amount: number) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Error",
          description: "User not authenticated",
          variant: "destructive",
        });
        return false;
      }

      const contract = contracts.find(c => c.id === contractId);
      if (!contract) {
        toast({
          title: "Error",
          description: "Contract not found",
          variant: "destructive",
        });
        return false;
      }

      const newTotalPaid = contract.total_paid + amount;
      const newInstallmentsPaid = contract.installments_paid + 1;
      const newRemainingBalance = contract.property_value - newTotalPaid;
      
      // Update next payment due date
      const nextPaymentDate = new Date(contract.next_payment_due);
      nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1);

      const { error } = await (supabase as any)
        .from('pay_to_own_contracts')
        .update({
          total_paid: newTotalPaid,
          installments_paid: newInstallmentsPaid,
          remaining_balance: newRemainingBalance,
          next_payment_due: nextPaymentDate.toISOString().split('T')[0],
          status: newInstallmentsPaid >= contract.total_installments ? 'completed' : 'active',
        })
        .eq('id', contractId)
        .eq('user_id', user.id);

      if (error) throw error;

      // Record the payment
      await (supabase as any)
        .from('contract_payments')
        .insert({
          contract_id: contractId,
          contract_type: 'pay_to_own',
          amount: amount,
          equity_portion: amount,
          rental_portion: 0,
          payment_date: new Date().toISOString().split('T')[0],
          due_date: contract.next_payment_due,
          payment_method: 'wallet',
          payment_status: 'completed',
        });

      const completionPercentage = ((newInstallmentsPaid / contract.total_installments) * 100).toFixed(2);

      toast({
        title: "Payment Applied",
        description: `₦${amount.toLocaleString()} installment paid. ${completionPercentage}% of payments completed.`,
      });

      await fetchPayToOwnContracts();
      return true;
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to process payment',
        variant: "destructive",
      });
      return false;
    }
  };

  const getProjectedCompletion = (contract: PayToOwnContract) => {
    if (contract.installment_amount <= 0) return null;

    const remainingInstallments = contract.total_installments - contract.installments_paid;
    
    const completionDate = new Date();
    completionDate.setMonth(completionDate.getMonth() + remainingInstallments);
    
    return {
      installmentsRemaining: remainingInstallments,
      completionDate: completionDate.toISOString().split('T')[0],
      remainingAmount: contract.remaining_balance,
    };
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getPaymentProgress = (contract: PayToOwnContract) => {
    const completionPercentage = (contract.installments_paid / contract.total_installments) * 100;
    return {
      percentage: completionPercentage,
      installmentsPaid: contract.installments_paid,
      totalInstallments: contract.total_installments,
      amountPaid: contract.total_paid,
      remainingBalance: contract.remaining_balance,
    };
  };

  return {
    contracts,
    loading,
    error,
    createPayToOwnContract,
    makeInstallmentPayment,
    getProjectedCompletion,
    getPaymentProgress,
    formatCurrency,
    refetch: fetchPayToOwnContracts,
  };
};