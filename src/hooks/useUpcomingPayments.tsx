import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';

interface UpcomingPayment {
  id: string;
  title: string;
  property: string;
  amount: string;
  dueDate: string;
  status: 'due_soon' | 'upcoming' | 'overdue';
  progress: number;
  type: 'rent' | 'utility' | 'contract' | 'service';
}

export const useUpcomingPayments = () => {
  const [payments, setPayments] = useState<UpcomingPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useCustomAuth();

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    fetchUpcomingPayments();
  }, [user]);

  const fetchUpcomingPayments = async () => {
    if (!user) return;

    try {
      const upcomingPayments: UpcomingPayment[] = [];
      const currentDate = new Date();
      const thirtyDaysFromNow = new Date(currentDate.getTime() + 30 * 24 * 60 * 60 * 1000);

      // Fetch upcoming contract payments - checking what columns actually exist
      const { data: contractPayments, error: contractError } = await supabase
        .from('contract_payments')
        .select('*')
        .eq('payment_status', 'pending')
        .gte('due_date', currentDate.toISOString().split('T')[0])
        .lte('due_date', thirtyDaysFromNow.toISOString().split('T')[0])
        .order('due_date', { ascending: true })
        .limit(5);

      if (!contractError && contractPayments) {
        contractPayments.forEach(payment => {
          const daysUntilDue = Math.ceil((new Date(payment.due_date).getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
          const progress = Math.max(0, Math.min(100, 100 - (daysUntilDue * 3.33))); // Roughly 30 days = 100%
          
          upcomingPayments.push({
            id: payment.id,
            title: payment.contract_type === 'rent_to_own' ? 'Rent-to-Own Payment' : 'Pay-to-Own Payment',
            property: 'Contract Property',
            amount: `₦${payment.amount.toLocaleString()}`,
            dueDate: new Date(payment.due_date).toLocaleDateString(),
            status: daysUntilDue <= 3 ? 'due_soon' : daysUntilDue <= 7 ? 'upcoming' : 'upcoming',
            progress: progress,
            type: 'contract'
          });
        });
      }

      // Fetch upcoming legal service payments
      const { data: legalPayments, error: legalError } = await supabase
        .from('legal_services_requests')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'pending_payment')
        .order('created_at', { ascending: false })
        .limit(3);

      if (!legalError && legalPayments) {
        legalPayments.forEach(request => {
          const daysUntilDue = 7; // Assume 7 days to pay for legal services
          const progress = Math.max(0, Math.min(100, 100 - (daysUntilDue * 14.3))); // Roughly 7 days = 100%
          
          upcomingPayments.push({
            id: request.id,
            title: `Legal ${request.service_type === 'document_verification' ? 'Verification' : 'Preparation'}`,
            property: request.document_type || 'Legal Service',
            amount: `₦${request.pricing_amount.toLocaleString()}`,
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
            status: 'upcoming',
            progress: progress,
            type: 'service'
          });
        });
      }

      // Sort by due date and take top 5
      upcomingPayments.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
      setPayments(upcomingPayments.slice(0, 5));

    } catch (error) {
      console.error('Error fetching upcoming payments:', error);
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  return { payments, loading, refetch: fetchUpcomingPayments };
};