import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';

export interface AgentTrustRating {
  id: string;
  agent_id: string;
  trust_score: number;
  total_properties: number;
  timely_updates: number;
  late_updates: number;
  missed_updates: number;
  user_reports_resolved: number;
  user_reports_valid: number;
  badge_level: 'new' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'trusted';
  badge_earned_at?: string;
  last_calculated_at: string;
  created_at: string;
  updated_at: string;
}

export interface AgentStatusReminder {
  id: string;
  agent_id: string;
  property_id: string;
  inspection_booking_id?: string;
  reminder_type: 'post_inspection' | 'weekly_check' | 'flagged_property';
  status: 'pending' | 'completed' | 'dismissed' | 'escalated';
  due_date: string;
  completed_at?: string;
  escalation_count: number;
  created_at: string;
  updated_at: string;
}

export const useAgentTrust = () => {
  const { user } = useCustomAuth();
  const [trustRating, setTrustRating] = useState<AgentTrustRating | null>(null);
  const [reminders, setReminders] = useState<AgentStatusReminder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch agent's trust rating
  const fetchTrustRating = async (agentId?: string) => {
    const targetId = agentId || user?.id;
    if (!targetId) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('agent_trust_ratings')
        .select('*')
        .eq('agent_id', targetId)
        .single();

      if (error && error.code === 'PGRST116') {
        // No rating exists yet, create one
        const { data: newRating, error: createError } = await supabase
          .from('agent_trust_ratings')
          .insert({
            agent_id: targetId,
            trust_score: 100.0,
            badge_level: 'new'
          })
          .select()
          .single();

        if (createError) throw createError;
        setTrustRating(newRating as AgentTrustRating);
      } else if (error) {
        throw error;
      } else {
        setTrustRating(data as AgentTrustRating);
      }
    } catch (err) {
      console.error('Error fetching trust rating:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch trust rating');
    } finally {
      setLoading(false);
    }
  };

  // Fetch agent's status reminders
  const fetchReminders = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('agent_status_reminders')
        .select(`
          *,
          properties:properties(title, location),
          inspection_bookings:inspection_bookings(booking_reference)
        `)
        .eq('agent_id', user.id)
        .order('due_date', { ascending: true });

      if (error) throw error;
      setReminders((data || []) as AgentStatusReminder[]);
    } catch (err) {
      console.error('Error fetching reminders:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch reminders');
    } finally {
      setLoading(false);
    }
  };

  // Update reminder status
  const completeReminder = async (reminderId: string) => {
    try {
      const { error } = await supabase
        .from('agent_status_reminders')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString()
        })
        .eq('id', reminderId);

      if (error) throw error;

      // Refresh reminders
      await fetchReminders();
    } catch (err) {
      console.error('Error completing reminder:', err);
      throw err;
    }
  };

  // Dismiss reminder
  const dismissReminder = async (reminderId: string) => {
    try {
      const { error } = await supabase
        .from('agent_status_reminders')
        .update({
          status: 'dismissed'
        })
        .eq('id', reminderId);

      if (error) throw error;

      // Refresh reminders
      await fetchReminders();
    } catch (err) {
      console.error('Error dismissing reminder:', err);
      throw err;
    }
  };

  // Recalculate trust score
  const recalculateTrustScore = async (agentId?: string) => {
    const targetId = agentId || user?.id;
    if (!targetId) return;

    try {
      const { data, error } = await supabase.rpc('calculate_agent_trust_score', {
        target_agent_id: targetId
      });

      if (error) throw error;

      // Update badge
      await supabase.rpc('update_agent_trust_badge', {
        target_agent_id: targetId
      });

      // Refresh trust rating
      await fetchTrustRating(targetId);
    } catch (err) {
      console.error('Error recalculating trust score:', err);
      throw err;
    }
  };

  // Get badge info
  const getBadgeInfo = (badgeLevel: AgentTrustRating['badge_level']) => {
    switch (badgeLevel) {
      case 'trusted':
        return {
          name: 'Trusted Agent',
          color: 'text-purple-600',
          bgColor: 'bg-purple-100',
          description: 'Exceptional track record with 95%+ trust score'
        };
      case 'platinum':
        return {
          name: 'Platinum',
          color: 'text-gray-600',
          bgColor: 'bg-gray-100',
          description: 'Outstanding performance with 90%+ trust score'
        };
      case 'gold':
        return {
          name: 'Gold',
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-100',
          description: 'Excellent performance with 85%+ trust score'
        };
      case 'silver':
        return {
          name: 'Silver',
          color: 'text-gray-500',
          bgColor: 'bg-gray-50',
          description: 'Good performance with 80%+ trust score'
        };
      case 'bronze':
        return {
          name: 'Bronze',
          color: 'text-orange-600',
          bgColor: 'bg-orange-100',
          description: 'Satisfactory performance with 70%+ trust score'
        };
      default:
        return {
          name: 'New Agent',
          color: 'text-blue-600',
          bgColor: 'bg-blue-100',
          description: 'New to the platform'
        };
    }
  };

  // Get pending reminders count
  const getPendingRemindersCount = () => {
    return reminders.filter(r => r.status === 'pending').length;
  };

  // Get overdue reminders count
  const getOverdueRemindersCount = () => {
    const now = new Date();
    return reminders.filter(r => 
      r.status === 'pending' && new Date(r.due_date) < now
    ).length;
  };

  useEffect(() => {
    if (user) {
      fetchTrustRating();
      fetchReminders();
    }
  }, [user]);

  return {
    trustRating,
    reminders,
    loading,
    error,
    fetchTrustRating,
    fetchReminders,
    completeReminder,
    dismissReminder,
    recalculateTrustScore,
    getBadgeInfo,
    getPendingRemindersCount,
    getOverdueRemindersCount,
    clearError: () => setError(null)
  };
};