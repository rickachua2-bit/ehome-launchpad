import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, AlertCircle } from "lucide-react";

export default function LogisticsBookings() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Active Bookings</h1>
          <p className="text-muted-foreground">View and manage your delivery jobs</p>
        </div>
      </div>

      {/* Setup Required Notice */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <AlertCircle className="h-5 w-5" />
            Complete Setup to Receive Bookings
          </CardTitle>
        </CardHeader>
        <CardContent className="text-blue-700">
          <p className="mb-2">
            Add at least one vehicle to your fleet to start receiving delivery job requests.
          </p>
          <p className="text-sm">
            Once setup is complete, bookings will appear here automatically.
          </p>
        </CardContent>
      </Card>

      {/* Empty State */}
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <Package className="h-16 w-16 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Active Bookings</h3>
          <p className="text-muted-foreground max-w-md">
            Once you complete your fleet setup, delivery requests will appear here for you to accept and manage.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}