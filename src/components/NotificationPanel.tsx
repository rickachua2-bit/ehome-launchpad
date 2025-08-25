import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Bell, 
  MessageSquare, 
  Calendar, 
  DollarSign, 
  User,
  AlertCircle,
  CheckCircle,
  Info,
  X
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

interface Notification {
  id: string;
  type: "message" | "booking" | "payment" | "alert" | "info";
  title: string;
  description: string;
  timestamp: Date;
  read: boolean;
  user?: {
    name: string;
    avatar?: string;
  };
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface NotificationPanelProps {
  notifications?: Notification[];
  onMarkAsRead?: (id: string) => void;
  onMarkAllAsRead?: () => void;
  onDismiss?: (id: string) => void;
}

const mockNotifications: Notification[] = [
  {
    id: "1",
    type: "booking",
    title: "New Inspection Booked",
    description: "John Doe scheduled an inspection for your Duplex in Lekki",
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    read: false,
    user: { name: "John Doe" }
  },
  {
    id: "2",
    type: "payment", 
    title: "Payment Received",
    description: "Escrow payment of ₦150,000 has been released to your wallet",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    read: false
  },
  {
    id: "3",
    type: "message",
    title: "New Message",
    description: "Sarah Johnson sent you a message about the apartment inquiry",
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
    read: true,
    user: { name: "Sarah Johnson" }
  },
  {
    id: "4",
    type: "alert",
    title: "KYC Verification Pending",
    description: "Complete your Tier 2 verification to unlock premium features",
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    read: false,
    action: {
      label: "Verify Now",
      onClick: () => console.log("Navigate to KYC")
    }
  },
  {
    id: "5",
    type: "info",
    title: "Property View Milestone",
    description: "Your luxury apartment has reached 100+ views this month!",
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    read: true
  }
];

export const NotificationPanel = ({ 
  notifications = mockNotifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onDismiss 
}: NotificationPanelProps) => {
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "booking":
        return <Calendar className="h-4 w-4 text-blue-600" />;
      case "payment":
        return <DollarSign className="h-4 w-4 text-emerald-600" />;
      case "message":
        return <MessageSquare className="h-4 w-4 text-purple-600" />;
      case "alert":
        return <AlertCircle className="h-4 w-4 text-orange-600" />;
      case "info":
        return <Info className="h-4 w-4 text-blue-500" />;
      default:
        return <Bell className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getNotificationBgColor = (type: string, read: boolean) => {
    if (read) return "bg-muted/20";
    
    switch (type) {
      case "booking":
        return "bg-blue-50";
      case "payment":
        return "bg-emerald-50";
      case "message": 
        return "bg-purple-50";
      case "alert":
        return "bg-orange-50";
      case "info":
        return "bg-blue-50";
      default:
        return "bg-muted/30";
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (notifications.length === 0) {
    return (
      <Card className="border-0 shadow-soft">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Bell className="h-8 w-8 text-primary" />
          </div>
          <h3 className="font-semibold mb-2">No notifications</h3>
          <p className="text-muted-foreground text-sm">
            You're all caught up! New notifications will appear here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-soft">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              Notifications
              {unreadCount > 0 && (
                <Badge variant="destructive" className="text-xs">
                  {unreadCount}
                </Badge>
              )}
            </CardTitle>
          </div>
          {unreadCount > 0 && (
            <Button 
              onClick={onMarkAllAsRead}
              variant="ghost" 
              size="sm"
              className="text-primary hover:bg-primary/5"
            >
              Mark all as read
            </Button>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <div className="max-h-96 overflow-y-auto">
          {notifications.map((notification) => (
            <div 
              key={notification.id}
              className={cn(
                "flex items-start gap-3 p-4 border-b border-muted/20 hover:bg-muted/10 transition-colors group relative",
                getNotificationBgColor(notification.type, notification.read)
              )}
            >
              {/* Unread Indicator */}
              {!notification.read && (
                <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
              )}
              
              {/* Icon */}
              <div className="flex-shrink-0 mt-1">
                <div className="w-8 h-8 rounded-full bg-white/60 flex items-center justify-center">
                  {getNotificationIcon(notification.type)}
                </div>
              </div>
              
              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <h4 className={cn(
                      "font-medium text-sm",
                      !notification.read ? "text-foreground" : "text-muted-foreground"
                    )}>
                      {notification.title}
                    </h4>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {notification.description}
                    </p>
                    
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(notification.timestamp, { addSuffix: true })}
                      </span>
                      
                      {notification.user && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <User className="h-3 w-3" />
                          {notification.user.name}
                        </div>
                      )}
                    </div>
                    
                    {/* Action Button */}
                    {notification.action && (
                      <Button 
                        onClick={notification.action.onClick}
                        size="sm"
                        className="mt-3 bg-primary hover:bg-primary-dark text-white"
                      >
                        {notification.action.label}
                      </Button>
                    )}
                  </div>
                  
                  {/* Actions */}
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!notification.read && (
                      <Button 
                        onClick={() => onMarkAsRead?.(notification.id)}
                        variant="ghost"
                        size="sm"
                        className="h-auto p-1 hover:bg-primary/10"
                      >
                        <CheckCircle className="h-4 w-4 text-primary" />
                      </Button>
                    )}
                    
                    <Button 
                      onClick={() => onDismiss?.(notification.id)}
                      variant="ghost"
                      size="sm" 
                      className="h-auto p-1 hover:bg-destructive/10"
                    >
                      <X className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};