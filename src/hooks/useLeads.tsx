import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';
import { toast } from 'sonner';

export interface Lead {
  id: string;
  agent_id: string;
  name: string;
  email?: string;
  phone?: string;
  property_id?: string;
  property_of_interest?: string;
  property_type?: string;
  budget_min: number;
  budget_max: number;
  budget?: number;
  current_stage_id: string;
  priority: 'low' | 'medium' | 'high';
  source: 'manual' | 'website_inquiry' | 'inspection_booking' | 'phone_call' | 'referral' | 'social_media';
  notes?: string;
  tags: string[];
  next_follow_up_date?: string;
  last_contact_date?: string;
  conversion_probability: number;
  estimated_value: number;
  created_at: string;
  updated_at: string;
  // Referral fields
  referrer_id?: string;
  received_from?: string;
  is_shared?: boolean;
  shared_at?: string;
  // Commission escrow fields
  has_referral_commission?: boolean;
  commission_escrow_id?: string;
  deal_amount?: number;
  deal_closed_at?: string;
  commission_status?: 'none' | 'pending' | 'in_escrow' | 'paid' | 'disputed';
  stage?: {
    name: string;
    color: string;
  };
}

export interface LeadPipelineStage {
  id: string;
  name: string;
  display_order: number;
  color: string;
  is_active: boolean;
}

export interface LeadActivity {
  id: string;
  lead_id: string;
  agent_id: string;
  activity_type: 'call' | 'email' | 'meeting' | 'note' | 'task' | 'whatsapp' | 'property_viewing' | 'status_change';
  title: string;
  description?: string;
  scheduled_for?: string;
  completed_at?: string;
  reminder_at?: string;
  is_completed: boolean;
  metadata: Record<string, any>;
  created_at: string;
}

// Additional interfaces for referral system
interface SharedLead {
  id: string;
  lead_id: string;
  shared_by: string;
  shared_at: string;
  is_claimed: boolean;
  claimed_by?: string;
  claimed_at?: string;
}

interface ReferralCommission {
  id: string;
  lead_id: string;
  referrer_id: string;
  assignee_id: string;
  commission_amount: number;
  status: 'pending' | 'paid' | 'disputed';
  created_at: string;
}

// Commission escrow interfaces
interface CommissionEscrow {
  id: string;
  lead_id: string;
  referrer_id: string;
  assignee_id: string;
  deal_amount: number;
  commission_type: 'percentage' | 'fixed';
  commission_value: number;
  commission_amount: number;
  escrow_status: 'pending' | 'held' | 'released' | 'disputed' | 'cancelled';
  deal_confirmed_by_referrer: boolean;
  deal_confirmed_by_assignee: boolean;
  release_date?: string;
  created_at: string;
}

interface CommissionSettings {
  id: string;
  min_commission_percentage: number;
  max_commission_percentage: number;
  default_commission_percentage: number;
  escrow_hold_days: number;
  auto_release_enabled: boolean;
}

