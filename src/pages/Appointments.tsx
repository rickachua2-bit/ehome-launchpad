import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, MapPin, User, Phone, Plus } from 'lucide-react';

const Appointments = () => {
  const [appointments] = useState([
    {
      id: '1',
      property: '3BR Apartment in Lekki Phase 1',
      date: '2024-08-25',
      time: '10:00 AM',
      type: 'Property Viewing',
      agent: 'Sarah Johnson',
      phone: '+234 801 234 5678',
      address: '15 Admiralty Way, Lekki Phase 1, Lagos',
      status: 'confirmed'
    },
    {
      id: '2',
      property: '2BR Duplex in Ikeja GRA',
      date: '2024-08-25',
      time: '2:00 PM',
      type: 'Property Inspection',
      agent: 'Michael Chen',
      phone: '+234 802 345 6789',
      address: '8 Acme Road, Ikeja GRA, Lagos',
      status: 'pending'
    },
    {
      id: '3',
      property: '4BR House in Victoria Island',
      date: '2024-08-26',
      time: '11:30 AM',
      type: 'Property Viewing',
      agent: 'Emily Davis',
      phone: '+234 803 456 7890',
      address: '22 Kofo Abayomi Street, Victoria Island, Lagos',
      status: 'confirmed'
    }
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Appointments</h1>
          <p className="text-muted-foreground">
            Manage your property viewing appointments
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Schedule Appointment
        </Button>
      </div>

      <div className="grid gap-4">
        {appointments.map((appointment) => (
          <Card key={appointment.id}>
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-semibold">{appointment.property}</h3>
                    <Badge className={getStatusColor(appointment.status)}>
                      {appointment.status.toUpperCase()}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {appointment.date}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      {appointment.time}
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      {appointment.agent}
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      {appointment.phone}
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-sm">
                    <MapPin className="h-4 w-4 mt-0.5" />
                    <span>{appointment.address}</span>
                  </div>

                  <div className="text-sm">
                    <span className="font-medium">Type:</span> {appointment.type}
                  </div>
                </div>

                <div className="flex flex-row lg:flex-col gap-2">
                  <Button size="sm" className="flex-1 lg:flex-none">
                    View Details
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1 lg:flex-none">
                    Reschedule
                  </Button>
                  <Button size="sm" variant="ghost" className="flex-1 lg:flex-none">
                    Cancel
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {appointments.length === 0 && (
        <div className="text-center py-16">
          <Calendar className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Appointments Scheduled</h3>
          <p className="text-muted-foreground mb-4">
            You don't have any property appointments scheduled yet.
          </p>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Schedule Your First Appointment
          </Button>
        </div>
      )}
    </div>
  );
};

export default Appointments;