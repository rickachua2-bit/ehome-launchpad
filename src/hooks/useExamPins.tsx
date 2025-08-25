import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { useToast } from '@/hooks/use-toast';

export interface ExamPinPurchase {
  id: string;
  product_id: string;
  provider_code: string;
  variation_code?: string;
  pin_code: string;
  pin_serial?: string;
  amount: number;
  quantity: number;
  reference: string;
  transaction_id?: string;
  purchase_date: string;
  expires_at?: string;
  metadata?: any;
}

export const useExamPins = () => {
  const [purchases, setPurchases] = useState<ExamPinPurchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useCustomAuth();
  const { toast } = useToast();

  const fetchPurchases = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('exam_pin_purchases')
        .select('*')
        .eq('user_id', user.id)
        .order('purchase_date', { ascending: false });

      if (fetchError) {
        console.error('Error fetching exam PIN purchases:', fetchError);
        setError('Failed to load exam PIN purchases');
        return;
      }

      setPurchases(data || []);
    } catch (err) {
      console.error('Error in fetchPurchases:', err);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getPurchaseHistory = () => {
    return purchases;
  };

  const getPurchaseByReference = (reference: string) => {
    return purchases.find(p => p.reference === reference);
  };

  const getTotalSpent = () => {
    return purchases.reduce((total, purchase) => total + purchase.amount, 0);
  };

  const getRecentPurchases = (limit = 5) => {
    return purchases.slice(0, limit);
  };

  useEffect(() => {
    fetchPurchases();
  }, [user]);

  return {
    purchases,
    loading,
    error,
    refetch: fetchPurchases,
    getPurchaseHistory,
    getPurchaseByReference,
    getTotalSpent,
    getRecentPurchases
  };
};