export const useLeads = () => {
  const { user } = useCustomAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stages, setStages] = useState<LeadPipelineStage[]>([]);
  const [activities, setActivities] = useState<LeadActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [sharedLeads, setSharedLeads] = useState<SharedLead[]>([]);
  const [referralCommissions, setReferralCommissions] = useState<ReferralCommission[]>([]);
  const [commissionEscrows, setCommissionEscrows] = useState<CommissionEscrow[]>([]);
  const [commissionSettings, setCommissionSettings] = useState<CommissionSettings | null>(null);

  useEffect(() => {
    fetchStages();
    fetchCommissionSettings();
  }, []);

  useEffect(() => {
    if (user?.id) {
      fetchLeads();
      fetchSharedLeads();
      fetchReferralCommissions();
      fetchCommissionEscrows();
    }
  }, [user?.id]);

  // Fetch pipeline stages
  const fetchStages = async () => {
    try {
      // Temporary mock data until migration is complete
      const mockStages = [
        { id: '1', name: 'New', display_order: 1, color: '#3B82F6', is_active: true },
        { id: '2', name: 'Contacted', display_order: 2, color: '#F59E0B', is_active: true },
        { id: '3', name: 'Negotiating', display_order: 3, color: '#8B5CF6', is_active: true },
        { id: '4', name: 'Closed Won', display_order: 4, color: '#10B981', is_active: true },
        { id: '5', name: 'Closed Lost', display_order: 5, color: '#EF4444', is_active: true }
      ];
      setStages(mockStages);
    } catch (error) {
      console.error('Error fetching stages:', error);
      toast.error('Failed to load pipeline stages');
    }
  };

  // Fetch shared leads
  const fetchSharedLeads = async () => {
    // Implementation placeholder for shared leads
    console.log('Fetching shared leads...');
  };

  // Fetch referral commissions
  const fetchReferralCommissions = async () => {
    // Implementation placeholder for referral commissions
    console.log('Fetching referral commissions...');
  };

  // Fetch commission escrows
  const fetchCommissionEscrows = async () => {
    // Implementation placeholder for commission escrows
    console.log('Fetching commission escrows...');
  };

  // Fetch commission settings
  const fetchCommissionSettings = async () => {
    // Implementation placeholder for commission settings
    console.log('Fetching commission settings...');
  };

  // Create commission escrow
  const createCommissionEscrow = async (escrowData: any) => {
    // Implementation placeholder
    console.log('Creating commission escrow...', escrowData);
    return null;
  };

  // Confirm commission deal
  const confirmCommissionDeal = async (escrowId: string) => {
    // Implementation placeholder
    console.log('Confirming commission deal...', escrowId);
    return null;
  };

  // Release commission escrow
  const releaseCommissionEscrow = async (escrowId: string) => {
    // Implementation placeholder
    console.log('Releasing commission escrow...', escrowId);
    return null;
  };

  // Fetch leads
  const fetchLeads = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const { data, error } = await (supabase as any)
        .from('leads' as any)
        .select(`
          *,
          stage:lead_pipeline_stages(name, color)
        `)
        .eq('agent_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setLeads((data as unknown as Lead[]) || []);
    } catch (error) {
      console.error('Error fetching leads:', error);
      toast.error('Failed to load leads');
    } finally {
      setLoading(false);
    }
  };

  // Fetch activities for a lead
  const fetchActivities = async (leadId: string) => {
    try {
      const { data, error } = await (supabase as any)
        .from('lead_activities' as any)
        .select('*')
        .eq('lead_id', leadId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setActivities((data as unknown as LeadActivity[]) || []);
    } catch (error) {
      console.error('Error fetching activities:', error);
      toast.error('Failed to load activities');
    }
  };

  // Create lead
  const createLead = async (leadData: Partial<Lead>) => {
    if (!user?.id) return null;

    try {
      const { data, error } = await (supabase as any)
        .from('leads' as any)
        .insert({
          ...leadData,
          agent_id: user.id,
          conversion_probability: leadData.conversion_probability || 50,
          estimated_value: leadData.estimated_value || 0,
          budget_min: leadData.budget_min || 0,
          budget_max: leadData.budget_max || 0,
          tags: leadData.tags || [],
          priority: leadData.priority || 'medium',
          source: leadData.source || 'manual'
        })
        .select(`
          *,
          stage:lead_pipeline_stages(name, color)
        `)
        .single();

      if (error) throw error;
      
      setLeads(prev => [ (data as unknown as Lead), ...prev]);
      toast.success('Lead created successfully');
      return data as unknown as Lead;
    } catch (error) {
      console.error('Error creating lead:', error);
      toast.error('Failed to create lead');
      return null;
    }
  };

  // Update lead
  const updateLead = async (leadId: string, updates: Partial<Lead>) => {
    try {
      const { data, error } = await (supabase as any)
        .from('leads' as any)
        .update(updates)
        .eq('id', leadId)
        .select(`
          *,
          stage:lead_pipeline_stages(name, color)
        `)
        .single();

      if (error) throw error;

      setLeads(prev => prev.map(lead => lead.id === leadId ? (data as unknown as Lead) : lead));
      toast.success('Lead updated successfully');
      return data as unknown as Lead;
    } catch (error) {
      console.error('Error updating lead:', error);
      toast.error('Failed to update lead');
      return null;
    }
  };

  // Delete lead
  const deleteLead = async (leadId: string) => {
    try {
      const { error } = await (supabase as any)
        .from('leads' as any)
        .delete()
        .eq('id', leadId);

      if (error) throw error;

      setLeads(prev => prev.filter(lead => lead.id !== leadId));
      toast.success('Lead deleted successfully');
      return true;
    } catch (error) {
      console.error('Error deleting lead:', error);
      toast.error('Failed to delete lead');
      return false;
    }
  };

  // Add activity
  const addActivity = async (activityData: Partial<LeadActivity>) => {
    if (!user?.id) return null;

    try {
      const { data, error } = await (supabase as any)
        .from('lead_activities' as any)
        .insert({
          ...activityData,
          agent_id: user.id,
          metadata: activityData.metadata || {},
          is_completed: activityData.is_completed || false
        })
        .select()
        .single();

      if (error) throw error;

      setActivities(prev => [ (data as unknown as LeadActivity), ...prev]);
      toast.success('Activity added successfully');
      return data as unknown as LeadActivity;
    } catch (error) {
      console.error('Error adding activity:', error);
      toast.error('Failed to add activity');
      return null;
    }
  };

  // Get leads statistics
  const getLeadsStats = () => {
    const totalLeads = leads.length;
    const closedWonLeads = leads.filter(lead => 
      stages.find(stage => stage.id === lead.current_stage_id)?.name === 'Closed Won'
    ).length;
    const conversionRate = totalLeads > 0 ? (closedWonLeads / totalLeads) * 100 : 0;
    const pipelineValue = leads.reduce((total, lead) => total + lead.estimated_value, 0);
    
    const leadsPerStage = stages.map(stage => ({
      stage: stage.name,
      count: leads.filter(lead => lead.current_stage_id === stage.id).length,
      color: stage.color
    }));

    return {
      totalLeads,
      conversionRate: Math.round(conversionRate * 10) / 10,
      pipelineValue,
      leadsPerStage,
      followUpsDue: leads.filter(lead => 
        lead.next_follow_up_date && new Date(lead.next_follow_up_date) <= new Date()
      ).length
    };
  };

  useEffect(() => {
    if (user?.id) {
      fetchLeads();
    }
  }, [user?.id]);

  return {
    leads,
    stages,
    activities,
    loading,
    createLead,
    updateLead,
    deleteLead,
    fetchActivities,
    addActivity,
    getLeadsStats: getLeadsStats(),
    refetch: fetchLeads,
    createCommissionEscrow,
    confirmCommissionDeal,
    releaseCommissionEscrow,
    commissionEscrows,
    commissionSettings,
    refreshTransactions: fetchLeads
  };
};