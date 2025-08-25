import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Activity, Calendar, MapPin, Briefcase } from 'lucide-react';

export const ProfileOverview = () => {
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
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-full">
                <MapPin className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="font-medium">Property Listed</p>
                <p className="text-sm text-muted-foreground">3-bedroom apartment in Victoria Island</p>
              </div>
            </div>
            <span className="text-sm text-muted-foreground">2 hours ago</span>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500/10 rounded-full">
                <Calendar className="h-4 w-4 text-emerald-600" />
              </div>
              <div>
                <p className="font-medium">Inspection Scheduled</p>
                <p className="text-sm text-muted-foreground">Site visit with potential buyer</p>
              </div>
            </div>
            <span className="text-sm text-muted-foreground">Yesterday</span>
          </div>

          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500/10 rounded-full">
                <Briefcase className="h-4 w-4 text-amber-600" />
              </div>
              <div>
                <p className="font-medium">Payment Received</p>
                <p className="text-sm text-muted-foreground">Commission for Lekki Phase 1 sale</p>
              </div>
            </div>
            <span className="text-sm text-muted-foreground">3 days ago</span>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" className="justify-start">
              <MapPin className="h-4 w-4 mr-2" />
              View My Listings
            </Button>
            <Button variant="outline" className="justify-start">
              <Calendar className="h-4 w-4 mr-2" />
              Schedule Inspection
            </Button>
            <Button variant="outline" className="justify-start">
              <Briefcase className="h-4 w-4 mr-2" />
              View Payments
            </Button>
            <Button variant="outline" className="justify-start">
              <Activity className="h-4 w-4 mr-2" />
              Analytics
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};