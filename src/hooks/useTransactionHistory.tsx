import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface Transaction {
  id: string;
  user_id: string;
  transaction_type: 'escrow' | 'rent' | 'sale' | 'commission' | 'refund' | 'inspection';
  property_id?: string;
  property_name?: string;
  property_type?: string;
  amount: number;
  status: 'pending' | 'escrow' | 'completed' | 'refunded' | 'cancelled';
  payment_method: 'wallet' | 'paystack' | 'payscribe';
  description: string;
  reference_id: string;
  receipt_url?: string;
  created_at: string;
  updated_at: string;
  metadata?: {
    commission_splits?: any[];
    escrow_details?: any;
    property_details?: any;
  };
}

export interface TransactionSummary {
  total_earnings: number;
  pending_escrow: number;
  withdrawable_balance: number;
  this_month_earnings: number;
  completed_transactions: number;
  pending_transactions: number;
}

export const useTransactionHistory = (userRole?: string) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<TransactionSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchTransactions = async (filters?: {
    status?: string;
    type?: string;
    dateRange?: { from: Date; to: Date };
    searchTerm?: string;
  }) => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      let query = supabase
        .from('escrow_transactions')
        .select('*')
        .order('created_at', { ascending: false });

      // Role-based filtering
      if (userRole === 'end_user') {
        query = query.or(`payer_id.eq.${user.id},payee_id.eq.${user.id}`);
      } else if (userRole === 'agent' || userRole === 'developer') {
        query = query.eq('payee_id', user.id);
      }

      // Apply filters
      if (filters?.status && filters.status !== 'all') {
        query = query.eq('status', filters.status);
      }
      if (filters?.dateRange) {
        query = query
          .gte('created_at', filters.dateRange.from.toISOString())
          .lte('created_at', filters.dateRange.to.toISOString());
      }

      const { data, error } = await query;
      if (error) throw error;

      // Transform data to match our interface
      const transformedData = data?.map(item => ({
        id: item.id,
        user_id: item.payer_id || item.payee_id,
        transaction_type: 'escrow' as const,
        property_id: item.property_id,
        property_name: `Property ${item.property_id?.slice(-6) || 'Unknown'}`,
        property_type: 'apartment',
        amount: item.amount,
        status: item.status as 'pending' | 'escrow' | 'completed' | 'refunded' | 'cancelled',
        payment_method: 'wallet' as 'wallet' | 'paystack' | 'payscribe',
        description: `Escrow transaction - ₦${item.amount}`,
        reference_id: item.transaction_reference || item.id,
        receipt_url: null,
        created_at: item.created_at,
        updated_at: item.updated_at,
        metadata: {
          escrow_details: item,
          property_details: null,
          commission_splits: []
        }
      })) || [];

      setTransactions(transformedData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      toast({
        title: "Error",
        description: "Failed to fetch transactions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Simple summary calculation from transactions
      if (userRole === 'agent' || userRole === 'developer') {
        const { data: agentTransactions, error } = await supabase
          .from('escrow_transactions')
          .select('*')
          .eq('payee_id', user.id);

        if (error) throw error;

        const summary: TransactionSummary = {
          total_earnings: agentTransactions?.reduce((sum, t) => sum + (t.status === 'completed' ? t.amount : 0), 0) || 0,
          pending_escrow: agentTransactions?.reduce((sum, t) => sum + (t.status === 'pending' ? t.amount : 0), 0) || 0,
          withdrawable_balance: agentTransactions?.reduce((sum, t) => sum + (t.status === 'completed' ? t.amount : 0), 0) || 0,
          this_month_earnings: agentTransactions
            ?.filter(t => new Date(t.created_at).getMonth() === new Date().getMonth())
            ?.reduce((sum, t) => sum + (t.status === 'completed' ? t.amount : 0), 0) || 0,
          completed_transactions: agentTransactions?.filter(t => t.status === 'completed').length || 0,
          pending_transactions: agentTransactions?.filter(t => t.status === 'pending').length || 0
        };

        setSummary(summary);
      }
    } catch (err) {
      console.error('Error fetching summary:', err);
    }
  };

  const downloadReceipt = async (transactionId: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('generate-receipt', {
        body: { transaction_id: transactionId }
      });

      if (error) throw error;

      // Create download link
      const blob = new Blob([data.pdf], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `receipt-${transactionId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Success",
        description: "Receipt downloaded successfully",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to download receipt",
        variant: "destructive",
      });
    }
  };

  const exportTransactions = async (format: 'csv' | 'excel' = 'csv') => {
    try {
      const { data, error } = await supabase.functions.invoke('export-transactions', {
        body: { 
          format,
          user_role: userRole,
          transactions: transactions.map(t => t.id)
        }
      });

      if (error) throw error;

      if (format === 'csv') {
        const csvContent = typeof data === 'string' ? data : '';
        if (!csvContent) throw new Error('No CSV content returned');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else {
        // For Excel, generate a simple CSV from the returned JSON data that opens in Excel
        const rows = (data as any)?.data || [];
        const headers = [
          'Transaction ID',
          'Date',
          'Property ID',
          'Amount',
          'Status',
          'Payment Method',
          'Description'
        ];

        const csvRows = [
          headers.join(','),
          ...rows.map((t: any) => [
            t.transaction_reference || t.id,
            new Date(t.created_at).toISOString().split('T')[0],
            t.property_id || 'N/A',
            t.amount,
            t.status,
            t.payment_provider || 'wallet',
            `"${t.description || 'Property Transaction'}"`
          ].join(','))
        ];

        const csvContent = csvRows.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `transactions-${new Date().toISOString().split('T')[0]}.xlsx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }

      toast({
        title: "Success",
        description: `Transactions exported as ${format.toUpperCase()}`,
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to export transactions",
        variant: "destructive",
      });
    }
  };

  const releaseEscrow = async (transactionId: string) => {
    try {
      const { error } = await supabase.functions.invoke('admin-escrow-actions', {
        body: { 
          action: 'release',
          transaction_id: transactionId
        }
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Escrow released successfully",
      });

      // Refresh transactions
      fetchTransactions();
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to release escrow",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchTransactions();
    fetchSummary();
  }, [userRole]);

  return {
    transactions,
    summary,
    loading,
    error,
    fetchTransactions,
    downloadReceipt,
    exportTransactions,
    releaseEscrow,
    refetch: () => {
      fetchTransactions();
      fetchSummary();
    }
  };
};