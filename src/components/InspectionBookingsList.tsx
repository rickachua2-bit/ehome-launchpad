import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Calendar, Clock, DollarSign, MapPin, User, Phone, MessageCircle, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { format, isAfter, parseISO } from "date-fns";

interface InspectionBooking {
  id: string;
  property_id: string;
  user_id: string;
  agent_id: string;
  scheduled_date: string;
  scheduled_time: string;
  fee_amount: number;
  payment_status: string;
  booking_status: string;
  booking_reference: string;
  payment_method: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  cancelled_at?: string;
  completed_at?: string;
  // Joined data
  property?: {
    title: string;
    location: string;
    images: string[];
  };
  user_profile?: {
    full_name: string;
    phone: string;
  };
  agent_profile?: {
    full_name: string;
    phone: string;
  };
}

export const InspectionBookingsList = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<InspectionBooking[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<InspectionBooking | null>(null);

  const fetchBookings = async () => {
    if (!user || !profile) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('inspection_bookings')
        .select('*')
        .eq(profile.primary_role === 'agent' || profile.primary_role === 'admin' ? 'agent_id' : 'user_id', user.id)
        .order('scheduled_date', { ascending: true });

      if (error) throw error;
      setBookings(data || []);
    } catch (error: any) {
      console.error('Error fetching bookings:', error);
      toast({
        title: "Error",
        description: "Failed to load inspection bookings",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [user, profile]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'default' as const;
      case 'completed':
        return 'default' as const;
      case 'cancelled':
        return 'destructive' as const;
      case 'in_progress':
        return 'secondary' as const;
      default:
        return 'secondary' as const;
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'default' as const;
      case 'pending':
        return 'secondary' as const;
      case 'failed':
        return 'destructive' as const;
      default:
        return 'secondary' as const;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const formatDateTime = (date: string, time: string) => {
    try {
      const dateTime = parseISO(`${date}T${time}`);
      return {
        date: format(dateTime, 'MMM dd, yyyy'),
        time: format(dateTime, 'HH:mm'),
        isPast: !isAfter(dateTime, new Date())
      };
    } catch (error) {
      return {
        date: date,
        time: time,
        isPast: false
      };
    }
  };

  const updateBookingStatus = async (bookingId: string, status: string) => {
    try {
      const updateData: any = { booking_status: status };
      
      if (status === 'completed') {
        updateData.completed_at = new Date().toISOString();
      } else if (status === 'cancelled') {
        updateData.cancelled_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('inspection_bookings')
        .update(updateData)
        .eq('id', bookingId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Booking ${status} successfully`,
      });

      fetchBookings();
      setSelectedBooking(null);
    } catch (error: any) {
      console.error('Error updating booking:', error);
      toast({
        title: "Error",
        description: "Failed to update booking status",
        variant: "destructive",
      });
    }
  };

  const canManageBooking = (booking: InspectionBooking) => {
    return profile?.primary_role === 'agent' || profile?.primary_role === 'admin' || booking.user_id === user?.id;
  };

  const upcomingBookings = bookings.filter(booking => {
    const dateTime = parseISO(`${booking.scheduled_date}T${booking.scheduled_time}`);
    return isAfter(dateTime, new Date()) && booking.booking_status !== 'cancelled';
  });

  const pastBookings = bookings.filter(booking => {
    const dateTime = parseISO(`${booking.scheduled_date}T${booking.scheduled_time}`);
    return !isAfter(dateTime, new Date()) || booking.booking_status === 'cancelled' || booking.booking_status === 'completed';
  });

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  const BookingCard = ({ booking }: { booking: InspectionBooking }) => {
    const dateTime = formatDateTime(booking.scheduled_date, booking.scheduled_time);
    const isUserView = profile?.primary_role !== 'agent' && profile?.primary_role !== 'admin';
    const contactPerson = isUserView ? booking.agent_profile : booking.user_profile;
    const contactLabel = isUserView ? 'Agent' : 'Client';

    return (
      <Card className="mb-4">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <h3 className="font-medium">{booking.property?.title}</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-2">{booking.property?.location}</p>
              
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className={dateTime.isPast ? 'text-muted-foreground' : ''}>
                    {dateTime.date}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className={dateTime.isPast ? 'text-muted-foreground' : ''}>
                    {dateTime.time}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span>{formatCurrency(booking.fee_amount)}</span>
                </div>
              </div>

              {contactPerson && (
                <div className="flex items-center gap-2 mt-2 text-sm">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span>{contactLabel}: {contactPerson.full_name}</span>
                  {contactPerson.phone && (
                    <>
                      <Phone className="h-3 w-3 text-muted-foreground ml-2" />
                      <span>{contactPerson.phone}</span>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col items-end gap-2">
              <div className="flex gap-1">
                <Badge variant={getPaymentStatusColor(booking.payment_status)}>
                  {booking.payment_status}
                </Badge>
                <Badge variant={getStatusColor(booking.booking_status)}>
                  {booking.booking_status}
                </Badge>
              </div>

              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" onClick={() => setSelectedBooking(booking)}>
                    View Details
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Inspection Booking Details</DialogTitle>
                    <DialogDescription>
                      Booking Reference: {booking.booking_reference}
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <Label className="font-medium">Property</Label>
                        <p>{booking.property?.title}</p>
                        <p className="text-muted-foreground">{booking.property?.location}</p>
                      </div>
                      <div>
                        <Label className="font-medium">Date & Time</Label>
                        <p>{dateTime.date} at {dateTime.time}</p>
                      </div>
                      <div>
                        <Label className="font-medium">Fee Amount</Label>
                        <p>{formatCurrency(booking.fee_amount)}</p>
                      </div>
                      <div>
                        <Label className="font-medium">Payment Method</Label>
                        <p className="capitalize">{booking.payment_method}</p>
                      </div>
                    </div>

                    {booking.notes && (
                      <div>
                        <Label className="font-medium">Notes</Label>
                        <p className="text-sm text-muted-foreground">{booking.notes}</p>
                      </div>
                    )}

                    {canManageBooking(booking) && booking.booking_status === 'scheduled' && (
                      <div className="flex gap-2 pt-4">
                        <Button
                          variant="outline"
                          onClick={() => updateBookingStatus(booking.id, 'completed')}
                          className="flex items-center gap-2"
                        >
                          <CheckCircle className="h-4 w-4" />
                          Mark Complete
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => updateBookingStatus(booking.id, 'cancelled')}
                          className="flex items-center gap-2"
                        >
                          <XCircle className="h-4 w-4" />
                          Cancel
                        </Button>
                      </div>
                    )}
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Inspection Bookings
          </CardTitle>
          <CardDescription>
            {profile?.primary_role === 'agent' || profile?.primary_role === 'admin' 
              ? "Manage inspection bookings for your properties"
              : "View and manage your scheduled property inspections"
            }
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs defaultValue="upcoming" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="upcoming" className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4" />
            Upcoming ({upcomingBookings.length})
          </TabsTrigger>
          <TabsTrigger value="past" className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            Past ({pastBookings.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming">
          {upcomingBookings.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Upcoming Inspections</h3>
                <p className="text-muted-foreground">
                  {profile?.primary_role === 'agent' || profile?.primary_role === 'admin'
                    ? "No upcoming inspection bookings for your properties."
                    : "You don't have any upcoming property inspections scheduled."
                  }
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {upcomingBookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="past">
          {pastBookings.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Past Inspections</h3>
                <p className="text-muted-foreground">
                  Your completed and cancelled inspections will appear here.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {pastBookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};