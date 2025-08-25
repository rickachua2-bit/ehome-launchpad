import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User } from "lucide-react";

const UserProfile = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Profile & Security</h1>
        <p className="text-muted-foreground">Manage your account settings and security preferences</p>
      </div>

      <Card>
        <CardContent className="text-center py-12">
          <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Profile Settings</h3>
          <p className="text-muted-foreground mb-4">
            Update your personal information and security settings
          </p>
          <Button>Edit Profile</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserProfile;