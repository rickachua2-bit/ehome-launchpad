import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Calendar, 
  DollarSign, 
  MessageSquare, 
  User, 
  Clock,
  TrendingUp,
  Bell
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ActivityItem {
  id: string;
  type: "booking" | "payment" | "message" | "inquiry" | "wallet";
  title: string;
  description: string;
  timestamp: Date;
  user?: {
    name: string;
    avatar?: string;
  };
  amount?: number;
  status?: "pending" | "completed" | "cancelled";
}

interface ActivityFeedProps {
  maxItems?: number;
}

export const ActivityFeed = ({ maxItems = 5 }: ActivityFeedProps) => {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecentActivities();
  }, []);

  const fetchRecentActivities = async () => {
    try {
      setLoading(true);
      const recentActivities: ActivityItem[] = [];

      // Fetch recent inspection bookings
      const { data: bookings } = await supabase
        .from('inspection_bookings')
        .select('id, property_id, created_at')
        .order('created_at', { ascending: false })
        .limit(3);

      if (bookings) {
        recentActivities.push(...bookings.map(booking => ({
          id: booking.id,
          type: 'booking' as const,
          title: 'New Inspection Booked',
          description: `Property inspection booking created`,
          timestamp: new Date(booking.created_at),
          status: 'pending' as const
        })));
      }

      // Fetch recent payments
      const { data: payments } = await supabase
        .from('contract_payments')
        .select('id, amount, payment_status, payment_date, created_at')
        .eq('payment_status', 'paid')
        .order('created_at', { ascending: false })
        .limit(3);

      if (payments) {
        recentActivities.push(...payments.map(payment => ({
          id: payment.id,
          type: 'payment' as const,
          title: 'Payment Received',
          description: 'Contract payment processed successfully',
          timestamp: new Date(payment.created_at),
          amount: payment.amount,
          status: 'completed' as const
        })));
      }

      // Fetch recent messages
      const { data: messages } = await supabase
        .from('messages')
        .select('id, content, created_at')
        .order('created_at', { ascending: false })
        .limit(2);

      if (messages) {
        recentActivities.push(...messages.map(message => ({
          id: message.id,
          type: 'message' as const,
          title: 'New Message',
          description: message.content?.substring(0, 100) || 'New message received',
          timestamp: new Date(message.created_at)
        })));
      }

      // Sort all activities by timestamp
      recentActivities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
      setActivities(recentActivities.slice(0, maxItems));
      
    } catch (error) {
      console.error('Error fetching activities:', error);
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };
  const getActivityIcon = (type: string) => {
    switch (type) {
      case "booking":
        return <Calendar className="h-4 w-4 text-blue-600" />;
      case "payment":
        return <DollarSign className="h-4 w-4 text-emerald-600" />;
      case "message":
        return <MessageSquare className="h-4 w-4 text-purple-600" />;
      case "inquiry":
        return <User className="h-4 w-4 text-orange-600" />;
      case "wallet":
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      default:
        return <Bell className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status?: string) => {
    if (!status) return null;
    
    const variants = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      completed: "bg-emerald-100 text-emerald-800 border-emerald-200", 
      cancelled: "bg-red-100 text-red-800 border-red-200"
    };
    
    return (
      <Badge variant="outline" className={variants[status as keyof typeof variants]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <Card className="shadow-soft border-0">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="animate-pulse h-20 bg-muted rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-soft border-0">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              Recent Activity
            </CardTitle>
            <CardDescription className="mt-1">
              {activities.length > 0 
                ? 'Latest updates from platform activities' 
                : 'No recent activity'}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-4">
          {activities.slice(0, maxItems).map((activity, index) => (
            <div key={activity.id} className="flex items-start gap-4 p-3 rounded-lg hover:bg-muted/30 transition-colors group">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  {getActivityIcon(activity.type)}
                </div>
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-sm text-foreground group-hover:text-primary transition-colors">
                        {activity.title}
                      </p>
                      {getStatusBadge(activity.status)}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {activity.description}
                    </p>
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                      </div>
                      {activity.user && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <User className="h-3 w-3" />
                          {activity.user.name}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {activity.amount && (
                    <div className="text-right">
                      <p className="font-semibold text-sm text-emerald-600">
                        {formatCurrency(activity.amount)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {activities.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Bell className="h-12 w-12 mx-auto mb-4 opacity-30" />
              <p className="font-medium">No recent activity</p>
              <p className="text-sm">Your recent updates will appear here</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};