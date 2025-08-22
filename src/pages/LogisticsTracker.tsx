import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Loader } from '@googlemaps/js-api-loader';
import { 
  Search, 
  MapPin, 
  Truck, 
  Clock, 
  Phone, 
  MessageCircle,
  Navigation,
  CheckCircle,
  AlertCircle,
  Package
} from 'lucide-react';

interface Booking {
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
  driver_location_lat?: number;
  driver_location_lng?: number;
  estimated_arrival?: string;
  created_at: string;
  provider: {
    company_name: string;
    phone: string;
  };
}

interface TrackingEvent {
  id: string;
  booking_id: string;
  event_type: string;
  event_description: string;
  location_lat?: number;
  location_lng?: number;
  created_at: string;
}

export default function LogisticsTracker() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [trackingEvents, setTrackingEvents] = useState<TrackingEvent[]>([]);
  const [searchRef, setSearchRef] = useState('');
  const [loading, setLoading] = useState(false);
  
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);
  const driverMarker = useRef<google.maps.Marker | null>(null);
  const routeRenderer = useRef<google.maps.DirectionsRenderer | null>(null);
  
  const { toast } = useToast();

  useEffect(() => {
    fetchUserBookings();
    initializeMap();
  }, []);

  useEffect(() => {
    if (selectedBooking) {
      fetchTrackingEvents(selectedBooking.id);
      updateMapWithBooking(selectedBooking);
      
      // Set up real-time tracking
      const channel = supabase
        .channel(`booking_${selectedBooking.id}`)
        .on('postgres_changes', 
          { 
            event: 'UPDATE', 
            schema: 'public', 
            table: 'logistics_bookings',
            filter: `id=eq.${selectedBooking.id}`
          }, 
          (payload) => {
            const updatedBooking = payload.new as Booking;
            setSelectedBooking(updatedBooking);
            updateDriverLocation(updatedBooking);
          }
        )
        .on('postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'booking_tracking_events',
            filter: `booking_id=eq.${selectedBooking.id}`
          },
          (payload) => {
            const newEvent = payload.new as TrackingEvent;
            setTrackingEvents(prev => [newEvent, ...prev]);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [selectedBooking]);

  const initializeMap = async () => {
    try {
      const loader = new Loader({
        apiKey: 'YOUR_GOOGLE_MAPS_API_KEY', // Replace with actual API key
        version: 'weekly',
        libraries: ['places']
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
          suppressMarkers: true,
          polylineOptions: {
            strokeColor: '#2ecc71',
            strokeWeight: 4
          }
        });
        routeRenderer.current.setMap(mapInstance.current);
      }
    } catch (error) {
      console.error('Error loading Google Maps:', error);
    }
  };

  const fetchUserBookings = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('logistics_bookings')
        .select(`
          *,
          provider:logistics_providers(company_name, phone)
        `)
        .eq('customer_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBookings(data || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast({
        title: 'Error',
        description: 'Failed to load your bookings',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTrackingEvents = async (bookingId: string) => {
    try {
      const { data, error } = await supabase
        .from('booking_tracking_events')
        .select('*')
        .eq('booking_id', bookingId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTrackingEvents(data || []);
    } catch (error) {
      console.error('Error fetching tracking events:', error);
    }
  };

  const searchBooking = async () => {
    if (!searchRef.trim()) return;
    
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('logistics_bookings')
        .select(`
          *,
          provider:logistics_providers(company_name, phone)
        `)
        .eq('booking_reference', searchRef.trim())
        .single();

      if (error) throw error;
      
      if (data) {
        setSelectedBooking(data);
        setBookings([data]);
      } else {
        toast({
          title: 'Not Found',
          description: 'No booking found with this reference',
          variant: 'destructive'
        });
      }
    } catch (error) {
      toast({
        title: 'Not Found',
        description: 'No booking found with this reference',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const updateMapWithBooking = async (booking: Booking) => {
    if (!mapInstance.current) return;

    try {
      const directionsService = new google.maps.DirectionsService();
      
      const request: google.maps.DirectionsRequest = {
        origin: booking.pickup_address,
        destination: booking.delivery_address,
        travelMode: google.maps.TravelMode.DRIVING
      };

      directionsService.route(request, (result, status) => {
        if (status === 'OK' && result && routeRenderer.current) {
          routeRenderer.current.setDirections(result);
        }
      });

      updateDriverLocation(booking);
    } catch (error) {
      console.error('Error updating map:', error);
    }
  };

  const updateDriverLocation = (booking: Booking) => {
    if (!mapInstance.current || !booking.driver_location_lat || !booking.driver_location_lng) return;

    const driverPosition = {
      lat: booking.driver_location_lat,
      lng: booking.driver_location_lng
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

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Navigation className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">Track Your Shipment</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Real-time tracking for your logistics and moving services
          </p>
        </div>

        {/* Search */}
        <Card className="card-elevated mb-8">
          <CardContent className="p-6">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Enter booking reference (e.g., LB20240101-1234)"
                  className="pl-9"
                  value={searchRef}
                  onChange={(e) => setSearchRef(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && searchBooking()}
                />
              </div>
              <Button onClick={searchBooking} disabled={loading}>
                Track Shipment
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Bookings List */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Your Bookings</h2>
            
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-4">
                      <div className="h-20 bg-muted rounded"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : bookings.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                  <p className="text-muted-foreground">No bookings found</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {bookings.map(booking => (
                  <Card 
                    key={booking.id} 
                    className={`cursor-pointer transition-all ${
                      selectedBooking?.id === booking.id 
                        ? 'ring-2 ring-primary' 
                        : 'hover:shadow-md'
                    }`}
                    onClick={() => setSelectedBooking(booking)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="font-medium">{booking.booking_reference}</div>
                          <div className="text-sm text-muted-foreground">
                            {booking.provider.company_name}
                          </div>
                        </div>
                        <Badge variant={getStatusColor(booking.status)}>
                          {getStatusIcon(booking.status)}
                          <span className="ml-1 capitalize">{booking.status.replace('_', ' ')}</span>
                        </Badge>
                      </div>
                      
                      <div className="text-sm space-y-1">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3 h-3 text-muted-foreground" />
                          <span className="truncate">{booking.pickup_address}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Navigation className="w-3 h-3 text-muted-foreground" />
                          <span className="truncate">{booking.delivery_address}</span>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-muted-foreground">
                            {new Date(booking.pickup_date).toLocaleDateString()}
                          </span>
                          <span className="font-medium">
                            {formatCurrency(booking.total_amount)}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Tracking Details */}
          <div className="lg:col-span-2">
            {selectedBooking ? (
              <Tabs defaultValue="map" className="space-y-6">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="map">Live Map</TabsTrigger>
                  <TabsTrigger value="timeline">Timeline</TabsTrigger>
                  <TabsTrigger value="details">Details</TabsTrigger>
                </TabsList>

                <TabsContent value="map">
                  <Card className="card-elevated">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <MapPin className="w-5 h-5" />
                        Live Tracking
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-96 rounded-lg border overflow-hidden mb-4">
                        <div ref={mapRef} className="w-full h-full" />
                      </div>
                      
                      {selectedBooking.driver_name && (
                        <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                          <div>
                            <div className="font-medium">{selectedBooking.driver_name}</div>
                            <div className="text-sm text-muted-foreground">
                              {selectedBooking.estimated_arrival && 
                                `ETA: ${selectedBooking.estimated_arrival}`
                              }
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline">
                              <Phone className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline">
                              <MessageCircle className="w-4 h-4" />
                            </Button>
                          </div>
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
                    <CardContent className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h4 className="font-medium mb-3">Service Information</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Reference:</span>
                              <span className="font-mono">{selectedBooking.booking_reference}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Provider:</span>
                              <span>{selectedBooking.provider.company_name}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Status:</span>
                              <Badge variant={getStatusColor(selectedBooking.status)}>
                                {selectedBooking.status.replace('_', ' ')}
                              </Badge>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Amount:</span>
                              <span className="font-medium">
                                {formatCurrency(selectedBooking.total_amount)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-medium mb-3">Contact Information</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Provider Phone:</span>
                              <span>{selectedBooking.provider.phone}</span>
                            </div>
                            {selectedBooking.driver_name && (
                              <>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Driver:</span>
                                  <span>{selectedBooking.driver_name}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Driver Phone:</span>
                                  <span>{selectedBooking.driver_phone}</span>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            ) : (
              <Card className="card-elevated">
                <CardContent className="p-12 text-center">
                  <Truck className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                  <h3 className="text-lg font-semibold mb-2">Select a Booking</h3>
                  <p className="text-muted-foreground">
                    Choose a booking from the list to view tracking details
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}