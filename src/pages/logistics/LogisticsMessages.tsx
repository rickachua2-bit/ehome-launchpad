import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, Inbox, Send } from "lucide-react";

export default function LogisticsMessages() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Messages</h1>
          <p className="text-muted-foreground">Communication with customers and support</p>
        </div>
        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
          0 unread
        </Badge>
      </div>

      {/* Messages List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-primary" />
            Recent Messages
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-muted-foreground">
            <Inbox className="h-16 w-16 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">No messages yet</h3>
            <p className="text-sm">
              Messages from customers and support will appear here
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}