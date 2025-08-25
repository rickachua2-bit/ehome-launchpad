import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export type LeadStage = 'new' | 'contacted' | 'inspection_scheduled' | 'negotiation' | 'closed' | 'lost';
export type LeadPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface CRMLead {
  id: string;
  agent_id: string;
  name: string;
  email?: string;
  phone?: string;
  budget_min?: number;
  budget_max?: number;
  location_preference?: string;
  property_type?: string;
  stage: LeadStage;
  priority: LeadPriority;
  source?: string;
  notes?: string;
  tags: string[];
  assigned_to?: string;
  stage_changed_at: string;
  next_followup_date?: string;
  created_at: string;
  updated_at: string;
}

export interface CRMTask {
  id: string;
  lead_id: string;
  agent_id: string;
  title: string;
  description?: string;
  due_date?: string;
  completed: boolean;
  completed_at?: string;
  priority: LeadPriority;
  task_type: string;
  created_at: string;
  updated_at: string;
}

export interface CRMActivity {
  id: string;
  lead_id: string;
  agent_id: string;
  activity_type: string;
  title: string;
  description?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface CRMAnalytics {
  totalLeads: number;
  newLeadsThisMonth: number;
  conversionRate: number;
  upcomingInspections: number;
  pipelineBreakdown: Record<LeadStage, number>;
  topSources: Array<{ source: string; count: number }>;
}

export const useCRM = () => {
  const [leads, setLeads] = useState<CRMLead[]>([]);
  const [tasks, setTasks] = useState<CRMTask[]>([]);
  const [activities, setActivities] = useState<CRMActivity[]>([]);
  const [analytics, setAnalytics] = useState<CRMAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadLeads();
    loadTasks();
    loadAnalytics();
  }, []);

  const loadLeads = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('crm_leads')
        .select('*')
        .eq('agent_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setLeads(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load leads');
      toast({
        title: "Error",
        description: "Failed to load leads",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadTasks = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('crm_tasks')
        .select('*')
        .eq('agent_id', user.id)
        .order('due_date', { ascending: true });

      if (error) throw error;
      setTasks(data || []);
    } catch (err) {
      console.error('Error loading tasks:', err);
    }
  };

  const loadAnalytics = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get leads for analytics
      const { data: leadsData } = await supabase
        .from('crm_leads')
        .select('stage, source, created_at')
        .eq('agent_id', user.id);

      if (leadsData) {
        const totalLeads = leadsData.length;
        const thisMonth = new Date();
        thisMonth.setDate(1);
        thisMonth.setHours(0, 0, 0, 0);

        const newLeadsThisMonth = leadsData.filter(
          lead => new Date(lead.created_at) >= thisMonth
        ).length;

        const closedLeads = leadsData.filter(lead => lead.stage === 'closed').length;
        const conversionRate = totalLeads > 0 ? (closedLeads / totalLeads) * 100 : 0;

        const pipelineBreakdown = leadsData.reduce((acc, lead) => {
          acc[lead.stage] = (acc[lead.stage] || 0) + 1;
          return acc;
        }, {} as Record<LeadStage, number>);

        const sourceMap = leadsData.reduce((acc, lead) => {
          const source = lead.source || 'Unknown';
          acc[source] = (acc[source] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

        const topSources = Object.entries(sourceMap)
          .map(([source, count]) => ({ source, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);

        setAnalytics({
          totalLeads,
          newLeadsThisMonth,
          conversionRate,
          upcomingInspections: pipelineBreakdown.inspection_scheduled || 0,
          pipelineBreakdown,
          topSources,
        });
      }
    } catch (err) {
      console.error('Error loading analytics:', err);
    }
  };

  const createLead = async (leadData: Omit<CRMLead, 'id' | 'agent_id' | 'created_at' | 'updated_at' | 'stage_changed_at'>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('crm_leads')
        .insert({
          ...leadData,
          agent_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      await createActivity(data.id, 'lead_created', 'Lead Created', `New lead ${leadData.name} added to pipeline`);
      
      toast({
        title: "Success",
        description: "Lead created successfully",
      });

      await loadLeads();
      await loadAnalytics();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create lead';
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      throw err;
    }
  };

  const updateLead = async (leadId: string, updates: Partial<CRMLead>) => {
    try {
      const { data, error } = await supabase
        .from('crm_leads')
        .update(updates)
        .eq('id', leadId)
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Lead updated successfully",
      });

      await loadLeads();
      await loadAnalytics();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update lead';
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      throw err;
    }
  };

  const updateLeadStage = async (leadId: string, newStage: LeadStage) => {
    try {
      const { data, error } = await supabase
        .from('crm_leads')
        .update({ stage: newStage })
        .eq('id', leadId)
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: `Lead moved to ${newStage.replace('_', ' ')}`,
      });

      await loadLeads();
      await loadAnalytics();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update lead stage';
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      throw err;
    }
  };

  const deleteLead = async (leadId: string) => {
    try {
      const { error } = await supabase
        .from('crm_leads')
        .delete()
        .eq('id', leadId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Lead deleted successfully",
      });

      await loadLeads();
      await loadAnalytics();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete lead';
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      throw err;
    }
  };

  const createTask = async (taskData: Omit<CRMTask, 'id' | 'agent_id' | 'created_at' | 'updated_at' | 'completed' | 'completed_at'>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('crm_tasks')
        .insert({
          ...taskData,
          agent_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Task created successfully",
      });

      await loadTasks();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create task';
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      throw err;
    }
  };

  const updateTask = async (taskId: string, updates: Partial<CRMTask>) => {
    try {
      const { data, error } = await supabase
        .from('crm_tasks')
        .update(updates)
        .eq('id', taskId)
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Task updated successfully",
      });

      await loadTasks();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update task';
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      throw err;
    }
  };

  const createActivity = async (leadId: string, activityType: string, title: string, description?: string, metadata?: Record<string, any>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase
        .from('crm_activities')
        .insert({
          lead_id: leadId,
          agent_id: user.id,
          activity_type: activityType,
          title,
          description,
          metadata: metadata || {},
        });
    } catch (err) {
      console.error('Error creating activity:', err);
    }
  };

  const getLeadsByStage = (stage: LeadStage) => {
    return leads.filter(lead => lead.stage === stage);
  };

  const getUpcomingTasks = () => {
    const today = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    return tasks.filter(task => 
      !task.completed && 
      task.due_date && 
      new Date(task.due_date) >= today && 
      new Date(task.due_date) <= nextWeek
    );
  };

  const getOverdueTasks = () => {
    const today = new Date();
    return tasks.filter(task => 
      !task.completed && 
      task.due_date && 
      new Date(task.due_date) < today
    );
  };

  return {
    leads,
    tasks,
    activities,
    analytics,
    loading,
    error,
    createLead,
    updateLead,
    updateLeadStage,
    deleteLead,
    createTask,
    updateTask,
    createActivity,
    getLeadsByStage,
    getUpcomingTasks,
    getOverdueTasks,
    refreshData: () => {
      loadLeads();
      loadTasks();
      loadAnalytics();
    },
    clearError: () => setError(null),
  };
};