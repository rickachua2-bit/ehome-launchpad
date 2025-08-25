import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCustomAuth } from '@/hooks/useCustomAuth';
import { toast } from '@/hooks/use-toast';
import { Bell, Calendar, User, MapPin } from 'lucide-react';

interface InspectionNotification {
  id: string;
  title: string;
  message: string;
  type: 'booking_confirmed' | 'booking_reminder' | 'booking_cancelled' | 'booking_completed';
  booking_id: string;
  created_at: string;
  is_read: boolean;
  booking_data?: {
    property_title: string;
    agent_name: string;
    user_name: string;
    scheduled_date: string;
    scheduled_time: string;
    location: string;
  };
}

export const InspectionNotificationSystem = () => {
  const { user } = useCustomAuth();

  useEffect(() => {
    if (!user) return;

    // Set up real-time notifications for inspections
    const channel = supabase
      .channel('inspection-notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_notifications',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          const notification = payload.new as any;
          
          if (notification.notification_type?.startsWith('inspection_')) {
            showInAppNotification(notification);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const showInAppNotification = (notification: any) => {
    const getIcon = () => {
      switch (notification.notification_type) {
        case 'inspection_booking_confirmed':
          return Calendar;
        case 'inspection_booking_reminder':
          return Bell;
        case 'inspection_booking_cancelled':
          return Calendar;
        default:
          return Bell;
      }
    };

    const Icon = getIcon();

    toast({
      title: notification.title,
      description: notification.content,
      duration: 5000,
      action: (
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4" />
        </div>
      ),
    });
  };

  return null; // This is a notification system component that doesn't render UI
};

// Function to create notifications (to be used in backend/edge functions)
export const createInspectionNotification = async (
  userId: string,
  type: string,
  title: string,
  message: string,
  bookingId: string,
  bookingData?: any
) => {
  try {
    const { error } = await supabase
      .from('chat_notifications')
      .insert({
        user_id: userId,
        notification_type: type,
        title,
        content: message,
        conversation_id: bookingId, // Using conversation_id to store booking_id
        message_id: null,
        video_call_id: null
      });

    if (error) throw error;

    // Also send email notification if enabled
    // This would typically be handled in an edge function
    
  } catch (error) {
    console.error('Error creating inspection notification:', error);
  }
};