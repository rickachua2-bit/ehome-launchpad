import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Calendar, 
  Clock, 
  DollarSign, 
  MapPin, 
  Phone, 
  User, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Banknote,
  Eye,
  MessageSquare
} from "lucide-react";
import { useInspections } from "@/hooks/useInspections";
import { useCustomAuth } from "@/hooks/useCustomAuth";
import { format } from 'date-fns';

export const InspectionDashboard = () => {
  const { inspectionBookings, cancelBooking, loading } = useInspections();
  const { user } = useCustomAuth();
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-500/10 text-blue-700 border-blue-200';
      case 'completed':
        return 'bg-green-500/10 text-green-700 border-green-200';
      case 'cancelled':
        return 'bg-red-500/10 text-red-700 border-red-200';
      case 'pending_payment':
        return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      default:
        return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-500/10 text-green-700 border-green-200';
      case 'pending':
        return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'failed':
        return 'bg-red-500/10 text-red-700 border-red-200';
      default:
        return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (window.confirm('Are you sure you want to cancel this inspection booking?')) {
      await cancelBooking(bookingId);
    }
  };

  const isAgent = user?.role === 'agent';
  const upcomingBookings = inspectionBookings.filter(booking => 
    booking.booking_status === 'scheduled' && new Date(booking.scheduled_date) >= new Date()
  );
  const pastBookings = inspectionBookings.filter(booking => 
    booking.booking_status === 'completed' || new Date(booking.scheduled_date) < new Date()
  );
  const pendingBookings = inspectionBookings.filter(booking => 
    booking.booking_status === 'pending_payment'
  );

  const totalEarnings = inspectionBookings
    .filter(booking => booking.payment_status === 'paid' && isAgent)
    .reduce((total, booking) => total + booking.agent_amount, 0);

  const renderBookingCard = (booking: any) => (
    <Card key={booking.id} className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <CardTitle className="text-lg line-clamp-1">
              {booking.properties?.title || 'Property Inspection'}
            </CardTitle>
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 mr-1" />
              {booking.properties?.location || 'Location not available'}
            </div>
          </div>
          <Badge className={getStatusColor(booking.booking_status)}>
            {booking.booking_status.replace('_', ' ').toUpperCase()}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Property Image */}
        {booking.properties?.images?.[0] && (
          <div className="aspect-video rounded-lg overflow-hidden">
            <img
              src={booking.properties.images[0]}
              alt="Property"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Booking Details */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center text-sm">
              <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
              <span>{format(new Date(booking.scheduled_date), 'MMM dd, yyyy')}</span>
            </div>
            <div className="flex items-center text-sm">
              <Clock className="w-4 h-4 mr-2 text-muted-foreground" />
              <span>{booking.scheduled_time}</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center text-sm">
              <DollarSign className="w-4 h-4 mr-2 text-muted-foreground" />
              <span className="font-medium">{formatCurrency(booking.fee_amount)}</span>
            </div>
            <Badge className={getPaymentStatusColor(booking.payment_status)}>
              {booking.payment_status.toUpperCase()}
            </Badge>
          </div>
        </div>

        {/* Contact Info */}
        <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
          <div className="flex items-center gap-3">
            <Avatar className="w-8 h-8">
              <AvatarFallback>
                {(isAgent ? booking.user?.full_name : booking.agent?.full_name)?.[0]?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium">
                {isAgent ? booking.user?.full_name : booking.agent?.full_name || 'Unknown'}
              </p>
              <p className="text-xs text-muted-foreground">
                {isAgent ? 'Client' : 'Agent'}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline">
              <Phone className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="outline">
              <MessageSquare className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Booking Reference */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Booking Reference:</span>
          <code className="bg-muted px-2 py-1 rounded text-xs font-mono">
            {booking.booking_reference}
          </code>
        </div>

        {/* Notes */}
        {booking.notes && (
          <div className="p-3 bg-muted/50 rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">Notes:</p>
            <p className="text-sm">{booking.notes}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          {booking.booking_status === 'scheduled' && (
            <>
              <Button size="sm" variant="outline" className="flex-1">
                <Clock className="w-4 h-4 mr-2" />
                Reschedule
              </Button>
              <Button 
                size="sm" 
                variant="destructive" 
                onClick={() => handleCancelBooking(booking.id)}
                disabled={loading}
              >
                <XCircle className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </>
          )}
          {booking.booking_status === 'completed' && (
            <Button size="sm" variant="outline" className="w-full">
              <Eye className="w-4 h-4 mr-2" />
              View Details
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {isAgent ? 'Inspection Management' : 'My Inspections'}
          </h1>
          <p className="text-muted-foreground mt-2">
            {isAgent 
              ? 'Manage property inspection bookings and earnings'
              : 'View and manage your property inspection bookings'
            }
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inspectionBookings.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingBookings.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pastBookings.length}</div>
          </CardContent>
        </Card>

        {isAgent && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Earnings</CardTitle>
              <Banknote className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(totalEarnings)}</div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Bookings Tabs */}
      <Tabs defaultValue="upcoming" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="upcoming">Upcoming ({upcomingBookings.length})</TabsTrigger>
          <TabsTrigger value="pending">Pending ({pendingBookings.length})</TabsTrigger>
          <TabsTrigger value="history">History ({pastBookings.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-6">
          {upcomingBookings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingBookings.map(renderBookingCard)}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No Upcoming Inspections</h3>
                <p className="text-muted-foreground">
                  {isAgent 
                    ? 'No inspection bookings scheduled yet.'
                    : 'You have no upcoming property inspections.'
                  }
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="pending" className="space-y-6">
          {pendingBookings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pendingBookings.map(renderBookingCard)}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <AlertCircle className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No Pending Payments</h3>
                <p className="text-muted-foreground">
                  All inspection bookings have been paid for.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          {pastBookings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pastBookings.map(renderBookingCard)}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <CheckCircle className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No Inspection History</h3>
                <p className="text-muted-foreground">
                  {isAgent 
                    ? 'No completed inspections yet.'
                    : 'You have no inspection history yet.'
                  }
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};