import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface EscrowTransaction {
  id: string;
  transaction_reference: string;
  payer_id: string;
  payee_id: string;
  property_id?: string;
  service_booking_id?: string;
  order_id?: string;
  escrow_type: 'property_rent' | 'property_purchase' | 'service_payment' | 'product_payment';
  amount: number;
  currency: string;
  status: 'pending' | 'funded' | 'released' | 'refunded' | 'disputed';
  payment_method?: string;
  payment_reference?: string;
  terms_conditions?: string;
  release_conditions: Record<string, any>;
  funded_at?: string;
  released_at?: string;
  dispute_raised_at?: string;
  dispute_reason?: string;
  admin_notes?: string;
  auto_release_date?: string;
  created_at: string;
  updated_at: string;
  payer?: any; // Will include user profile
  payee?: any; // Will include user profile
}

interface EscrowEvent {
  id: string;
  escrow_id: string;
  event_type: 'created' | 'funded' | 'payer_confirmed' | 'payee_confirmed' | 'released' | 'disputed' | 'refunded';
  actor_id?: string;
  event_description: string;
  metadata: Record<string, any>;
  created_at: string;
}

interface CreateEscrowParams {
  payee_id: string;
  property_id?: string;
  service_booking_id?: string;
  order_id?: string;
  escrow_type: EscrowTransaction['escrow_type'];
  amount: number;
  terms_conditions: string;
  payment_method: string;
  auto_release_days?: number;
}

