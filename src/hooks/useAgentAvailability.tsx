import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from './use-toast';

export interface AgentAvailability {
  id: string;
  agent_id: string;
  day_of_week: number; // 0=Sunday, 1=Monday, etc.
  start_time: string;
  end_time: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AgentBlockedSlot {
  id: string;
  agent_id: string;
  blocked_date: string;
  start_time?: string;
  end_time?: string;
  reason?: string;
  is_full_day: boolean;
  created_at: string;
  updated_at: string;
}

export interface AgentCustomSlot {
  id: string;
  agent_id: string;
  available_date: string;
  start_time: string;
  end_time: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AvailableSlot {
  slot_start: string;
  slot_end: string;
  is_available: boolean;
}

export const useAgentAvailability = () => {
  const { profile } = useAuth();
  const [availability, setAvailability] = useState<AgentAvailability[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<AgentBlockedSlot[]>([]);
  const [customSlots, setCustomSlots] = useState<AgentCustomSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch agent's availability schedule
  const fetchAvailability = useCallback(async () => {
    if (!profile?.id) return;

    try {
      setLoading(true);
      
      const { data: availabilityData, error: availabilityError } = await supabase
        .from('agent_availability')
        .select('*')
        .eq('agent_id', profile.id)
        .eq('is_active', true)
        .order('day_of_week', { ascending: true });

      if (availabilityError) throw availabilityError;

      const { data: blockedData, error: blockedError } = await supabase
        .from('agent_blocked_slots')
        .select('*')
        .eq('agent_id', profile.id)
        .gte('blocked_date', new Date().toISOString().split('T')[0])
        .order('blocked_date', { ascending: true });

      if (blockedError) throw blockedError;

      const { data: customData, error: customError } = await supabase
        .from('agent_custom_slots')
        .select('*')
        .eq('agent_id', profile.id)
        .eq('is_active', true)
        .gte('available_date', new Date().toISOString().split('T')[0])
        .order('available_date', { ascending: true });

      if (customError) throw customError;

      setAvailability(availabilityData || []);
      setBlockedSlots(blockedData || []);
      setCustomSlots(customData || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching availability:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch availability');
    } finally {
      setLoading(false);
    }
  }, [profile?.id]);

  // Set weekly availability for a specific day
  const setWeeklyAvailability = async (dayOfWeek: number, startTime: string, endTime: string) => {
    if (!profile?.id) return;

    try {
      // Check if availability already exists for this day
      const existingAvailability = availability.find(a => a.day_of_week === dayOfWeek);

      if (existingAvailability) {
        // Update existing
        const { error } = await supabase
          .from('agent_availability')
          .update({
            start_time: startTime,
            end_time: endTime,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingAvailability.id);

        if (error) throw error;
      } else {
        // Create new
        const { error } = await supabase
          .from('agent_availability')
          .insert({
            agent_id: profile.id,
            day_of_week: dayOfWeek,
            start_time: startTime,
            end_time: endTime
          });

        if (error) throw error;
      }

      await fetchAvailability();
      toast({
        title: "Success",
        description: "Weekly availability updated successfully"
      });
    } catch (err) {
      console.error('Error setting availability:', err);
      toast({
        title: "Error", 
        description: "Failed to update availability",
        variant: "destructive"
      });
    }
  };

  // Remove weekly availability for a specific day
  const removeWeeklyAvailability = async (dayOfWeek: number) => {
    if (!profile?.id) return;

    try {
      const { error } = await supabase
        .from('agent_availability')
        .update({ is_active: false })
        .eq('agent_id', profile.id)
        .eq('day_of_week', dayOfWeek);

      if (error) throw error;

      await fetchAvailability();
      toast({
        title: "Success",
        description: "Availability removed successfully"
      });
    } catch (err) {
      console.error('Error removing availability:', err);
      toast({
        title: "Error",
        description: "Failed to remove availability", 
        variant: "destructive"
      });
    }
  };

  // Block specific date/time slots
  const blockSlot = async (
    blockedDate: string,
    startTime?: string,
    endTime?: string,
    reason?: string,
    isFullDay = false
  ) => {
    if (!profile?.id) return;

    try {
      const { error } = await supabase
        .from('agent_blocked_slots')
        .insert({
          agent_id: profile.id,
          blocked_date: blockedDate,
          start_time: startTime,
          end_time: endTime,
          reason: reason,
          is_full_day: isFullDay
        });

      if (error) throw error;

      await fetchAvailability();
      toast({
        title: "Success",
        description: `${isFullDay ? 'Date' : 'Time slot'} blocked successfully`
      });
    } catch (err) {
      console.error('Error blocking slot:', err);
      toast({
        title: "Error",
        description: "Failed to block slot",
        variant: "destructive"
      });
    }
  };

  // Remove blocked slot
  const removeBlockedSlot = async (slotId: string) => {
    try {
      const { error } = await supabase
        .from('agent_blocked_slots')
        .delete()
        .eq('id', slotId);

      if (error) throw error;

      await fetchAvailability();
      toast({
        title: "Success", 
        description: "Blocked slot removed successfully"
      });
    } catch (err) {
      console.error('Error removing blocked slot:', err);
      toast({
        title: "Error",
        description: "Failed to remove blocked slot",
        variant: "destructive"
      });
    }
  };

  // Add custom availability slot
  const addCustomSlot = async (availableDate: string, startTime: string, endTime: string) => {
    if (!profile?.id) return;

    try {
      const { error } = await supabase
        .from('agent_custom_slots')
        .insert({
          agent_id: profile.id,
          available_date: availableDate,
          start_time: startTime,
          end_time: endTime
        });

      if (error) throw error;

      await fetchAvailability();
      toast({
        title: "Success",
        description: "Custom availability added successfully"
      });
    } catch (err) {
      console.error('Error adding custom slot:', err);
      toast({
        title: "Error", 
        description: "Failed to add custom availability",
        variant: "destructive"
      });
    }
  };

  // Remove custom slot
  const removeCustomSlot = async (slotId: string) => {
    try {
      const { error } = await supabase
        .from('agent_custom_slots')
        .update({ is_active: false })
        .eq('id', slotId);

      if (error) throw error;

      await fetchAvailability();
      toast({
        title: "Success",
        description: "Custom availability removed successfully"
      });
    } catch (err) {
      console.error('Error removing custom slot:', err);
      toast({
        title: "Error",
        description: "Failed to remove custom availability",
        variant: "destructive"
      });
    }
  };

  // Get available slots for a specific agent and date
  const getAvailableSlots = async (agentId: string, targetDate: string): Promise<AvailableSlot[]> => {
    try {
      const { data, error } = await supabase.rpc('get_agent_available_slots', {
        target_agent_id: agentId,
        target_date: targetDate,
        slot_duration_minutes: 60
      });

      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('Error getting available slots:', err);
      return [];
    }
  };

  useEffect(() => {
    if (profile?.id) {
      fetchAvailability();
    }
  }, [profile?.id, fetchAvailability]);

  return {
    availability,
    blockedSlots,
    customSlots,
    loading,
    error,
    setWeeklyAvailability,
    removeWeeklyAvailability,
    blockSlot,
    removeBlockedSlot,
    addCustomSlot,
    removeCustomSlot,
    getAvailableSlots,
    refetch: fetchAvailability
  };
};