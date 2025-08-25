import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";

const UserMessages = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Messages</h1>
        <p className="text-muted-foreground">Communicate with agents, service providers, and support</p>
      </div>

      <Card>
        <CardContent className="text-center py-12">
          <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No messages</h3>
          <p className="text-muted-foreground mb-4">
            Your conversations will appear here
          </p>
          <Button>Start New Conversation</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserMessages;