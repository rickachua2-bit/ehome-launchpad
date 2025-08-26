import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Activity, Calendar, MapPin, Briefcase } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { useRecentActivity } from '@/hooks/useRecentActivity';

export const ProfileOverview = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { activities, loading } = useRecentActivity();

  const handleViewListings = () => {
    navigate('/dashboard/agent/properties');
  };

  const handleScheduleInspection = () => {
    navigate('/dashboard/agent/inspections');
    toast({
      title: "Schedule Inspection",
      description: "Navigate to inspections to schedule a new property viewing.",
    });
  };

  const handleViewPayments = () => {
    navigate('/dashboard/agent/wallet');
  };

  const handleViewAnalytics = () => {
    navigate('/dashboard/agent/analytics');
    toast({
      title: "Analytics Dashboard",
      description: "View your performance metrics and insights.",
    });
  };
  return (
    <div className="space-y-6">
      {/* Activity Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg animate-pulse">
                  <div className="w-8 h-8 bg-muted rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-1/3" />
                    <div className="h-3 bg-muted rounded w-2/3" />
                  </div>
                  <div className="h-3 bg-muted rounded w-16" />
                </div>
              ))}
            </div>
          ) : activities.length > 0 ? (
            activities.slice(0, 3).map((activity) => {
              const IconComponent = activity.icon;
              const statusColor = activity.status === 'success' ? 'text-emerald-600' : 
                                 activity.status === 'pending' ? 'text-amber-600' : 'text-red-600';
              const statusBg = activity.status === 'success' ? 'bg-emerald-500/10' : 
                              activity.status === 'pending' ? 'bg-amber-500/10' : 'bg-red-500/10';
              
              return (
                <div key={activity.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${statusBg}`}>
                      <IconComponent className={`h-4 w-4 ${statusColor}`} />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{activity.title}</p>
                      <p className="text-sm text-muted-foreground">{activity.description}</p>
                      {activity.amount && (
                        <p className="text-sm font-semibold text-primary">{activity.amount}</p>
                      )}
                    </div>
                  </div>
                  <span className="text-sm text-muted-foreground">{activity.time}</span>
                </div>
              );
            })
          ) : (
            <div className="text-center py-8">
              <Activity className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">No recent activity</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Button 
              variant="outline" 
              className="justify-start"
              onClick={handleViewListings}
            >
              <MapPin className="h-4 w-4 mr-2" />
              View My Listings
            </Button>
            <Button 
              variant="outline" 
              className="justify-start"
              onClick={handleScheduleInspection}
            >
              <Calendar className="h-4 w-4 mr-2" />
              Schedule Inspection
            </Button>
            <Button 
              variant="outline" 
              className="justify-start"
              onClick={handleViewPayments}
            >
              <Briefcase className="h-4 w-4 mr-2" />
              View Payments
            </Button>
            <Button 
              variant="outline" 
              className="justify-start"
              onClick={handleViewAnalytics}
            >
              <Activity className="h-4 w-4 mr-2" />
              Analytics
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};