import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { RealTimeTracker } from '@/components/RealTimeTracker';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  Search, 
  MapPin,
  Navigation,
  Package,
  CheckCircle,
  AlertCircle,
  Clock,
  Truck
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
  created_at: string;
  provider: {
    company_name: string;
    phone: string;
  };
}

export default function LogisticsTracker() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [searchRef, setSearchRef] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { toast } = useToast();

  useEffect(() => {
    fetchUserBookings();
  }, []);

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
        .maybeSingle();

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
              <RealTimeTracker bookingId={selectedBooking.id} />
            ) : (
              <Card className="card-elevated">
                <CardContent className="p-8 text-center">
                  <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                  <p className="text-muted-foreground">
                    Select a booking to view tracking details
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