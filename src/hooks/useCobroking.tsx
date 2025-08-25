import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';
import { toast } from 'sonner';

export interface CobrokingDeal {
  id: string;
  lead_id?: string;
  property_id?: string;
  initiating_agent_id: string;
  deal_title: string;
  deal_description?: string;
  total_commission_amount: number;
  deal_value?: number;
  deal_status: 'draft' | 'active' | 'pending_closure' | 'partially_closed' | 'closed' | 'cancelled' | 'disputed';
  escrow_status: 'pending' | 'funded' | 'partially_released' | 'fully_released' | 'disputed' | 'cancelled';
  escrow_transaction_id?: string;
  deal_closed_at?: string;
  commission_collected_at?: string;
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
  participants?: CobrokingParticipant[];
  escrow_transactions?: CobrokingEscrowTransaction[];
  activity_log?: CobrokingActivity[];
  disputes?: CobrokingDispute[];
}

export interface CobrokingParticipant {
  id: string;
  deal_id: string;
  agent_id: string;
  agent_name: string;
  agent_email: string;
  commission_percentage: number;
  commission_amount: number;
  role_type: 'initiator' | 'collaborator' | 'referrer';
  participation_status: 'invited' | 'accepted' | 'declined' | 'active' | 'completed';
  invited_at: string;
  accepted_at?: string;
  payout_status: 'pending' | 'paid' | 'disputed';
  payout_amount: number;
  payout_date?: string;
  wallet_transaction_id?: string;
  created_at: string;
  updated_at: string;
}

export interface CobrokingEscrowTransaction {
  id: string;
  deal_id: string;
  escrow_type: 'commission_collection' | 'partial_payout' | 'full_payout' | 'dispute_hold' | 'refund';
  transaction_amount: number;
  transaction_status: 'pending' | 'completed' | 'failed' | 'cancelled';
  payment_reference?: string;
  payment_provider: string;
  processed_by_user_id?: string;
  processing_fee: number;
  metadata: Record<string, any>;
  scheduled_release_date?: string;
  actual_release_date?: string;
  created_at: string;
  updated_at: string;
}

export interface CobrokingActivity {
  id: string;
  deal_id: string;
  agent_id: string;
  activity_type: 'deal_created' | 'participant_added' | 'participant_accepted' | 'participant_declined' | 'commission_updated' | 'deal_activated' | 'escrow_funded' | 'deal_closed' | 'payout_released' | 'dispute_raised' | 'dispute_resolved' | 'deal_cancelled';
  activity_title: string;
  activity_description?: string;
  metadata: Record<string, any>;
  created_at: string;
}

export interface CobrokingDispute {
  id: string;
  deal_id: string;
  initiated_by_agent_id: string;
  dispute_type: 'commission_split' | 'contribution_level' | 'deal_ownership' | 'payout_timing' | 'other';
  dispute_title: string;
  dispute_description: string;
  disputed_commission_amount?: number;
  proposed_resolution?: string;
  current_status: 'open' | 'under_review' | 'resolved' | 'escalated' | 'closed';
  priority_level: 'low' | 'medium' | 'high' | 'urgent';
  assigned_admin_id?: string;
  admin_notes?: string;
  resolution_details?: string;
  resolution_date?: string;
  created_at: string;
  updated_at: string;
}

export interface CobrokingSettings {
  id: string;
  min_commission_percentage: number;
  max_participants_per_deal: number;
  escrow_hold_days: number;
  auto_payout_enabled: boolean;
  dispute_resolution_sla_hours: number;
  platform_fee_percentage: number;
  minimum_deal_value: number;
  created_at: string;
  updated_at: string;
}

