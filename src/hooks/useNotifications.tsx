import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { useToast } from '@/hooks/use-toast';

export interface Notification {
  id: string;
  type: 'rent_reminder' | 'property_match' | 'mover_update' | 'utility_bill' | 'insurance_renewal' | 'message' | 'payment';
  title: string;
  message: string;
  amount?: number;
  currency?: string;
  isRead: boolean;
  createdAt: string;
  actionUrl?: string;
}

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  // Mock notifications for Nigerian context
  const mockNotifications: Notification[] = [
    {
      id: '1',
      type: 'rent_reminder',
      title: 'Rent Payment Due',
      message: 'Your rent payment is due in 3 days',
      amount: 450000,
      currency: 'NGN',
      isRead: false,
      createdAt: new Date().toISOString(),
      actionUrl: '/payments'
    },
    {
      id: '2',
      type: 'property_match',
      title: 'New Property Match',
      message: '3 new properties match your search criteria in Lekki',
      isRead: false,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      actionUrl: '/marketplace'
    },
    {
      id: '3',
      type: 'utility_bill',
      title: 'PHCN Bill Ready',
      message: 'Your electricity bill for January is now available',
      amount: 25400,
      currency: 'NGN',
      isRead: true,
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      actionUrl: '/utilities'
    },
    {
      id: '4',
      type: 'insurance_renewal',
      title: 'Insurance Policy Renewal',
      message: 'Your home insurance policy expires in 15 days',
      isRead: false,
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      actionUrl: '/insurance'
    },
    {
      id: '5',
      type: 'mover_update',
      title: 'Moving Service Confirmed',
      message: 'Your moving service for February 15th has been confirmed',
      isRead: true,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      actionUrl: '/movers'
    }
  ];

  useEffect(() => {
    const fetchNotifications = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        // In a real app, fetch from Supabase
        // For now, use mock data
        setNotifications(mockNotifications);
        const unread = mockNotifications.filter(n => !n.isRead).length;
        setUnreadCount(unread);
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

    fetchNotifications();
  }, [user, toast]);

  const markAsRead = async (notificationId: string) => {
    try {
      setNotifications(prev => 
        prev.map(n => 
          n.id === notificationId 
            ? { ...n, isRead: true }
            : n
        )
      );
      
      setUnreadCount(prev => Math.max(0, prev - 1));
      
      // In a real app, update in Supabase
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      setNotifications(prev => 
        prev.map(n => ({ ...n, isRead: true }))
      );
      setUnreadCount(0);
      
      // In a real app, update in Supabase
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const deleteNotification = async (notificationId: string) => {
    try {
      const notification = notifications.find(n => n.id === notificationId);
      
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      
      if (notification && !notification.isRead) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      
      // In a real app, delete from Supabase
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const formatCurrency = (amount: number, currency: string = 'NGN') => {
    return `₦${amount.toLocaleString()}`;
  };

  return {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    formatCurrency
  };
};