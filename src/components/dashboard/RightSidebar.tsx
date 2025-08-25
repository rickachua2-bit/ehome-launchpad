import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Bell, Clock, MapPin, User } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Inspection {
  id: string;
  propertyTitle: string;
  clientName: string;
  date: string;
  time: string;
  location: string;
  status: 'confirmed' | 'pending' | 'completed';
}

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'info' | 'warning' | 'success';
}

interface RightSidebarProps {
  role: "agent" | "developer";
  inspections?: Inspection[];
  notifications?: Notification[];
}

export const RightSidebar = ({ 
  role, 
  inspections = [], 
  notifications = [] 
}: RightSidebarProps) => {
  const navigate = useNavigate();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'warning':
        return 'border-l-yellow-500 bg-yellow-50';
      case 'success':
        return 'border-l-green-500 bg-green-50';
      default:
        return 'border-l-blue-500 bg-blue-50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Upcoming Inspections */}
      <Card className="border-0 shadow-soft">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              {role === 'agent' ? 'Upcoming Inspections' : 'Upcoming Meetings'}
            </CardTitle>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate(`/dashboard/${role}/inspections`)}
            >
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {inspections.length > 0 ? (
              inspections.slice(0, 5).map((inspection) => (
                <div 
                  key={inspection.id} 
                  className="p-3 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => navigate(`/dashboard/${role}/inspections/${inspection.id}`)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <Badge className={`text-xs ${getStatusColor(inspection.status)}`}>
                      {inspection.status}
                    </Badge>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {inspection.time}
                    </div>
                  </div>
                  
                  <h4 className="font-medium text-sm line-clamp-1">{inspection.propertyTitle}</h4>
                  
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {inspection.clientName}
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {inspection.location}
                    </div>
                  </div>
                  
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(inspection.date).toLocaleDateString()}
                  </p>
                </div>
              ))
            ) : (
              <div className="text-center py-6">
                <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">
                  {role === 'agent' ? 'No upcoming inspections' : 'No upcoming meetings'}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card className="border-0 shadow-soft">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              Notifications
            </CardTitle>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate(`/dashboard/${role}/notifications`)}
            >
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {notifications.length > 0 ? (
              notifications.slice(0, 6).map((notification) => (
                <div 
                  key={notification.id} 
                  className={`p-3 border-l-4 rounded-r-lg ${getNotificationColor(notification.type)} cursor-pointer hover:opacity-80 transition-opacity`}
                  onClick={() => navigate(`/dashboard/${role}/notifications`)}
                >
                  <h4 className="font-medium text-sm">{notification.title}</h4>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {notification.message}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {notification.time}
                  </p>
                </div>
              ))
            ) : (
              <div className="text-center py-6">
                <Bell className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">All caught up!</p>
                <p className="text-xs text-muted-foreground">No new notifications</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};