export const useCobroking = () => {
  const { user } = useCustomAuth();
  const [deals, setDeals] = useState<CobrokingDeal[]>([]);
  const [settings, setSettings] = useState<CobrokingSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    if (user?.id) {
      fetchDeals();
    }
  }, [user?.id]);

  // Fetch co-broking settings
  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('co_broking_settings')
        .select('*')
        .limit(1)
        .single();

      if (error) throw error;
      setSettings(data);
    } catch (error) {
      console.error('Error fetching co-broking settings:', error);
      toast.error('Failed to load co-broking settings');
    }
  };

  // Fetch deals for current user
  const fetchDeals = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('co_broking_deals')
        .select(`
          *,
          participants:co_broking_participants(*),
          escrow_transactions:co_broking_escrow_transactions(*),
          activity_log:co_broking_activity_log(*),
          disputes:co_broking_disputes(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDeals((data as CobrokingDeal[]) || []);
    } catch (error) {
      console.error('Error fetching co-broking deals:', error);
      toast.error('Failed to load co-broking deals');
    } finally {
      setLoading(false);
    }
  };

  // Create a new co-broking deal
  const createDeal = async (dealData: {
    lead_id?: string;
    property_id?: string;
    deal_title: string;
    deal_description?: string;
    total_commission_amount: number;
    deal_value?: number;
    participants: Array<{
      agent_id: string;
      agent_name: string;
      agent_email: string;
      commission_percentage: number;
      role_type: 'initiator' | 'collaborator' | 'referrer';
    }>;
  }) => {
    if (!user?.id) return null;

    try {
      // Create the deal
      const { data: deal, error: dealError } = await supabase
        .from('co_broking_deals')
        .insert({
          lead_id: dealData.lead_id,
          property_id: dealData.property_id,
          initiating_agent_id: user.id,
          deal_title: dealData.deal_title,
          deal_description: dealData.deal_description,
          total_commission_amount: dealData.total_commission_amount,
          deal_value: dealData.deal_value,
          deal_status: 'draft',
          escrow_status: 'pending',
          metadata: {}
        })
        .select()
        .single();

      if (dealError) throw dealError;

      // Add participants
      const participantsData = dealData.participants.map(participant => ({
        deal_id: deal.id,
        agent_id: participant.agent_id,
        agent_name: participant.agent_name,
        agent_email: participant.agent_email,
        commission_percentage: participant.commission_percentage,
        commission_amount: (dealData.total_commission_amount * participant.commission_percentage) / 100,
        role_type: participant.role_type,
        participation_status: participant.agent_id === user.id ? 'active' : 'invited'
      }));

      const { error: participantsError } = await supabase
        .from('co_broking_participants')
        .insert(participantsData);

      if (participantsError) throw participantsError;

      // Create activity log entry
      await supabase.rpc('create_co_broking_activity', {
        p_deal_id: deal.id,
        p_agent_id: user.id,
        p_activity_type: 'deal_created',
        p_title: 'Co-Broking Deal Created',
        p_description: `Created co-broking deal: ${dealData.deal_title}`,
        p_metadata: { participants_count: dealData.participants.length }
      });

      toast.success('Co-broking deal created successfully');
      await fetchDeals();
      return deal;
    } catch (error) {
      console.error('Error creating co-broking deal:', error);
      toast.error('Failed to create co-broking deal');
      return null;
    }
  };

  // Update deal status
  const updateDealStatus = async (dealId: string, status: CobrokingDeal['deal_status']) => {
    try {
      const { error } = await supabase
        .from('co_broking_deals')
        .update({ deal_status: status, updated_at: new Date().toISOString() })
        .eq('id', dealId);

      if (error) throw error;

      // Create activity log
      await supabase.rpc('create_co_broking_activity', {
        p_deal_id: dealId,
        p_agent_id: user?.id,
        p_activity_type: 'deal_activated',
        p_title: `Deal Status Updated`,
        p_description: `Deal status changed to ${status}`,
        p_metadata: { new_status: status }
      });

      toast.success('Deal status updated successfully');
      await fetchDeals();
      return true;
    } catch (error) {
      console.error('Error updating deal status:', error);
      toast.error('Failed to update deal status');
      return false;
    }
  };

  // Accept participation in a deal
  const acceptParticipation = async (dealId: string) => {
    if (!user?.id) return false;

    try {
      const { error } = await supabase
        .from('co_broking_participants')
        .update({
          participation_status: 'accepted',
          accepted_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('deal_id', dealId)
        .eq('agent_id', user.id);

      if (error) throw error;

      // Create activity log
      await supabase.rpc('create_co_broking_activity', {
        p_deal_id: dealId,
        p_agent_id: user.id,
        p_activity_type: 'participant_accepted',
        p_title: 'Participation Accepted',
        p_description: 'Agent accepted participation in co-broking deal',
        p_metadata: {}
      });

      toast.success('Participation accepted successfully');
      await fetchDeals();
      return true;
    } catch (error) {
      console.error('Error accepting participation:', error);
      toast.error('Failed to accept participation');
      return false;
    }
  };

  // Decline participation in a deal
  const declineParticipation = async (dealId: string) => {
    if (!user?.id) return false;

    try {
      const { error } = await supabase
        .from('co_broking_participants')
        .update({
          participation_status: 'declined',
          updated_at: new Date().toISOString()
        })
        .eq('deal_id', dealId)
        .eq('agent_id', user.id);

      if (error) throw error;

      // Create activity log
      await supabase.rpc('create_co_broking_activity', {
        p_deal_id: dealId,
        p_agent_id: user.id,
        p_activity_type: 'participant_declined',
        p_title: 'Participation Declined',
        p_description: 'Agent declined participation in co-broking deal',
        p_metadata: {}
      });

      toast.success('Participation declined');
      await fetchDeals();
      return true;
    } catch (error) {
      console.error('Error declining participation:', error);
      toast.error('Failed to decline participation');
      return false;
    }
  };

  // Create a dispute
  const createDispute = async (disputeData: {
    deal_id: string;
    dispute_type: CobrokingDispute['dispute_type'];
    dispute_title: string;
    dispute_description: string;
    disputed_commission_amount?: number;
    proposed_resolution?: string;
  }) => {
    if (!user?.id) return null;

    try {
      const { data, error } = await supabase
        .from('co_broking_disputes')
        .insert({
          deal_id: disputeData.deal_id,
          initiated_by_agent_id: user.id,
          dispute_type: disputeData.dispute_type,
          dispute_title: disputeData.dispute_title,
          dispute_description: disputeData.dispute_description,
          disputed_commission_amount: disputeData.disputed_commission_amount,
          proposed_resolution: disputeData.proposed_resolution,
          current_status: 'open',
          priority_level: 'medium'
        })
        .select()
        .single();

      if (error) throw error;

      // Update deal status to disputed
      await supabase
        .from('co_broking_deals')
        .update({ deal_status: 'disputed' })
        .eq('id', disputeData.deal_id);

      // Create activity log
      await supabase.rpc('create_co_broking_activity', {
        p_deal_id: disputeData.deal_id,
        p_agent_id: user.id,
        p_activity_type: 'dispute_raised',
        p_title: 'Dispute Raised',
        p_description: `Dispute created: ${disputeData.dispute_title}`,
        p_metadata: { dispute_type: disputeData.dispute_type }
      });

      toast.success('Dispute created successfully');
      await fetchDeals();
      return data;
    } catch (error) {
      console.error('Error creating dispute:', error);
      toast.error('Failed to create dispute');
      return null;
    }
  };

  // Get analytics data
  const getAnalytics = () => {
    if (!deals || deals.length === 0) {
      return {
        totalDeals: 0,
        activeDeals: 0,
        closedDeals: 0,
        totalCommissionEarned: 0,
        commissionsInEscrow: 0,
        disputedDeals: 0,
        collaborationRate: 0,
        avgDealValue: 0
      };
    }

    const totalDeals = deals.length;
    const activeDeals = deals.filter(deal => deal.deal_status === 'active').length;
    const closedDeals = deals.filter(deal => deal.deal_status === 'closed').length;
    const disputedDeals = deals.filter(deal => deal.deal_status === 'disputed').length;
    
    const myParticipations = deals.flatMap(deal => 
      deal.participants?.filter(p => p.agent_id === user?.id) || []
    );

    const totalCommissionEarned = myParticipations
      .filter(p => p.payout_status === 'paid')
      .reduce((sum, p) => sum + p.payout_amount, 0);

    const commissionsInEscrow = myParticipations
      .filter(p => p.payout_status === 'pending')
      .reduce((sum, p) => sum + p.commission_amount, 0);

    const collaborationRate = totalDeals > 0 ? (closedDeals / totalDeals) * 100 : 0;
    const avgDealValue = deals.reduce((sum, deal) => sum + (deal.deal_value || 0), 0) / totalDeals;

    return {
      totalDeals,
      activeDeals,
      closedDeals,
      totalCommissionEarned,
      commissionsInEscrow,
      disputedDeals,
      collaborationRate: Math.round(collaborationRate * 10) / 10,
      avgDealValue: Math.round(avgDealValue)
    };
  };

  return {
    deals,
    settings,
    loading,
    createDeal,
    updateDealStatus,
    acceptParticipation,
    declineParticipation,
    createDispute,
    getAnalytics: getAnalytics(),
    refetch: fetchDeals
  };
};