import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface RentToOwnContract {
  id: string;
  property_id: string;
  user_id: string;
  developer_id: string;
  property_value: number;
  monthly_rent: number;
  rental_portion: number;
  equity_portion: number;
  total_paid: number;
  equity_percentage: number;
  contract_start_date: string;
  contract_duration_months: number;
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

export const useRentToOwn = () => {
  const [contracts, setContracts] = useState<RentToOwnContract[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchRentToOwnContracts();
  }, []);

  const fetchRentToOwnContracts = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('User not authenticated');
        return;
      }

      const { data, error } = await (supabase as any)
        .from('rent_to_own_contracts')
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

  const createRentToOwnContract = async (
    propertyId: string,
    propertyValue: number,
    monthlyRent: number,
    rentalPortion: number,
    equityPortion: number,
    durationMonths: number,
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

      const contractStartDate = new Date();
      const nextPaymentDate = new Date();
      nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1);

      const { error } = await (supabase as any)
        .from('rent_to_own_contracts')
        .insert({
          property_id: propertyId,
          user_id: user.id,
          developer_id: developerId,
          property_value: propertyValue,
          monthly_rent: monthlyRent,
          rental_portion: rentalPortion,
          equity_portion: equityPortion,
          total_paid: 0,
          equity_percentage: 0,
          contract_start_date: contractStartDate.toISOString().split('T')[0],
          contract_duration_months: durationMonths,
          next_payment_due: nextPaymentDate.toISOString().split('T')[0],
          status: 'active',
          payment_mode: 'manual',
          auto_debit_enabled: false,
        });

      if (error) throw error;

      toast({
        title: "Contract Created",
        description: "Your rent-to-own contract has been created successfully",
      });

      await fetchRentToOwnContracts();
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

  const makeRentPayment = async (contractId: string, amount: number) => {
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

      const newTotalPaid = contract.total_paid + contract.equity_portion;
      const newEquityPercentage = (newTotalPaid / contract.property_value) * 100;
      
      // Update next payment due date
      const nextPaymentDate = new Date(contract.next_payment_due);
      nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1);

      const { error } = await (supabase as any)
        .from('rent_to_own_contracts')
        .update({
          total_paid: newTotalPaid,
          equity_percentage: newEquityPercentage,
          next_payment_due: nextPaymentDate.toISOString().split('T')[0],
          status: newEquityPercentage >= 100 ? 'completed' : 'active',
        })
        .eq('id', contractId)
        .eq('user_id', user.id);

      if (error) throw error;

      // Record the payment
      await (supabase as any)
        .from('contract_payments')
        .insert({
          contract_id: contractId,
          contract_type: 'rent_to_own',
          amount: amount,
          equity_portion: contract.equity_portion,
          rental_portion: contract.rental_portion,
          payment_date: new Date().toISOString().split('T')[0],
          due_date: contract.next_payment_due,
          payment_method: 'wallet',
          payment_status: 'completed',
        });

      toast({
        title: "Payment Applied",
        description: `₦${amount.toLocaleString()} rent payment processed. You now own ${newEquityPercentage.toFixed(2)}% of the property.`,
      });

      await fetchRentToOwnContracts();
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

  const getEquityProgress = (contract: RentToOwnContract) => {
    return {
      percentage: contract.equity_percentage,
      amountPaid: contract.total_paid,
      totalValue: contract.property_value,
      remainingAmount: contract.property_value - contract.total_paid,
    };
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return {
    contracts,
    loading,
    error,
    createRentToOwnContract,
    makeRentPayment,
    getEquityProgress,
    formatCurrency,
    refetch: fetchRentToOwnContracts,
  };
};