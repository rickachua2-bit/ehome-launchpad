import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "lucide-react";

const UserAppointments = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Appointments</h1>
        <p className="text-muted-foreground">Manage your property inspections and service appointments</p>
      </div>

      <Card>
        <CardContent className="text-center py-12">
          <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No upcoming appointments</h3>
          <p className="text-muted-foreground mb-4">
            Schedule property inspections and service appointments
          </p>
          <Button>Schedule Appointment</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserAppointments;