import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell } from "lucide-react";

const UserNotifications = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Notifications</h1>
        <p className="text-muted-foreground">Stay updated with important alerts and messages</p>
      </div>

      <Card>
        <CardContent className="text-center py-12">
          <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No notifications</h3>
          <p className="text-muted-foreground mb-4">
            You're all caught up! New notifications will appear here
          </p>
          <Button>Notification Settings</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserNotifications;