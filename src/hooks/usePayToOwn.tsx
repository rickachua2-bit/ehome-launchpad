import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface PayToOwnTracking {
  id: string;
  property_id: string;
  tenant_id: string;
  total_property_value: number;
  total_paid_toward_equity: number;
  equity_percentage: number;
  monthly_rent_portion: number;
  monthly_equity_portion: number;
  contract_start_date: string;
  contract_end_date?: string;
  status: 'active' | 'completed' | 'cancelled';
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
  const [trackings, setTrackings] = useState<PayToOwnTracking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchPayToOwnTrackings();
  }, []);

  const fetchPayToOwnTrackings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('User not authenticated');
        return;
      }

      const { data, error } = await supabase
        .from('pay_to_own_tracking')
        .select(`
          *,
          properties (
            id,
            title,
            location,
            images
          )
        `)
        .eq('tenant_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTrackings(data as PayToOwnTracking[] || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const createPayToOwnContract = async (
    propertyId: string,
    totalPropertyValue: number,
    monthlyRentPortion: number,
    monthlyEquityPortion: number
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

      const { error } = await supabase
        .from('pay_to_own_tracking')
        .insert({
          property_id: propertyId,
          tenant_id: user.id,
          total_property_value: totalPropertyValue,
          total_paid_toward_equity: 0,
          equity_percentage: 0,
          monthly_rent_portion: monthlyRentPortion,
          monthly_equity_portion: monthlyEquityPortion,
          contract_start_date: new Date().toISOString().split('T')[0],
          status: 'active',
        });

      if (error) throw error;

      toast({
        title: "Contract Created",
        description: "Your pay-to-own contract has been created successfully",
      });

      await fetchPayToOwnTrackings();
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

  const makeEquityPayment = async (trackingId: string, amount: number) => {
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

      const tracking = trackings.find(t => t.id === trackingId);
      if (!tracking) {
        toast({
          title: "Error",
          description: "Contract not found",
          variant: "destructive",
        });
        return false;
      }

      const newTotalPaid = tracking.total_paid_toward_equity + amount;
      const newEquityPercentage = (newTotalPaid / tracking.total_property_value) * 100;

      const { error } = await supabase
        .from('pay_to_own_tracking')
        .update({
          total_paid_toward_equity: newTotalPaid,
          equity_percentage: newEquityPercentage,
        })
        .eq('id', trackingId)
        .eq('tenant_id', user.id);

      if (error) throw error;

      toast({
        title: "Payment Applied",
        description: `₦${amount.toLocaleString()} applied to equity. You now own ${newEquityPercentage.toFixed(2)}% of the property.`,
      });

      await fetchPayToOwnTrackings();
      return true;
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : 'Failed to apply payment',
        variant: "destructive",
      });
      return false;
    }
  };

  const getProjectedCompletion = (tracking: PayToOwnTracking) => {
    if (tracking.monthly_equity_portion <= 0) return null;

    const remainingAmount = tracking.total_property_value - tracking.total_paid_toward_equity;
    const monthsRemaining = Math.ceil(remainingAmount / tracking.monthly_equity_portion);
    
    const completionDate = new Date();
    completionDate.setMonth(completionDate.getMonth() + monthsRemaining);
    
    return {
      monthsRemaining,
      completionDate: completionDate.toISOString().split('T')[0],
      remainingAmount,
    };
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const getEquityProgress = (tracking: PayToOwnTracking) => {
    return {
      percentage: tracking.equity_percentage,
      amountPaid: tracking.total_paid_toward_equity,
      totalValue: tracking.total_property_value,
      remainingAmount: tracking.total_property_value - tracking.total_paid_toward_equity,
    };
  };

  return {
    trackings,
    loading,
    error,
    createPayToOwnContract,
    makeEquityPayment,
    getProjectedCompletion,
    getEquityProgress,
    formatCurrency,
    refetch: fetchPayToOwnTrackings,
  };
};