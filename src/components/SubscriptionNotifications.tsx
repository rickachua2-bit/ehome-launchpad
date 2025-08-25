import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Bell, 
  CheckCircle, 
  AlertTriangle, 
  Calendar, 
  X
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { toast } from 'sonner';

interface SimpleNotification {
  id: string;
  notification_type: string;
  title: string;
  message: string;
  is_sent: boolean;
  created_at: string;
}

interface SubscriptionNotificationsProps {
  providerType: string;
  providerId: string;
  showAll?: boolean;
}

export const SubscriptionNotifications = ({ 
  providerType, 
  providerId, 
  showAll = false 
}: SubscriptionNotificationsProps) => {
  const { user } = useCustomAuth();
  const [notifications, setNotifications] = useState<SimpleNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user, providerType, providerId]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      
      // Use a simple any type to avoid complex type inference
      const response = await (supabase as any)
        .from('subscription_notifications')
        .select('id, notification_type, title, message, is_sent, created_at')
        .eq('user_id', user?.id || '')
        .eq('provider_type', providerType)
        .eq('provider_id', providerId)
        .order('created_at', { ascending: false })
        .limit(showAll ? 100 : 5);

      if (response.error) throw response.error;

      // Map the data with safe fallbacks
      const mappedNotifications: SimpleNotification[] = (response.data || []).map((item: any) => ({
        id: item.id || '',
        notification_type: item.notification_type || 'unknown',
        title: item.title || 'Notification',
        message: item.message || 'Subscription notification',
        is_sent: item.is_sent || false,
        created_at: item.created_at || new Date().toISOString()
      }));

      setNotifications(mappedNotifications);
      setUnreadCount(mappedNotifications.filter(n => !n.is_sent).length);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      toast.error('Failed to load notifications');
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      const { error } = await (supabase as any)
        .from('subscription_notifications')
        .update({ is_sent: true })
        .eq('id', notificationId);

      if (error) throw error;

      setNotifications(prev => 
        prev.map(n => 
          n.id === notificationId ? { ...n, is_sent: true } : n
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const unreadIds = notifications.filter(n => !n.is_sent).map(n => n.id);
      
      if (unreadIds.length === 0) return;

      const { error } = await (supabase as any)
        .from('subscription_notifications')
        .update({ is_sent: true })
        .in('id', unreadIds);

      if (error) throw error;

      setNotifications(prev => 
        prev.map(n => ({ ...n, is_sent: true }))
      );
      setUnreadCount(0);
      
      toast.success('All notifications marked as read');
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      toast.error('Failed to update notifications');
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'renewal_reminder':
        return <Calendar className="h-4 w-4 text-blue-500" />;
      case 'renewal_success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'renewal_failed':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'cancellation':
        return <X className="h-4 w-4 text-orange-500" />;
      default:
        return <Bell className="h-4 w-4 text-gray-500" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'renewal_reminder':
        return 'border-l-blue-500';
      case 'renewal_success':
        return 'border-l-green-500';
      case 'renewal_failed':
        return 'border-l-red-500';
      case 'cancellation':
        return 'border-l-orange-500';
      default:
        return 'border-l-gray-300';
    }
  };

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 48) return 'Yesterday';
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/3" />
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-16 bg-muted rounded" />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            Renewal Notifications
            {unreadCount > 0 && (
              <Badge className="bg-red-100 text-red-800">
                {unreadCount}
              </Badge>
            )}
          </div>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={markAllAsRead}
              className="text-xs"
            >
              Mark all read
            </Button>
          )}
        </CardTitle>
        <CardDescription>
          Stay updated on your subscription and featured listing renewals
        </CardDescription>
      </CardHeader>
      <CardContent>
        {notifications.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No notifications yet</p>
            <p className="text-sm">You'll see renewal reminders and updates here</p>
          </div>
        ) : (
          <ScrollArea className="h-64">
            <div className="space-y-3">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border-l-4 rounded-r-lg ${getNotificationColor(notification.notification_type)} ${
                    !notification.is_sent ? 'bg-muted/50' : 'bg-transparent'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      {getNotificationIcon(notification.notification_type)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-sm">{notification.title}</h4>
                          {!notification.is_sent && (
                            <Badge variant="secondary" className="text-xs px-1">
                              New
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {notification.message}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">
                            {formatRelativeTime(notification.created_at)}
                          </span>
                          {!notification.is_sent && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => markAsRead(notification.id)}
                              className="text-xs h-6 px-2"
                            >
                              Mark read
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
};