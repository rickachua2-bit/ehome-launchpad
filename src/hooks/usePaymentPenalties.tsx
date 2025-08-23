import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface PaymentPenalty {
  id: string;
  user_id: string;
  contract_id: string;
  contract_type: 'rent_to_own' | 'pay_to_own' | 'rent';
  due_date: string;
  amount: number;
  reason?: string;
  days_overdue: number;
  applied_at: string;
  created_at: string;
}

export interface PenaltySettings {
  id: string;
  weekly_penalty_rate: number;
  day3_fixed_fee: number;
  auto_escalate_days: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ContractWithPenalties {
  contract_id: string;
  contract_type: string;
  base_amount: number;
  total_penalties: number;
  total_amount: number;
  days_overdue: number;
  status: 'on_time' | 'late' | 'defaulted';
  penalties: PaymentPenalty[];
}

export const usePaymentPenalties = () => {
  const [penalties, setPenalties] = useState<PaymentPenalty[]>([]);
  const [penaltySettings, setPenaltySettings] = useState<PenaltySettings | null>(null);
  const [contractsWithPenalties, setContractsWithPenalties] = useState<ContractWithPenalties[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchPenalties();
    fetchPenaltySettings();
    fetchContractsWithPenalties();
  }, []);

  const fetchPenalties = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('User not authenticated');
        return;
      }

      const { data, error } = await supabase
        .from('payment_penalties')
        .select('*')
        .eq('user_id', user.id)
        .order('applied_at', { ascending: false });

      if (error) throw error;
      setPenalties(data ? data.map(penalty => ({
        ...penalty,
        contract_type: penalty.contract_type as 'rent_to_own' | 'pay_to_own' | 'rent'
      })) : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const fetchPenaltySettings = async () => {
    try {
      const { data, error } = await supabase
        .from('penalty_settings')
        .select('*')
        .eq('is_active', true)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      setPenaltySettings(data);
    } catch (err) {
      console.error('Error fetching penalty settings:', err);
    }
  };

  const fetchContractsWithPenalties = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get rent-to-own contracts with penalties
      const { data: rtoContracts } = await supabase
        .from('rent_to_own_contracts')
        .select('id, monthly_rent, next_payment_due, status')
        .eq('user_id', user.id);

      // Get pay-to-own contracts with penalties  
      const { data: ptoContracts } = await supabase
        .from('pay_to_own_contracts')
        .select('id, installment_amount, next_payment_due, status')
        .eq('user_id', user.id);

      const contractsWithPenaltiesData: ContractWithPenalties[] = [];

      // Process rent-to-own contracts
      if (rtoContracts) {
        for (const contract of rtoContracts) {
          // Get penalties for this contract
          const { data: contractPenalties } = await supabase
            .from('payment_penalties')
            .select('*')
            .eq('contract_id', contract.id)
            .order('applied_at', { ascending: false });

          const totalPenalties = contractPenalties?.reduce((sum, p) => sum + p.amount, 0) || 0;
          const daysOverdue = contract.next_payment_due 
            ? Math.max(0, Math.floor((new Date().getTime() - new Date(contract.next_payment_due).getTime()) / (1000 * 60 * 60 * 24)))
            : 0;

          let status: 'on_time' | 'late' | 'defaulted' = 'on_time';
          if (contract.status === 'defaulted') status = 'defaulted';
          else if (daysOverdue > 0) status = 'late';

          contractsWithPenaltiesData.push({
            contract_id: contract.id,
            contract_type: 'rent_to_own',
            base_amount: contract.monthly_rent,
            total_penalties: totalPenalties,
            total_amount: contract.monthly_rent + totalPenalties,
            days_overdue: daysOverdue,
            status,
            penalties: contractPenalties?.map(p => ({
              ...p,
              contract_type: p.contract_type as 'rent_to_own' | 'pay_to_own' | 'rent'
            })) || [],
          });
        }
      }

      // Process pay-to-own contracts
      if (ptoContracts) {
        for (const contract of ptoContracts) {
          // Get penalties for this contract
          const { data: contractPenalties } = await supabase
            .from('payment_penalties')
            .select('*')
            .eq('contract_id', contract.id)
            .order('applied_at', { ascending: false });

          const totalPenalties = contractPenalties?.reduce((sum, p) => sum + p.amount, 0) || 0;
          const daysOverdue = contract.next_payment_due 
            ? Math.max(0, Math.floor((new Date().getTime() - new Date(contract.next_payment_due).getTime()) / (1000 * 60 * 60 * 24)))
            : 0;

          let status: 'on_time' | 'late' | 'defaulted' = 'on_time';
          if (contract.status === 'defaulted') status = 'defaulted';
          else if (daysOverdue > 0) status = 'late';

          contractsWithPenaltiesData.push({
            contract_id: contract.id,
            contract_type: 'pay_to_own',
            base_amount: contract.installment_amount,
            total_penalties: totalPenalties,
            total_amount: contract.installment_amount + totalPenalties,
            days_overdue: daysOverdue,
            status,
            penalties: contractPenalties?.map(p => ({
              ...p,
              contract_type: p.contract_type as 'rent_to_own' | 'pay_to_own' | 'rent'
            })) || [],
          });
        }
      }

      setContractsWithPenalties(contractsWithPenaltiesData);
    } catch (err) {
      console.error('Error fetching contracts with penalties:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculatePenalty = (baseAmount: number, daysOverdue: number) => {
    if (!penaltySettings || daysOverdue < 3) return 0;
    
    const weeksPastDue = Math.ceil(daysOverdue / 7);
    return Math.max(
      baseAmount * penaltySettings.weekly_penalty_rate * weeksPastDue,
      penaltySettings.day3_fixed_fee
    );
  };

  const getTotalPenaltiesForContract = (contractId: string) => {
    return penalties
      .filter(p => p.contract_id === contractId)
      .reduce((sum, p) => sum + p.amount, 0);
  };

  const getPaymentStatusForContract = (contractId: string) => {
    const contractWithPenalties = contractsWithPenalties.find(c => c.contract_id === contractId);
    return contractWithPenalties?.status || 'on_time';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusColor = (status: 'on_time' | 'late' | 'defaulted') => {
    switch (status) {
      case 'on_time': return 'text-green-600';
      case 'late': return 'text-orange-600';
      case 'defaulted': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusBadge = (status: 'on_time' | 'late' | 'defaulted') => {
    switch (status) {
      case 'on_time': return { label: 'On Time', variant: 'default' as const };
      case 'late': return { label: 'Late', variant: 'destructive' as const };
      case 'defaulted': return { label: 'Defaulted', variant: 'destructive' as const };
      default: return { label: 'Unknown', variant: 'secondary' as const };
    }
  };

  return {
    penalties,
    penaltySettings,
    contractsWithPenalties,
    loading,
    error,
    calculatePenalty,
    getTotalPenaltiesForContract,
    getPaymentStatusForContract,
    formatCurrency,
    getStatusColor,
    getStatusBadge,
    refetch: () => {
      fetchPenalties();
      fetchContractsWithPenalties();
    },
  };
};