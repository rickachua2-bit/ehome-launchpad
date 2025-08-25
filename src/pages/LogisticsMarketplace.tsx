import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  Truck, 
  MapPin, 
  Star, 
  Clock, 
  Package, 
  Search, 
  Filter,
  Phone,
  Mail,
  CheckCircle,
  Calendar,
  DollarSign
} from 'lucide-react';
import { LogisticsBookingFlow } from '@/components/LogisticsBookingFlow';

interface LogisticsProvider {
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
  logo_url?: string;
  vehicles: Vehicle[];
}

interface Vehicle {
  id: string;
  provider_id: string;
  vehicle_type: string;
  capacity_weight_kg: number;
  base_price: number;
  price_per_km: number;
  fuel_surcharge: number;
  is_available: boolean;
}

export default function LogisticsMarketplace() {
  const [providers, setProviders] = useState<LogisticsProvider[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<LogisticsProvider | null>(null);
  const [showBookingFlow, setShowBookingFlow] = useState(false);
  const { toast } = useToast();

  const vehicleTypes = [
    { id: 'motorcycle', name: 'Motorcycle', icon: '🏍️', capacity: '0-50kg' },
    { id: 'small_van', name: 'Small Van', icon: '🚐', capacity: '50-500kg' },
    { id: 'medium_truck', name: 'Medium Truck', icon: '🚚', capacity: '500-2000kg' },
    { id: 'large_truck', name: 'Large Truck', icon: '🚛', capacity: '2000-10000kg' },
    { id: 'container_truck', name: 'Container Truck', icon: '🚛', capacity: '10000kg+' },
  ];

  const nigerianStates = [
    'Lagos', 'Abuja', 'Port Harcourt', 'Kano', 'Ibadan', 'Kaduna', 
    'Benin City', 'Jos', 'Ilorin', 'Onitsha', 'Warri', 'Calabar'
  ];

  useEffect(() => {
    fetchProvidersAndVehicles();
  }, []);

  const fetchProvidersAndVehicles = async () => {
    try {
      setLoading(true);
      
      // Fetch providers
      const { data: providersData, error: providersError } = await supabase
        .from('logistics_providers')
        .select('*')
        .eq('is_active', true)
        .eq('is_verified', true)
        .order('rating', { ascending: false });

      if (providersError) throw providersError;

      // Fetch vehicles
      const { data: vehiclesData, error: vehiclesError } = await supabase
        .from('vehicles')
        .select('*')
        .eq('is_available', true);

      if (vehiclesError) throw vehiclesError;

      // Combine providers with their vehicles
      const providersWithVehicles = (providersData || []).map(provider => ({
        ...provider,
        vehicles: (vehiclesData || []).filter(vehicle => vehicle.provider_id === provider.id)
      }));

      setProviders(providersWithVehicles);
      setVehicles(vehiclesData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to load logistics providers",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredProviders = providers.filter(provider => {
    const matchesSearch = provider.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         provider.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesLocation = !locationFilter || 
                           provider.service_areas.some(area => 
                             area.toLowerCase().includes(locationFilter.toLowerCase()));
    
    const matchesVehicleType = !vehicleTypeFilter || 
                              provider.vehicles.some(vehicle => 
                                vehicle.vehicle_type === vehicleTypeFilter);

    return matchesSearch && matchesLocation && matchesVehicleType;
  });

  const handleBookNow = (provider: LogisticsProvider) => {
    setSelectedProvider(provider);
    setShowBookingFlow(true);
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
            <Truck className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">Logistics & Moving Services</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Professional movers and logistics providers across Nigeria
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="card-elevated mb-8">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search providers..."
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <Select value={locationFilter} onValueChange={setLocationFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All locations</SelectItem>
                  {nigerianStates.map(state => (
                    <SelectItem key={state} value={state}>{state}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={vehicleTypeFilter} onValueChange={setVehicleTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Vehicle type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All vehicles</SelectItem>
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

              <Button variant="outline" onClick={() => {
                setSearchTerm('');
                setLocationFilter('');
                setVehicleTypeFilter('');
              }}>
                <Filter className="w-4 h-4 mr-2" />
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-48 bg-muted rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredProviders.length === 0 ? (
          <div className="text-center py-12">
            <Truck className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
            <h3 className="text-lg font-semibold mb-2">No Providers Found</h3>
            <p className="text-muted-foreground">
              Try adjusting your search criteria or check back later.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProviders.map(provider => (
              <Card key={provider.id} className="card-elevated hover:shadow-lg transition-all duration-300">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CardTitle className="text-lg">{provider.company_name}</CardTitle>
                        {provider.is_verified && (
                          <Badge variant="secondary" className="text-xs">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Verified
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1 mb-2">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{provider.rating.toFixed(1)}</span>
                        <span className="text-sm text-muted-foreground">
                          ({provider.total_reviews} reviews)
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                        {provider.description}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* Service Areas */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Service Areas</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {provider.service_areas.slice(0, 3).map(area => (
                        <Badge key={area} variant="outline" className="text-xs">
                          {area}
                        </Badge>
                      ))}
                      {provider.service_areas.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{provider.service_areas.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Vehicle Fleet */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Truck className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Fleet ({provider.vehicles.length})</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {[...new Set(provider.vehicles.map(v => v.vehicle_type))].slice(0, 3).map(type => {
                        const vehicleInfo = vehicleTypes.find(vt => vt.id === type);
                        return (
                          <Badge key={type} variant="secondary" className="text-xs">
                            {vehicleInfo?.icon} {vehicleInfo?.name}
                          </Badge>
                        );
                      })}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                    <div className="text-center">
                      <div className="font-semibold text-primary">{provider.total_completed_jobs}</div>
                      <div className="text-xs text-muted-foreground">Jobs Completed</div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-primary">
                        {formatCurrency(Math.min(...provider.vehicles.map(v => v.price_per_km)))}
                      </div>
                      <div className="text-xs text-muted-foreground">From /km</div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button 
                      className="flex-1"
                      onClick={() => handleBookNow(provider)}
                    >
                      <Calendar className="w-4 h-4 mr-2" />
                      Book Now
                    </Button>
                    <Button variant="outline" size="sm">
                      <Phone className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Quick Book Section */}
        <Card className="card-elevated mt-12">
          <CardHeader>
            <CardTitle className="text-center">Need a Quick Quote?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center space-y-4">
              <p className="text-muted-foreground">
                Get instant price estimates from multiple providers
              </p>
              <Button 
                size="lg" 
                className="btn-hero"
                onClick={() => setShowBookingFlow(true)}
              >
                <Package className="w-5 h-5 mr-2" />
                Get Instant Quote
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Booking Flow Dialog */}
        <Dialog open={showBookingFlow} onOpenChange={setShowBookingFlow}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedProvider ? `Book with ${selectedProvider.company_name}` : 'Get Quote'}
              </DialogTitle>
            </DialogHeader>
            <LogisticsBookingFlow 
              selectedProvider={selectedProvider}
              onClose={() => {
                setShowBookingFlow(false);
                setSelectedProvider(null);
              }}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}