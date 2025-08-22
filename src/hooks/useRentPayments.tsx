import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface RentPayment {
  id: string;
  property_id: string;
  tenant_id: string;
  landlord_id?: string;
  amount: number;
  due_date: string;
  paid_date?: string;
  payment_method?: string;
  payment_reference?: string;
  status: 'pending' | 'paid' | 'overdue' | 'cancelled';
  late_fee: number;
  receipt_url?: string;
  created_at: string;
  updated_at: string;
  properties?: {
    id: string;
    title: string;
    location: string;
    images: string[];
  };
}

export const useRentPayments = () => {
  const [payments, setPayments] = useState<RentPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchRentPayments();
  }, []);

  const fetchRentPayments = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('User not authenticated');
        return;
      }

      const { data, error } = await supabase
        .from('rent_payments')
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
        .order('due_date', { ascending: false });

      if (error) throw error;
      setPayments(data as RentPayment[] || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const makePayment = async (paymentId: string, paymentMethod: string) => {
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

      // Generate payment reference
      const reference = `rent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Update rent payment record
      const { error } = await supabase
        .from('rent_payments')
        .update({
          status: 'paid',
          paid_date: new Date().toISOString(),
          payment_method: paymentMethod,
          payment_reference: reference,
        })
        .eq('id', paymentId)
        .eq('tenant_id', user.id);

      if (error) throw error;

      toast({
        title: "Payment Successful",
        description: "Your rent payment has been processed successfully",
      });

      // Refresh payments
      await fetchRentPayments();
      return true;
    } catch (err) {
      toast({
        title: "Payment Failed",
        description: err instanceof Error ? err.message : 'Failed to process payment',
        variant: "destructive",
      });
      return false;
    }
  };

  const getUpcomingPayments = () => {
    const now = new Date();
    const upcoming = payments.filter(payment => {
      const dueDate = new Date(payment.due_date);
      const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 3600 * 24));
      return payment.status === 'pending' && daysUntilDue >= 0 && daysUntilDue <= 30;
    });
    return upcoming.sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());
  };

  const getOverduePayments = () => {
    const now = new Date();
    return payments.filter(payment => {
      const dueDate = new Date(payment.due_date);
      return payment.status === 'pending' && dueDate < now;
    });
  };

  const calculateTotalOwed = () => {
    return getOverduePayments().reduce((total, payment) => total + payment.amount + payment.late_fee, 0);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const getDaysUntilDue = (dueDate: string) => {
    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return {
    payments,
    loading,
    error,
    makePayment,
    getUpcomingPayments,
    getOverduePayments,
    calculateTotalOwed,
    formatCurrency,
    getDaysUntilDue,
    refetch: fetchRentPayments,
  };
};