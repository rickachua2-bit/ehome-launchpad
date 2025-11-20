import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from './useCustomAuth';

export const useNotificationCount = () => {
  const { user } = useCustomAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      setUnreadCount(0);
      setLoading(false);
      return;
    }

    // Fetch initial count
    const fetchNotificationCount = async () => {
      try {
        // Check chat_notifications
        const { count: chatCount } = await supabase
          .from('chat_notifications')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('is_read', false);

        // Check agent_badge_notifications
        const { count: badgeCount } = await supabase
          .from('agent_badge_notifications')
          .select('*', { count: 'exact', head: true })
          .eq('agent_id', user.id)
          .eq('is_read', false);

        // Check contract_notifications
        const { count: contractCount } = await supabase
          .from('contract_notifications')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('is_read', false);

        const totalCount = (chatCount || 0) + (badgeCount || 0) + (contractCount || 0);
        setUnreadCount(totalCount);
      } catch (error) {
        console.error('Error fetching notification count:', error);
        setUnreadCount(0);
      } finally {
        setLoading(false);
      }
    };

    fetchNotificationCount();

    // Set up real-time subscription for chat_notifications
    const chatChannel = supabase
      .channel('chat-notifications-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_notifications',
          filter: `user_id=eq.${user.id}`
        },
        () => {
          fetchNotificationCount();
        }
      )
      .subscribe();

    // Set up real-time subscription for agent_badge_notifications
    const badgeChannel = supabase
      .channel('badge-notifications-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'agent_badge_notifications',
          filter: `agent_id=eq.${user.id}`
        },
        () => {
          fetchNotificationCount();
        }
      )
      .subscribe();

    // Set up real-time subscription for contract_notifications
    const contractChannel = supabase
      .channel('contract-notifications-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'contract_notifications',
          filter: `user_id=eq.${user.id}`
        },
        () => {
          fetchNotificationCount();
        }
      )
      .subscribe();

    // Cleanup subscriptions
    return () => {
      supabase.removeChannel(chatChannel);
      supabase.removeChannel(badgeChannel);
      supabase.removeChannel(contractChannel);
    };
  }, [user?.id]);

  return { unreadCount, loading };
};
