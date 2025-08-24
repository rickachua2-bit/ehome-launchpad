import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useLocationTracking } from '@/hooks/useLocationTracking';
import { 
  MapPin, 
  Truck, 
  Play, 
  Square,
  CheckCircle,
  Clock,
  AlertCircle,
  Navigation,
  Package,
  User
} from 'lucide-react';

interface ActiveBooking {
  id: string;
  booking_reference: string;
  status: string;
  pickup_address: string;
  delivery_address: string;
  pickup_date: string;
  pickup_time: string;
  total_amount: number;
  customer_id: string;
  items_description?: string;
  special_instructions?: string;
}

interface ProviderInfo {
  id: string;
  company_name: string;
  user_id: string;
}

export const ProviderTrackingDashboard = () => {
  const [activeBookings, setActiveBookings] = useState<ActiveBooking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<ActiveBooking | null>(null);
  const [provider, setProvider] = useState<ProviderInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  
  const { toast } = useToast();
  
  const {
    isTracking,
    currentLocation,
    error: trackingError,
    startTracking,
    stopTracking,
    updateLocationManually,
    requestLocationPermission,
  } = useLocationTracking(provider?.id, selectedBooking?.id);

  useEffect(() => {
    fetchProviderData();
    fetchActiveBookings();
  }, []);

  const fetchProviderData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('logistics_providers')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      setProvider(data);
    } catch (error) {
      console.error('Error fetching provider data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load provider information',
        variant: 'destructive'
      });
    }
  };

  const fetchActiveBookings = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('logistics_bookings')
        .select('*')
        .eq('provider_id', provider?.id)
        .in('status', ['confirmed', 'picked_up', 'in_transit'])
        .order('pickup_date', { ascending: true });

      if (error) throw error;
      setActiveBookings(data || []);
      
      // Auto-select first booking if none selected
      if (data && data.length > 0 && !selectedBooking) {
        setSelectedBooking(data[0]);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast({
        title: 'Error',
        description: 'Failed to load active bookings',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus: string) => {
    if (!selectedBooking) return;

    try {
      setUpdatingStatus(true);
      
      // Update booking status
      const { error: bookingError } = await supabase
        .from('logistics_bookings')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', selectedBooking.id);

      if (bookingError) throw bookingError;

      // Add tracking event
      const { error: eventError } = await supabase
        .from('booking_tracking_events')
        .insert({
          booking_id: selectedBooking.id,
          event_type: newStatus,
          event_description: getStatusDescription(newStatus) + (statusNote ? ` - ${statusNote}` : ''),
          location_lat: currentLocation?.latitude,
          location_lng: currentLocation?.longitude,
        });

      if (eventError) throw eventError;

      // If delivered, handle escrow release
      if (newStatus === 'delivered') {
        await handleDeliveryConfirmation();
      }

      // Update local state
      setSelectedBooking(prev => prev ? { ...prev, status: newStatus } : null);
      setActiveBookings(prev => 
        prev.map(booking => 
          booking.id === selectedBooking.id 
            ? { ...booking, status: newStatus }
            : booking
        )
      );

      setStatusNote('');
      
      toast({
        title: 'Status Updated',
        description: `Booking status updated to ${newStatus.replace('_', ' ')}`,
      });

    } catch (error) {
      console.error('Error updating status:', error);
      toast({
        title: 'Update Failed',
        description: 'Failed to update booking status',
        variant: 'destructive'
      });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDeliveryConfirmation = async () => {
    if (!selectedBooking) return;

    try {
      // Check if there's an escrow transaction for this booking
      const { data: escrowData, error: escrowError } = await supabase
        .from('escrow_transactions')
        .select('*')
        .eq('service_booking_id', selectedBooking.id)
        .eq('status', 'funded')
        .single();

      if (escrowError && escrowError.code !== 'PGRST116') {
        console.error('Error checking escrow:', escrowError);
        return;
      }

      if (escrowData) {
        // Mark escrow as ready for release (admin will review)
        await supabase
          .from('escrow_transactions')
          .update({
            status: 'delivered_pending_release',
            updated_at: new Date().toISOString()
          })
          .eq('id', escrowData.id);

        toast({
          title: 'Delivery Confirmed',
          description: 'Escrow funds will be released after confirmation period',
        });
      }
    } catch (error) {
      console.error('Error handling delivery confirmation:', error);
    }
  };

  const getStatusDescription = (status: string): string => {
    switch (status) {
      case 'confirmed': return 'Booking confirmed by provider';
      case 'picked_up': return 'Package picked up from sender';
      case 'in_transit': return 'Package is on the way to destination';
      case 'delivered': return 'Package delivered successfully';
      case 'cancelled': return 'Booking cancelled';
      default: return `Status updated to ${status}`;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed': return 'default';
      case 'picked_up': return 'default';
      case 'in_transit': return 'default';
      case 'delivered': return 'default';
      case 'cancelled': return 'destructive';
      default: return 'secondary';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleStartTracking = async () => {
    const hasPermission = await requestLocationPermission();
    if (hasPermission) {
      startTracking();
    } else {
      toast({
        title: 'Permission Required',
        description: 'Location permission is required for real-time tracking',
        variant: 'destructive'
      });
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-48"></div>
          <div className="h-32 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Provider Dashboard</h1>
          <p className="text-muted-foreground">
            {provider?.company_name} - Track and manage your deliveries
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={isTracking ? "default" : "secondary"}>
            <MapPin className="w-3 h-3 mr-1" />
            {isTracking ? "Tracking Active" : "Tracking Inactive"}
          </Badge>
          {currentLocation && (
            <Badge variant="outline">
              <Navigation className="w-3 h-3 mr-1" />
              GPS Connected
            </Badge>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Bookings List */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                Active Bookings ({activeBookings.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {activeBookings.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  No active bookings
                </p>
              ) : (
                <div className="space-y-3">
                  {activeBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedBooking?.id === booking.id
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      }`}
                      onClick={() => setSelectedBooking(booking)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm">
                          {booking.booking_reference}
                        </span>
                        <Badge variant={getStatusColor(booking.status)} className="text-xs">
                          {booking.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          <span className="truncate">{booking.pickup_address}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>{formatCurrency(booking.total_amount)}</span>
                          <span>{new Date(booking.pickup_date).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Tracking Controls */}
        <div className="lg:col-span-2 space-y-6">
          {selectedBooking ? (
            <>
              {/* Booking Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="w-5 h-5" />
                    {selectedBooking.booking_reference}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium mb-2">Pickup</h4>
                      <p className="text-sm text-muted-foreground">
                        {selectedBooking.pickup_address}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(selectedBooking.pickup_date).toLocaleDateString()} at {selectedBooking.pickup_time}
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Delivery</h4>
                      <p className="text-sm text-muted-foreground">
                        {selectedBooking.delivery_address}
                      </p>
                      <p className="text-sm font-medium text-primary">
                        {formatCurrency(selectedBooking.total_amount)}
                      </p>
                    </div>
                  </div>
                  
                  {selectedBooking.items_description && (
                    <div className="mt-4">
                      <h4 className="font-medium mb-2">Items</h4>
                      <p className="text-sm text-muted-foreground">
                        {selectedBooking.items_description}
                      </p>
                    </div>
                  )}
                  
                  {selectedBooking.special_instructions && (
                    <div className="mt-4">
                      <h4 className="font-medium mb-2">Special Instructions</h4>
                      <p className="text-sm text-muted-foreground">
                        {selectedBooking.special_instructions}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Location Tracking */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Navigation className="w-5 h-5" />
                    Location Tracking
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {trackingError && (
                    <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                      <p className="text-sm text-destructive">{trackingError}</p>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-4">
                    {!isTracking ? (
                      <Button onClick={handleStartTracking} className="flex items-center gap-2">
                        <Play className="w-4 h-4" />
                        Start GPS Tracking
                      </Button>
                    ) : (
                      <Button onClick={stopTracking} variant="outline" className="flex items-center gap-2">
                        <Square className="w-4 h-4" />
                        Stop Tracking
                      </Button>
                    )}
                    
                    {currentLocation && (
                      <div className="text-sm text-muted-foreground">
                        <span>Current: {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}</span>
                        {currentLocation.accuracy && (
                          <span className="ml-2">±{Math.round(currentLocation.accuracy)}m</span>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Status Updates */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    Update Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    <Button
                      variant={selectedBooking.status === 'confirmed' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleStatusUpdate('confirmed')}
                      disabled={updatingStatus}
                    >
                      <Clock className="w-4 h-4 mr-1" />
                      Confirmed
                    </Button>
                    <Button
                      variant={selectedBooking.status === 'picked_up' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleStatusUpdate('picked_up')}
                      disabled={updatingStatus}
                    >
                      <Package className="w-4 h-4 mr-1" />
                      Picked Up
                    </Button>
                    <Button
                      variant={selectedBooking.status === 'in_transit' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleStatusUpdate('in_transit')}
                      disabled={updatingStatus}
                    >
                      <Truck className="w-4 h-4 mr-1" />
                      In Transit
                    </Button>
                    <Button
                      variant={selectedBooking.status === 'delivered' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleStatusUpdate('delivered')}
                      disabled={updatingStatus}
                    >
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Delivered
                    </Button>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Status Note (Optional)</label>
                    <Textarea
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="Add a note about this status update..."
                      rows={2}
                    />
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Truck className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                <p className="text-muted-foreground">
                  Select a booking to start tracking and manage deliveries
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};