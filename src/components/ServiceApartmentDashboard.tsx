import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Home, 
  Calendar, 
  CreditCard, 
  MapPin, 
  Clock, 
  DollarSign,
  AlertCircle,
  CheckCircle,
  XCircle,
  Wallet,
  MessageSquare
} from 'lucide-react';
import { useServiceApartments, ServiceApartmentBooking } from '@/hooks/useServiceApartments';

export const ServiceApartmentDashboard = () => {
  const { 
    bookings, 
    loading, 
    error, 
    updateBookingStatus, 
    reportDamage, 
    getBookingsByStatus 
  } = useServiceApartments();

  const [selectedBooking, setSelectedBooking] = useState<ServiceApartmentBooking | null>(null);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusColor = (status: ServiceApartmentBooking['booking_status']) => {
    switch (status) {
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'checked_in': return 'bg-green-100 text-green-800';
      case 'checked_out': return 'bg-purple-100 text-purple-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCautionStatusColor = (status: ServiceApartmentBooking['caution_fee_status']) => {
    switch (status) {
      case 'held': return 'bg-yellow-100 text-yellow-800';
      case 'refunded': return 'bg-green-100 text-green-800';
      case 'forfeited': return 'bg-red-100 text-red-800';
      case 'partial_refund': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const renderBookingCard = (booking: ServiceApartmentBooking) => (
    <Card key={booking.id} className="cursor-pointer hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="font-semibold">{booking.properties?.title}</h3>
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {booking.properties?.location}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Ref: {booking.booking_reference}
            </p>
          </div>
          <div className="text-right">
            <Badge className={getStatusColor(booking.booking_status)}>
              {booking.booking_status}
            </Badge>
            <div className="text-sm font-semibold mt-1">
              {formatCurrency(booking.total_amount)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <Calendar className="h-3 w-3" />
              Check-in
            </div>
            <div className="font-medium">
              {new Date(booking.check_in_date).toLocaleDateString()}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <Calendar className="h-3 w-3" />
              Check-out
            </div>
            <div className="font-medium">
              {new Date(booking.check_out_date).toLocaleDateString()}
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center mt-3 pt-3 border-t">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{booking.duration_days} nights</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-muted-foreground" />
            <Badge className={getCautionStatusColor(booking.caution_fee_status)} variant="outline">
              Caution: {booking.caution_fee_status}
            </Badge>
          </div>
        </div>

        {booking.damage_reported && (
          <Alert className="mt-3">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              Damage reported: {booking.damage_description}
            </AlertDescription>
          </Alert>
        )}

        <div className="flex gap-2 mt-3">
          {booking.booking_status === 'confirmed' && (
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => updateBookingStatus(booking.id, 'checked_in')}
            >
              <CheckCircle className="h-4 w-4 mr-1" />
              Check In
            </Button>
          )}
          
          {booking.booking_status === 'checked_in' && (
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => updateBookingStatus(booking.id, 'checked_out')}
            >
              <XCircle className="h-4 w-4 mr-1" />
              Check Out
            </Button>
          )}

          <Button 
            size="sm" 
            variant="ghost"
            onClick={() => setSelectedBooking(booking)}
          >
            View Details
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  const confirmedBookings = getBookingsByStatus('confirmed');
  const activeBookings = getBookingsByStatus('checked_in');
  const completedBookings = getBookingsByStatus('completed').concat(getBookingsByStatus('checked_out'));
  const cancelledBookings = getBookingsByStatus('cancelled');

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Home className="h-6 w-6" />
        <h1 className="text-2xl font-bold">My Service Apartment Bookings</h1>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              <div>
                <div className="text-2xl font-bold">{confirmedBookings.length}</div>
                <div className="text-sm text-muted-foreground">Upcoming</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <div className="text-2xl font-bold">{activeBookings.length}</div>
                <div className="text-sm text-muted-foreground">Active Stay</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Home className="h-5 w-5 text-purple-600" />
              <div>
                <div className="text-2xl font-bold">{completedBookings.length}</div>
                <div className="text-sm text-muted-foreground">Completed</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-emerald-600" />
              <div>
                <div className="text-2xl font-bold">
                  {formatCurrency(bookings.reduce((sum, b) => sum + b.total_amount, 0))}
                </div>
                <div className="text-sm text-muted-foreground">Total Spent</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bookings Tabs */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList>
          <TabsTrigger value="all">All Bookings ({bookings.length})</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming ({confirmedBookings.length})</TabsTrigger>
          <TabsTrigger value="active">Active ({activeBookings.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completedBookings.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {bookings.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Home className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No Service Apartment Bookings</h3>
                <p className="text-muted-foreground">
                  You haven't made any service apartment bookings yet. Browse available properties to get started!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bookings.map(renderBookingCard)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="upcoming" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {confirmedBookings.map(renderBookingCard)}
          </div>
        </TabsContent>

        <TabsContent value="active" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeBookings.map(renderBookingCard)}
          </div>
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {completedBookings.map(renderBookingCard)}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};