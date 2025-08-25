import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';

interface QuickStats {
  activeContracts: number;
  propertiesViewed: number;
  totalInvested: number;
  paymentRate: number;
}

export const useQuickStats = () => {
  const [stats, setStats] = useState<QuickStats>({
    activeContracts: 0,
    propertiesViewed: 0,
    totalInvested: 0,
    paymentRate: 0,
  });
  const [loading, setLoading] = useState(true);
  const { user } = useCustomAuth();

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    fetchQuickStats();
  }, [user]);

  const fetchQuickStats = async () => {
    if (!user) return;

    try {
      // Fetch active contracts
      const { data: rentToOwnContracts } = await supabase
        .from('rent_to_own_contracts')
        .select('id')
        .eq('user_id', user.id)
        .eq('status', 'active');

      const { data: payToOwnContracts } = await supabase
        .from('pay_to_own_contracts')
        .select('id')
        .eq('user_id', user.id)
        .eq('status', 'active');

      const activeContracts = (rentToOwnContracts?.length || 0) + (payToOwnContracts?.length || 0);

      // Fetch total invested from contract payments
      const { data: contractPayments } = await supabase
        .from('contract_payments')
        .select('amount')
        .eq('payment_status', 'paid')
        .in('contract_id', [
          ...(rentToOwnContracts?.map(c => c.id) || []),
          ...(payToOwnContracts?.map(c => c.id) || [])
        ]);

      const totalInvested = contractPayments?.reduce((sum, payment) => sum + payment.amount, 0) || 0;

      // Calculate payment rate from contract payments
      const { data: allPayments } = await supabase
        .from('contract_payments')
        .select('payment_status')
        .in('contract_id', [
          ...(rentToOwnContracts?.map(c => c.id) || []),
          ...(payToOwnContracts?.map(c => c.id) || [])
        ]);

      const totalPayments = allPayments?.length || 0;
      const paidPayments = allPayments?.filter(p => p.payment_status === 'paid').length || 0;
      const paymentRate = totalPayments > 0 ? Math.round((paidPayments / totalPayments) * 100) : 0;

      // For properties viewed, we'll use user favorites as a proxy for now
      const { data: favorites } = await supabase
        .from('user_favorites')
        .select('id')
        .eq('user_id', user.id);

      const propertiesViewed = favorites?.length || 0;

      setStats({
        activeContracts,
        propertiesViewed,
        totalInvested,
        paymentRate,
      });

    } catch (error) {
      console.error('Error fetching quick stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return { stats, loading, refetch: fetchQuickStats };
};