import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ProviderRankingDashboard } from '@/components/ProviderRankingDashboard';
import { 
  Truck, 
  Plus, 
  Calendar, 
  DollarSign, 
  Star, 
  Settings,
  BarChart3,
  Users,
  Package,
  Clock,
  CheckCircle,
  AlertCircle,
  Edit,
  Trash2,
  Trophy
} from 'lucide-react';

interface Provider {
  id: string;
  company_name: string;
  contact_person: string;
  phone: string;
  email: string;
  description: string;
  service_areas: string[];
  rating: number;
  total_reviews: number;
  total_completed_jobs: number;
  is_verified: boolean;
  subscription_tier: string;
}

interface Vehicle {
  id: string;
  provider_id: string;
  vehicle_type: string;
  capacity_weight_kg: number;
  license_plate: string;
  base_price: number;
  price_per_km: number;
  fuel_surcharge: number;
  is_available: boolean;
  created_at: string;
}

interface Booking {
  id: string;
  booking_reference: string;
  status: string;
  pickup_address: string;
  delivery_address: string;
  pickup_date: string;
  total_amount: number;
  customer_name: string;
  customer_phone: string;
  created_at: string;
}

export default function LogisticsProviderDashboard() {
  const [provider, setProvider] = useState<Provider | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  
  const [vehicleForm, setVehicleForm] = useState({
    vehicle_type: '',
    capacity_kg: '',
    license_plate: '',
    base_price: '',
    price_per_km: '',
    fuel_surcharge: ''
  });

  const { toast } = useToast();

  const vehicleTypes = [
    { id: 'motorcycle', name: 'Motorcycle', icon: '🏍️' },
    { id: 'small_van', name: 'Small Van', icon: '🚐' },
    { id: 'medium_truck', name: 'Medium Truck', icon: '🚚' },
    { id: 'large_truck', name: 'Large Truck', icon: '🚛' },
    { id: 'container_truck', name: 'Container Truck', icon: '🚛' }
  ];

  useEffect(() => {
    fetchProviderData();
  }, []);

  const fetchProviderData = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch provider profile
      const { data: providerData, error: providerError } = await supabase
        .from('logistics_providers')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (providerError && providerError.code !== 'PGRST116') throw providerError;
      
      if (providerData) {
        setProvider(providerData);
        
        // Fetch vehicles
        const { data: vehiclesData, error: vehiclesError } = await supabase
          .from('vehicles')
          .select('*')
          .eq('provider_id', providerData.id)
          .order('created_at', { ascending: false });

        if (vehiclesError) throw vehiclesError;
        setVehicles(vehiclesData || []);

        // Fetch bookings with contact names
        const { data: bookingsData, error: bookingsError } = await supabase
          .from('logistics_bookings')
          .select('*, pickup_contact_name, pickup_contact_phone')
          .eq('provider_id', providerData.id)
          .order('created_at', { ascending: false })
          .limit(10);

        if (bookingsError) throw bookingsError;
        
        // Map to match interface
        const mappedBookings = (bookingsData || []).map(booking => ({
          ...booking,
          customer_name: booking.pickup_contact_name,
          customer_phone: booking.pickup_contact_phone
        }));
        
        setBookings(mappedBookings);
      }
    } catch (error) {
      console.error('Error fetching provider data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load provider data',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddVehicle = async () => {
    if (!provider) return;

    try {
      const vehicleData = {
        provider_id: provider.id,
        vehicle_type: vehicleForm.vehicle_type,
        capacity_volume_cbm: 1,
        capacity_weight_kg: parseInt(vehicleForm.capacity_kg),
        make_model: vehicleForm.license_plate,
        license_plate: vehicleForm.license_plate,
        base_price: parseFloat(vehicleForm.base_price),
        price_per_km: parseFloat(vehicleForm.price_per_km),
        fuel_surcharge: parseFloat(vehicleForm.fuel_surcharge),
        is_available: true
      };

      const { error } = await supabase
        .from('vehicles')
        .insert([vehicleData]);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Vehicle added successfully'
      });

      setShowAddVehicle(false);
      setVehicleForm({
        vehicle_type: '',
        capacity_kg: '',
        license_plate: '',
        base_price: '',
        price_per_km: '',
        fuel_surcharge: ''
      });
      
      fetchProviderData();
    } catch (error) {
      console.error('Error adding vehicle:', error);
      toast({
        title: 'Error',
        description: 'Failed to add vehicle',
        variant: 'destructive'
      });
    }
  };

  const handleUpdateBookingStatus = async (bookingId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('logistics_bookings')
        .update({ status: newStatus })
        .eq('id', bookingId);

      if (error) throw error;

      // Add tracking event
      await supabase
        .from('booking_tracking_events')
        .insert([{
          booking_id: bookingId,
          event_type: newStatus,
          event_description: `Status updated to ${newStatus.replace('_', ' ')}`
        }]);

      toast({
        title: 'Success',
        description: 'Booking status updated successfully'
      });

      fetchProviderData();
    } catch (error) {
      console.error('Error updating booking status:', error);
      toast({
        title: 'Error',
        description: 'Failed to update booking status',
        variant: 'destructive'
      });
    }
  };

  const toggleVehicleAvailability = async (vehicleId: string, isAvailable: boolean) => {
    try {
      const { error } = await supabase
        .from('vehicles')
        .update({ is_available: !isAvailable })
        .eq('id', vehicleId);

      if (error) throw error;

      toast({
        title: 'Success',
        description: `Vehicle ${!isAvailable ? 'activated' : 'deactivated'} successfully`
      });

      fetchProviderData();
    } catch (error) {
      console.error('Error updating vehicle availability:', error);
      toast({
        title: 'Error',
        description: 'Failed to update vehicle availability',
        variant: 'destructive'
      });
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mb-4 mx-auto"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <Truck className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
            <h3 className="text-lg font-semibold mb-2">No Provider Profile</h3>
            <p className="text-muted-foreground mb-4">
              You need to create a logistics provider profile to access this dashboard.
            </p>
            <Button>Create Provider Profile</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">{provider.company_name}</h1>
            <p className="text-muted-foreground">Logistics Provider Dashboard</p>
          </div>
          <div className="flex items-center gap-2">
            {provider.is_verified && (
              <Badge variant="default">
                <CheckCircle className="w-3 h-3 mr-1" />
                Verified
              </Badge>
            )}
            <Badge variant="outline" className="capitalize">
              {provider.subscription_tier}
            </Badge>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="card-elevated">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Jobs</p>
                  <p className="text-2xl font-bold">{provider.total_completed_jobs}</p>
                </div>
                <Package className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Vehicles</p>
                  <p className="text-2xl font-bold">
                    {vehicles.filter(v => v.is_available).length}
                  </p>
                </div>
                <Truck className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Rating</p>
                  <div className="flex items-center gap-1">
                    <p className="text-2xl font-bold">{provider.rating.toFixed(1)}</p>
                    <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  </div>
                </div>
                <Users className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="card-elevated">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">This Month</p>
                  <p className="text-2xl font-bold">
                    {formatCurrency(
                      bookings
                        .filter(b => new Date(b.created_at).getMonth() === new Date().getMonth())
                        .reduce((sum, b) => sum + b.total_amount, 0)
                    )}
                  </p>
                </div>
                <DollarSign className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="bookings" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
            <TabsTrigger value="vehicles">Fleet</TabsTrigger>
            <TabsTrigger value="ranking">My Ranking</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="bookings">
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle>Recent Bookings</CardTitle>
              </CardHeader>
              <CardContent>
                {bookings.length === 0 ? (
                  <div className="text-center py-8">
                    <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                    <p className="text-muted-foreground">No bookings yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bookings.map(booking => (
                      <div key={booking.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <div className="font-medium">{booking.booking_reference}</div>
                            <div className="text-sm text-muted-foreground">
                              {booking.customer_name} • {booking.customer_phone}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={getStatusColor(booking.status)}>
                              {booking.status.replace('_', ' ')}
                            </Badge>
                            <span className="font-medium">
                              {formatCurrency(booking.total_amount)}
                            </span>
                          </div>
                        </div>

                        <div className="text-sm space-y-1 mb-3">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            <div>From: {booking.pickup_address}</div>
                            <div>To: {booking.delivery_address}</div>
                          </div>
                          <div>Date: {new Date(booking.pickup_date).toLocaleDateString()}</div>
                        </div>

                        {booking.status !== 'delivered' && booking.status !== 'cancelled' && (
                          <div className="flex gap-2">
                            {booking.status === 'pending' && (
                              <Button 
                                size="sm" 
                                onClick={() => handleUpdateBookingStatus(booking.id, 'confirmed')}
                              >
                                Confirm
                              </Button>
                            )}
                            {booking.status === 'confirmed' && (
                              <Button 
                                size="sm" 
                                onClick={() => handleUpdateBookingStatus(booking.id, 'picked_up')}
                              >
                                Mark Picked Up
                              </Button>
                            )}
                            {booking.status === 'picked_up' && (
                              <Button 
                                size="sm" 
                                onClick={() => handleUpdateBookingStatus(booking.id, 'in_transit')}
                              >
                                In Transit
                              </Button>
                            )}
                            {booking.status === 'in_transit' && (
                              <Button 
                                size="sm" 
                                onClick={() => handleUpdateBookingStatus(booking.id, 'delivered')}
                              >
                                Mark Delivered
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="vehicles">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">Fleet Management</h2>
                <Dialog open={showAddVehicle} onOpenChange={setShowAddVehicle}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Vehicle
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Vehicle</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="vehicle-type">Vehicle Type</Label>
                        <Select value={vehicleForm.vehicle_type} onValueChange={(value) => 
                          setVehicleForm(prev => ({ ...prev, vehicle_type: value }))
                        }>
                          <SelectTrigger>
                            <SelectValue placeholder="Select vehicle type" />
                          </SelectTrigger>
                          <SelectContent>
                            {vehicleTypes.map(type => (
                              <SelectItem key={type.id} value={type.id}>
                                <div className="flex items-center gap-2">
                                  <span>{type.icon}</span>
                                  {type.name}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="capacity">Capacity (kg)</Label>
                          <Input
                            id="capacity"
                            type="number"
                            value={vehicleForm.capacity_kg}
                            onChange={(e) => setVehicleForm(prev => ({ ...prev, capacity_kg: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="license">License Plate</Label>
                          <Input
                            id="license"
                            value={vehicleForm.license_plate}
                            onChange={(e) => setVehicleForm(prev => ({ ...prev, license_plate: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="base-price">Base Price (₦)</Label>
                          <Input
                            id="base-price"
                            type="number"
                            value={vehicleForm.base_price}
                            onChange={(e) => setVehicleForm(prev => ({ ...prev, base_price: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="price-per-km">Price/km (₦)</Label>
                          <Input
                            id="price-per-km"
                            type="number"
                            step="0.01"
                            value={vehicleForm.price_per_km}
                            onChange={(e) => setVehicleForm(prev => ({ ...prev, price_per_km: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="fuel-surcharge">Fuel Surcharge (₦/km)</Label>
                          <Input
                            id="fuel-surcharge"
                            type="number"
                            step="0.01"
                            value={vehicleForm.fuel_surcharge}
                            onChange={(e) => setVehicleForm(prev => ({ ...prev, fuel_surcharge: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setShowAddVehicle(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleAddVehicle}>
                          Add Vehicle
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {vehicles.map(vehicle => {
                  const vehicleType = vehicleTypes.find(t => t.id === vehicle.vehicle_type);
                  return (
                    <Card key={vehicle.id} className="card-elevated">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">{vehicleType?.icon}</span>
                            <div>
                              <div className="font-medium">{vehicleType?.name}</div>
                              <div className="text-sm text-muted-foreground">
                                {vehicle.license_plate}
                              </div>
                            </div>
                          </div>
                          <Badge variant={vehicle.is_available ? 'default' : 'secondary'}>
                            {vehicle.is_available ? 'Available' : 'Inactive'}
                          </Badge>
                        </div>

                        <div className="space-y-2 text-sm mb-4">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Capacity:</span>
                            <span>{vehicle.capacity_weight_kg}kg</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Base Price:</span>
                            <span>{formatCurrency(vehicle.base_price)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Per km:</span>
                            <span>{formatCurrency(vehicle.price_per_km)}</span>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant={vehicle.is_available ? 'secondary' : 'default'}
                            onClick={() => toggleVehicleAvailability(vehicle.id, vehicle.is_available)}
                          >
                            {vehicle.is_available ? 'Deactivate' : 'Activate'}
                          </Button>
                          <Button size="sm" variant="outline">
                            <Edit className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle>Monthly Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <BarChart3 className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                    Analytics coming soon
                  </div>
                </CardContent>
              </Card>

              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle>Customer Reviews</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <Star className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                    Reviews management coming soon
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="ranking">
            {provider && (
              <ProviderRankingDashboard providerId={provider.id} />
            )}
          </TabsContent>

          <TabsContent value="settings">
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle>Provider Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <Settings className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                  Settings panel coming soon
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}