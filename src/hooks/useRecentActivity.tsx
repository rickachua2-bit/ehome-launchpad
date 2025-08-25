import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';
import { CheckCircle, Calendar, ShoppingCart, CreditCard, FileText, Clock } from 'lucide-react';

interface RecentActivity {
  id: string;
  type: string;
  title: string;
  description: string;
  amount?: string;
  time: string;
  status: 'success' | 'pending' | 'failed';
  icon: any;
}

export const useRecentActivity = () => {
  const [activities, setActivities] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useCustomAuth();

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    fetchRecentActivity();
  }, [user]);

  const fetchRecentActivity = async () => {
    if (!user) return;

    try {
      const recentActivities: RecentActivity[] = [];

      // Fetch recent wallet transactions
      const { data: walletTransactions, error: walletError } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (!walletError && walletTransactions) {
        walletTransactions.forEach(transaction => {
          recentActivities.push({
            id: transaction.id,
            type: 'wallet',
            title: transaction.transaction_type === 'credit' ? 'Wallet Credit' : 'Wallet Debit',
            description: transaction.description || 'Wallet transaction',
            amount: `₦${transaction.amount.toLocaleString()}`,
            time: getTimeAgo(new Date(transaction.created_at)),
            status: transaction.status === 'completed' ? 'success' : 'pending',
            icon: CreditCard
          });
        });
      }

      // Fetch recent legal services requests
      const { data: legalRequests, error: legalError } = await supabase
        .from('legal_services_requests')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (!legalError && legalRequests) {
        legalRequests.forEach(request => {
          recentActivities.push({
            id: request.id,
            type: 'legal',
            title: `Legal ${request.service_type === 'document_verification' ? 'Verification' : 'Preparation'}`,
            description: request.document_type || 'Legal service request',
            amount: `₦${request.pricing_amount.toLocaleString()}`,
            time: getTimeAgo(new Date(request.created_at)),
            status: request.status === 'completed' ? 'success' : 
                    request.status === 'pending_payment' ? 'pending' : 'pending',
            icon: FileText
          });
        });
      }

      // Fetch recent contract payments
      const { data: contractPayments, error: contractError } = await supabase
        .from('contract_payments')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

      if (!contractError && contractPayments) {
        contractPayments.forEach(payment => {
          recentActivities.push({
            id: payment.id,
            type: 'contract',
            title: payment.contract_type === 'rent_to_own' ? 'Rent-to-Own Payment' : 'Pay-to-Own Payment',
            description: 'Contract payment',
            amount: `₦${payment.amount.toLocaleString()}`,
            time: getTimeAgo(new Date(payment.created_at)),
            status: payment.payment_status === 'paid' ? 'success' : 'pending',
            icon: CheckCircle
          });
        });
      }

      // Sort by date and take most recent 8
      recentActivities.sort((a, b) => {
        // Extract time for sorting (rough approximation)
        const timeA = parseTimeAgo(a.time);
        const timeB = parseTimeAgo(b.time);
        return timeA - timeB;
      });

      setActivities(recentActivities.slice(0, 8));

    } catch (error) {
      console.error('Error fetching recent activity:', error);
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  const getTimeAgo = (date: Date): string => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return diffInMinutes <= 1 ? 'Just now' : `${diffInMinutes} minutes ago`;
    }
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) {
      return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    }
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 30) {
      return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    }
    
    return date.toLocaleDateString();
  };

  const parseTimeAgo = (timeStr: string): number => {
    if (timeStr === 'Just now') return 0;
    if (timeStr.includes('minute')) return parseInt(timeStr);
    if (timeStr.includes('hour')) return parseInt(timeStr) * 60;
    if (timeStr.includes('day')) return parseInt(timeStr) * 24 * 60;
    return 999999; // For dates, put them last
  };

  return { activities, loading, refetch: fetchRecentActivity };
};