export function useEscrow() {
  const [transactions, setTransactions] = useState<EscrowTransaction[]>([]);
  const [events, setEvents] = useState<Record<string, EscrowEvent[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('escrow_transactions')
        .select(`
          *,
          payer:payer_id (
            id,
            email,
            raw_user_meta_data
          ),
          payee:payee_id (
            id,
            email,
            raw_user_meta_data
          )
        `)
        .or(`payer_id.eq.${user.id},payee_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setTransactions((data as EscrowTransaction[]) || []);

      // Load events for each transaction
      if (data && data.length > 0) {
        await loadEvents(data.map(t => t.id));
      }

    } catch (err) {
      console.error('Error loading escrow transactions:', err);
      setError(err instanceof Error ? err.message : 'Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const loadEvents = async (transactionIds: string[]) => {
    try {
      const { data, error } = await supabase
        .from('escrow_events')
        .select('*')
        .in('escrow_id', transactionIds)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const eventsByTransaction: Record<string, EscrowEvent[]> = {};
      data?.forEach(event => {
        if (!eventsByTransaction[event.escrow_id]) {
          eventsByTransaction[event.escrow_id] = [];
        }
        eventsByTransaction[event.escrow_id].push(event as EscrowEvent);
      });

      setEvents(eventsByTransaction);
    } catch (err) {
      console.error('Error loading escrow events:', err);
    }
  };

  const createEscrowTransaction = async (params: CreateEscrowParams) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user logged in');

      // Calculate auto release date if specified
      const autoReleaseDate = params.auto_release_days 
        ? new Date(Date.now() + params.auto_release_days * 24 * 60 * 60 * 1000).toISOString()
        : null;

      const { data, error } = await supabase
        .from('escrow_transactions')
        .insert({
          payer_id: user.id,
          payee_id: params.payee_id,
          property_id: params.property_id,
          service_booking_id: params.service_booking_id,
          order_id: params.order_id,
          escrow_type: params.escrow_type,
          amount: params.amount,
          terms_conditions: params.terms_conditions,
          payment_method: params.payment_method,
          auto_release_date: autoReleaseDate,
          release_conditions: {
            requires_payer_confirmation: true,
            requires_payee_confirmation: true,
            auto_release_enabled: !!params.auto_release_days
          }
        })
        .select()
        .single();

      if (error) throw error;

      // Create initial event
      await createEvent(data.id, 'created', user.id, 'Escrow transaction created');

      await loadTransactions();

      return { success: true, data };
    } catch (err) {
      console.error('Error creating escrow transaction:', err);
      setError(err instanceof Error ? err.message : 'Failed to create escrow transaction');
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    }
  };

  const fundEscrow = async (transactionId: string, paymentReference: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user logged in');

      const { data, error } = await supabase
        .from('escrow_transactions')
        .update({
          status: 'funded',
          payment_reference: paymentReference,
          funded_at: new Date().toISOString()
        })
        .eq('id', transactionId)
        .eq('payer_id', user.id)
        .select()
        .single();

      if (error) throw error;

      await createEvent(transactionId, 'funded', user.id, 'Escrow transaction funded successfully');
      await loadTransactions();

      return { success: true, data };
    } catch (err) {
      console.error('Error funding escrow:', err);
      setError(err instanceof Error ? err.message : 'Failed to fund escrow');
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    }
  };

  const confirmTransaction = async (transactionId: string, role: 'payer' | 'payee') => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user logged in');

      // Get current transaction
      const { data: transaction, error: fetchError } = await supabase
        .from('escrow_transactions')
        .select('*')
        .eq('id', transactionId)
        .single();

      if (fetchError) throw fetchError;

      // Check if user is authorized
      const isAuthorized = role === 'payer' ? transaction.payer_id === user.id : transaction.payee_id === user.id;
      if (!isAuthorized) throw new Error('Not authorized to confirm this transaction');

      // Create confirmation event
      const eventType = role === 'payer' ? 'payer_confirmed' : 'payee_confirmed';
      await createEvent(transactionId, eventType, user.id, `${role} confirmed the transaction`);

      // Check if both parties have confirmed
      const currentEvents = events[transactionId] || [];
      const payerConfirmed = currentEvents.some(e => e.event_type === 'payer_confirmed') || role === 'payer';
      const payeeConfirmed = currentEvents.some(e => e.event_type === 'payee_confirmed') || role === 'payee';

      // If both confirmed, release the funds
      if (payerConfirmed && payeeConfirmed) {
        await releaseEscrow(transactionId);
      }

      return { success: true };
    } catch (err) {
      console.error('Error confirming transaction:', err);
      setError(err instanceof Error ? err.message : 'Failed to confirm transaction');
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    }
  };

  const releaseEscrow = async (transactionId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user logged in');

      const { data, error } = await supabase
        .from('escrow_transactions')
        .update({
          status: 'released',
          released_at: new Date().toISOString()
        })
        .eq('id', transactionId)
        .select()
        .single();

      if (error) throw error;

      await createEvent(transactionId, 'released', user.id, 'Funds released to payee');
      await loadTransactions();

      return { success: true, data };
    } catch (err) {
      console.error('Error releasing escrow:', err);
      setError(err instanceof Error ? err.message : 'Failed to release escrow');
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    }
  };

  const disputeTransaction = async (transactionId: string, reason: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user logged in');

      const { data, error } = await supabase
        .from('escrow_transactions')
        .update({
          status: 'disputed',
          dispute_raised_at: new Date().toISOString(),
          dispute_reason: reason
        })
        .eq('id', transactionId)
        .select()
        .single();

      if (error) throw error;

      await createEvent(transactionId, 'disputed', user.id, `Dispute raised: ${reason}`);
      await loadTransactions();

      return { success: true, data };
    } catch (err) {
      console.error('Error disputing transaction:', err);
      setError(err instanceof Error ? err.message : 'Failed to dispute transaction');
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    }
  };

  const refundTransaction = async (transactionId: string, adminNotes?: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user logged in');

      const { data, error } = await supabase
        .from('escrow_transactions')
        .update({
          status: 'refunded',
          admin_notes: adminNotes
        })
        .eq('id', transactionId)
        .select()
        .single();

      if (error) throw error;

      await createEvent(transactionId, 'refunded', user.id, 'Transaction refunded to payer');
      await loadTransactions();

      return { success: true, data };
    } catch (err) {
      console.error('Error refunding transaction:', err);
      setError(err instanceof Error ? err.message : 'Failed to refund transaction');
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    }
  };

  const createEvent = async (escrowId: string, eventType: EscrowEvent['event_type'], actorId: string, description: string, metadata?: Record<string, any>) => {
    try {
      const { error } = await supabase
        .from('escrow_events')
        .insert({
          escrow_id: escrowId,
          event_type: eventType,
          actor_id: actorId,
          event_description: description,
          metadata: metadata || {}
        });

      if (error) throw error;
    } catch (err) {
      console.error('Error creating escrow event:', err);
    }
  };

  const getTransactionById = (id: string) => {
    return transactions.find(t => t.id === id);
  };

  const getTransactionsByStatus = (status: EscrowTransaction['status']) => {
    return transactions.filter(t => t.status === status);
  };

  const getTransactionEvents = (transactionId: string) => {
    return events[transactionId] || [];
  };

  return {
    transactions,
    loading,
    error,
    createEscrowTransaction,
    fundEscrow,
    confirmTransaction,
    releaseEscrow,
    disputeTransaction,
    refundTransaction,
    getTransactionById,
    getTransactionsByStatus,
    getTransactionEvents,
    clearError: () => setError(null),
    refreshTransactions: loadTransactions
  };
}