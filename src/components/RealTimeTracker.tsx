import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Loader } from '@googlemaps/js-api-loader';
import { 
  MapPin, 
  Truck, 
  Phone, 
  MessageCircle,
  Navigation,
  CheckCircle,
  AlertCircle,
  Package,
  Clock,
  User,
  Route
} from 'lucide-react';

interface TrackingProps {
  bookingId: string;
  isProvider?: boolean;
}

interface BookingData {
  id: string;
  booking_reference: string;
  status: string;
  pickup_address: string;
  delivery_address: string;
  pickup_date: string;
  pickup_time: string;
  total_amount: number;
  driver_name?: string;
  driver_phone?: string;
  current_lat?: number;
  current_lng?: number;
  estimated_arrival?: string;
  tracking_url?: string;
  provider: {
    company_name: string;
    phone: string;
    is_api_provider?: boolean;
  };
}

interface TrackingEvent {
  id: string;
  event_type: string;
  event_description: string;
  location_lat?: number;
  location_lng?: number;
  created_at: string;
}

export const RealTimeTracker: React.FC<TrackingProps> = ({ 
  bookingId, 
  isProvider = false 
}) => {
  const [booking, setBooking] = useState<BookingData | null>(null);
  const [trackingEvents, setTrackingEvents] = useState<TrackingEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [mapLoaded, setMapLoaded] = useState(false);
  
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);
  const driverMarker = useRef<google.maps.Marker | null>(null);
  const routeRenderer = useRef<google.maps.DirectionsRenderer | null>(null);
  
  const { toast } = useToast();

  useEffect(() => {
    fetchBookingData();
    initializeMap();
    setupRealTimeUpdates();
  }, [bookingId]);

  const fetchBookingData = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('logistics_bookings')
        .select(`
          *,
          logistics_providers!inner(company_name, phone)
        `)
        .eq('id', bookingId)
        .single();

      if (error) throw error;
      
      // Transform the data to match our interface
      const transformedData = {
        ...data,
        provider: {
          company_name: data.logistics_providers?.company_name || 'Unknown Provider',
          phone: data.logistics_providers?.phone || '',
          is_api_provider: false // Default for now
        }
      };
      
      setBooking(transformedData);
      
      // Fetch tracking events
      const { data: events, error: eventsError } = await supabase
        .from('booking_tracking_events')
        .select('*')
        .eq('booking_id', bookingId)
        .order('created_at', { ascending: false });

      if (eventsError) throw eventsError;
      setTrackingEvents(events || []);

    } catch (error) {
      console.error('Error fetching booking data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load tracking information',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const initializeMap = async () => {
    try {
      const loader = new Loader({
        apiKey: 'AIzaSyBqA_hKwWKoF8OQwUcKQ8cGxjZfD_KNvF0', // Add your Google Maps API key
        version: 'weekly',
        libraries: ['places', 'geometry']
      });

      await loader.load();
      
      if (mapRef.current) {
        mapInstance.current = new google.maps.Map(mapRef.current, {
          center: { lat: 6.5244, lng: 3.3792 }, // Lagos, Nigeria
          zoom: 12,
          styles: [
            {
              featureType: 'poi',
              elementType: 'labels',
              stylers: [{ visibility: 'off' }]
            }
          ]
        });

        routeRenderer.current = new google.maps.DirectionsRenderer({
          suppressMarkers: false,
          polylineOptions: {
            strokeColor: 'hsl(var(--primary))',
            strokeWeight: 4
          }
        });
        routeRenderer.current.setMap(mapInstance.current);
        setMapLoaded(true);
      }
    } catch (error) {
      console.error('Error loading Google Maps:', error);
      toast({
        title: 'Map Error',
        description: 'Failed to load map. Please refresh the page.',
        variant: 'destructive'
      });
    }
  };

  const setupRealTimeUpdates = () => {
    // Listen for booking updates
    const bookingChannel = supabase
      .channel(`booking_${bookingId}`)
      .on('postgres_changes', 
        { 
          event: 'UPDATE', 
          schema: 'public', 
          table: 'logistics_bookings',
          filter: `id=eq.${bookingId}`
        }, 
        (payload) => {
          const updatedBooking = payload.new as BookingData;
          setBooking(updatedBooking);
          updateMapWithLocation(updatedBooking);
        }
      )
      .on('postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'booking_tracking_events',
          filter: `booking_id=eq.${bookingId}`
        },
        (payload) => {
          const newEvent = payload.new as TrackingEvent;
          setTrackingEvents(prev => [newEvent, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(bookingChannel);
    };
  };

  const updateMapWithLocation = async (bookingData: BookingData) => {
    if (!mapInstance.current || !mapLoaded) return;

    try {
      // If it's an API provider with tracking URL, show embedded tracking
      if (bookingData.provider.is_api_provider && bookingData.tracking_url) {
        return; // API provider tracking handled separately
      }

      // Update route
      if (bookingData.pickup_address && bookingData.delivery_address) {
        const directionsService = new google.maps.DirectionsService();
        
        const request: google.maps.DirectionsRequest = {
          origin: bookingData.pickup_address,
          destination: bookingData.delivery_address,
          travelMode: google.maps.TravelMode.DRIVING
        };

        directionsService.route(request, (result, status) => {
          if (status === 'OK' && result && routeRenderer.current) {
            routeRenderer.current.setDirections(result);
          }
        });
      }

      // Update driver location if available
      if (bookingData.current_lat && bookingData.current_lng) {
        const driverPosition = {
          lat: bookingData.current_lat,
          lng: bookingData.current_lng
        };

        if (driverMarker.current) {
          driverMarker.current.setPosition(driverPosition);
        } else {
          driverMarker.current = new google.maps.Marker({
            position: driverPosition,
            map: mapInstance.current,
            title: 'Driver Location',
            icon: {
              url: 'https://maps.google.com/mapfiles/ms/icons/truck.png',
              scaledSize: new google.maps.Size(32, 32)
            }
          });
        }

        // Center map on driver location
        mapInstance.current.setCenter(driverPosition);
      }
    } catch (error) {
      console.error('Error updating map:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return 'secondary';
      case 'confirmed': return 'default';
      case 'picked_up': return 'default';
      case 'in_transit': return 'default';
      case 'delivered': return 'default';
      case 'cancelled': return 'destructive';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'confirmed': return <CheckCircle className="w-4 h-4" />;
      case 'picked_up': return <Package className="w-4 h-4" />;
      case 'in_transit': return <Truck className="w-4 h-4" />;
      case 'delivered': return <CheckCircle className="w-4 h-4" />;
      case 'cancelled': return <AlertCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <Card className="card-elevated">
        <CardContent className="p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading tracking information...</p>
        </CardContent>
      </Card>
    );
  }

  if (!booking) {
    return (
      <Card className="card-elevated">
        <CardContent className="p-8 text-center">
          <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
          <p className="text-muted-foreground">Booking not found</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="card-elevated">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Navigation className="w-5 h-5" />
                {booking.booking_reference}
              </CardTitle>
              <p className="text-muted-foreground">{booking.provider.company_name}</p>
            </div>
            <Badge variant={getStatusColor(booking.status)}>
              {getStatusIcon(booking.status)}
              <span className="ml-1 capitalize">{booking.status.replace('_', ' ')}</span>
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Pickup</p>
                <p className="text-xs text-muted-foreground">{booking.pickup_address}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Route className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Delivery</p>
                <p className="text-xs text-muted-foreground">{booking.delivery_address}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Package className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Amount</p>
                <p className="text-xs text-muted-foreground">{formatCurrency(booking.total_amount)}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tracking Content */}
      <Tabs defaultValue="map" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="map">Live Map</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
        </TabsList>

        <TabsContent value="map">
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>Real-time Location</CardTitle>
            </CardHeader>
            <CardContent>
              {booking.provider.is_api_provider && booking.tracking_url ? (
                // API Provider Tracking
                <div className="space-y-4">
                  <div className="h-96 rounded-lg border overflow-hidden">
                    <iframe
                      src={booking.tracking_url}
                      className="w-full h-full"
                      title="Tracking Map"
                    />
                  </div>
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      This shipment is handled by our API partner. 
                      Live tracking is provided through their system.
                    </p>
                  </div>
                </div>
              ) : (
                // Local Provider Tracking
                <div className="space-y-4">
                  <div className="h-96 rounded-lg border overflow-hidden">
                    <div ref={mapRef} className="w-full h-full" />
                  </div>
                  
                  {booking.driver_name && (
                    <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                      <div>
                        <div className="font-medium flex items-center gap-2">
                          <User className="w-4 h-4" />
                          {booking.driver_name}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {booking.estimated_arrival && 
                            `ETA: ${new Date(booking.estimated_arrival).toLocaleTimeString()}`
                          }
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {booking.driver_phone && (
                          <Button size="sm" variant="outline" asChild>
                            <a href={`tel:${booking.driver_phone}`}>
                              <Phone className="w-4 h-4" />
                            </a>
                          </Button>
                        )}
                        <Button size="sm" variant="outline">
                          <MessageCircle className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="timeline">
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>Tracking Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {trackingEvents.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No tracking events yet
                  </p>
                ) : (
                  trackingEvents.map((event, index) => (
                    <div key={event.id} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-3 h-3 bg-primary rounded-full" />
                        {index < trackingEvents.length - 1 && (
                          <div className="w-0.5 h-8 bg-border mt-2" />
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="font-medium">{event.event_description}</div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(event.created_at).toLocaleString()}
                        </div>
                        {event.location_lat && event.location_lng && (
                          <div className="text-xs text-muted-foreground">
                            Location: {event.location_lat.toFixed(6)}, {event.location_lng.toFixed(6)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="details">
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle>Booking Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Pickup Information</h4>
                    <p className="text-sm text-muted-foreground">{booking.pickup_address}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(booking.pickup_date).toLocaleDateString()} at {booking.pickup_time}
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Provider</h4>
                    <p className="text-sm text-muted-foreground">{booking.provider.company_name}</p>
                    <p className="text-sm text-muted-foreground">{booking.provider.phone}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Delivery Information</h4>
                    <p className="text-sm text-muted-foreground">{booking.delivery_address}</p>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Cost</h4>
                    <p className="text-lg font-bold text-primary">
                      {formatCurrency(booking.total_amount)}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};