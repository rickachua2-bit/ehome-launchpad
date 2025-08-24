import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuthWithOTP } from '@/hooks/useAuthWithOTP';
import { useToast } from '@/hooks/use-toast';

export interface Notification {
  id: string;
  type: 'badge' | 'chat' | 'contract';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  metadata?: any;
}

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthWithOTP();
  const { toast } = useToast();

  const fetchNotifications = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // Fetch different types of notifications in parallel
      const [badgeNotifications, chatNotifications, contractNotifications] = await Promise.all([
        // Agent badge notifications
        supabase
          .from('agent_badge_notifications')
          .select('*')
          .eq('agent_id', user.id)
          .order('created_at', { ascending: false })
          .limit(20),

        // Chat notifications
        supabase
          .from('chat_notifications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(20),

        // Contract notifications
        supabase
          .from('contract_notifications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(20)
      ]);

      const allNotifications: Notification[] = [];

      // Process badge notifications
      if (badgeNotifications.data) {
        badgeNotifications.data.forEach(notification => {
          allNotifications.push({
            id: notification.id,
            type: 'badge',
            title: notification.title,
            message: notification.message,
            isRead: notification.is_read,
            createdAt: notification.created_at,
            metadata: {
              notificationType: notification.notification_type,
              previousBadge: notification.previous_badge,
              newBadge: notification.new_badge
            }
          });
        });
      }

      // Process chat notifications
      if (chatNotifications.data) {
        chatNotifications.data.forEach(notification => {
          allNotifications.push({
            id: notification.id,
            type: 'chat',
            title: notification.title,
            message: notification.content,
            isRead: notification.is_read,
            createdAt: notification.created_at,
            metadata: {
              conversationId: notification.conversation_id,
              messageId: notification.message_id,
              notificationType: notification.notification_type
            }
          });
        });
      }

      // Process contract notifications
      if (contractNotifications.data) {
        contractNotifications.data.forEach(notification => {
          allNotifications.push({
            id: notification.id,
            type: 'contract',
            title: notification.title,
            message: notification.message,
            isRead: notification.is_read,
            createdAt: notification.created_at,
            metadata: {
              contractId: notification.contract_id,
              contractType: notification.contract_type,
              notificationType: notification.notification_type
            }
          });
        });
      }

      // Sort all notifications by creation date
      allNotifications.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      setNotifications(allNotifications);
      setUnreadCount(allNotifications.filter(n => !n.isRead).length);

    } catch (error) {
      console.error('Error fetching notifications:', error);
      toast({
        title: "Error",
        description: "Failed to load notifications",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();

      // Set up real-time subscriptions for new notifications
      const badgeSubscription = supabase
        .channel('badge_notifications')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'agent_badge_notifications',
            filter: `agent_id=eq.${user.id}`
          },
          () => fetchNotifications()
        )
        .subscribe();

      const chatSubscription = supabase
        .channel('chat_notifications')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'chat_notifications',
            filter: `user_id=eq.${user.id}`
          },
          () => fetchNotifications()
        )
        .subscribe();

      const contractSubscription = supabase
        .channel('contract_notifications')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'contract_notifications',
            filter: `user_id=eq.${user.id}`
          },
          () => fetchNotifications()
        )
        .subscribe();

      // Cleanup subscriptions
      return () => {
        badgeSubscription.unsubscribe();
        chatSubscription.unsubscribe();
        contractSubscription.unsubscribe();
      };
    }
  }, [user]);

  const markAsRead = async (notificationId: string, type: 'badge' | 'chat' | 'contract') => {
    if (!user) return;

    try {
      // Update specific table based on notification type
      switch (type) {
        case 'badge':
          await supabase
            .from('agent_badge_notifications')
            .update({ is_read: true })
            .eq('id', notificationId);
          break;
        case 'chat':
          await supabase
            .from('chat_notifications')
            .update({ is_read: true })
            .eq('id', notificationId);
          break;
        case 'contract':
          await supabase
            .from('contract_notifications')
            .update({ is_read: true })
            .eq('id', notificationId);
          break;
      }

      // Update local state
      setNotifications(prev => 
        prev.map(n => 
          n.id === notificationId ? { ...n, isRead: true } : n
        )
      );
      
      setUnreadCount(prev => Math.max(0, prev - 1));

    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    if (!user) return;

    try {
      const unreadNotifications = notifications.filter(n => !n.isRead);

      // Group by type and update each table
      const badgeIds = unreadNotifications.filter(n => n.type === 'badge').map(n => n.id);
      const chatIds = unreadNotifications.filter(n => n.type === 'chat').map(n => n.id);
      const contractIds = unreadNotifications.filter(n => n.type === 'contract').map(n => n.id);

      const promises = [];

      if (badgeIds.length > 0) {
        promises.push(
          supabase
            .from('agent_badge_notifications')
            .update({ is_read: true })
            .in('id', badgeIds)
        );
      }

      if (chatIds.length > 0) {
        promises.push(
          supabase
            .from('chat_notifications')
            .update({ is_read: true })
            .in('id', chatIds)
        );
      }

      if (contractIds.length > 0) {
        promises.push(
          supabase
            .from('contract_notifications')
            .update({ is_read: true })
            .in('id', contractIds)
        );
      }

      await Promise.all(promises);

      // Update local state
      setNotifications(prev => 
        prev.map(n => ({ ...n, isRead: true }))
      );
      
      setUnreadCount(0);

    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  return {
    notifications,
    unreadCount,
    loading,
    fetchNotifications,
    markAsRead,
    markAllAsRead
  };
};