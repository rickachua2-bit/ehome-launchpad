import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { 
  Truck, 
  Plus, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Star,
  Users,
  Package,
  Crown,
  BarChart3,
  Clock,
  CheckCircle,
  AlertTriangle,
  Navigation,
  Fuel,
  Route,
  Settings,
  Wrench
} from 'lucide-react';
import { useCustomAuth } from '@/hooks/useCustomAuth';

const LogisticsDashboard = () => {
  const { user } = useCustomAuth();
  const location = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('fleet');
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [serviceDate, setServiceDate] = useState('');
  const [serviceNotes, setServiceNotes] = useState('');
  const [isScheduling, setIsScheduling] = useState(false);

  // Set active tab based on route
  useEffect(() => {
    if (location.pathname === '/bookings' || location.pathname === '/dashboard/bookings') {
      setActiveTab('bookings');
    } else if (location.pathname.includes('fleet')) {
      setActiveTab('fleet');
    } else if (location.pathname.includes('performance')) {
      setActiveTab('performance');
    } else if (location.pathname.includes('maintenance')) {
      setActiveTab('maintenance');
    }
  }, [location.pathname]);

  // Mock data - in real app, this would come from API calls
  const vehicles = [
    {
      id: 1,
      name: 'Toyota Hiace (White)',
      type: 'Van',
      capacity: '1.5 tons',
      status: 'available',
      location: 'Lagos Island',
      bookings: 24,
      rating: 4.8,
      plateNumber: 'ABC-123-XY'
    },
    {
      id: 2,
      name: 'Iveco Truck (Blue)',
      type: 'Truck',
      capacity: '5 tons',
      status: 'on_trip',
      location: 'En route to Abuja',
      bookings: 18,
      rating: 4.6,
      plateNumber: 'DEF-456-ZW'
    },
    {
      id: 3,
      name: 'Mercedes Sprinter (Red)',
      type: 'Van',
      capacity: '2 tons',
      status: 'maintenance',
      location: 'Workshop - Ikeja',
      bookings: 31,
      rating: 4.9,
      plateNumber: 'GHI-789-UV'
    }
  ];

  const activeBookings = [
    {
      id: 'LB20240115001',
      customerName: 'Sarah Johnson',
      pickup: 'Victoria Island, Lagos',
      dropoff: 'Lekki Phase 1, Lagos',
      vehicleType: 'Van',
      status: 'in_progress',
      amount: 25000,
      estimatedTime: '45 mins',
      items: 'Household furniture (3 rooms)'
    },
    {
      id: 'LB20240115002',
      customerName: 'Michael Brown',
      pickup: 'Ikeja, Lagos',
      dropoff: 'Ajah, Lagos',
      vehicleType: 'Truck',
      status: 'scheduled',
      amount: 40000,
      estimatedTime: '2 hours',
      items: 'Office equipment relocation'
    }
  ];

  const stats = [
    {
      title: 'Active Vehicles',
      value: vehicles.filter(v => v.status === 'available' || v.status === 'on_trip').length.toString(),
      change: '+1 this month',
      icon: Truck,
      color: 'text-blue-600'
    },
    {
      title: 'Completed Trips',
      value: '156',
      change: '+18 this week',
      icon: CheckCircle,
      color: 'text-green-600'
    },
    {
      title: 'Revenue (30 days)',
      value: '₦850K',
      change: '+22%',
      icon: DollarSign,
      color: 'text-emerald-600'
    },
    {
      title: 'Average Rating',
      value: '4.7',
      change: '0.1 points up',
      icon: Star,
      color: 'text-yellow-600'
    }
  ];

  const subscriptionStatus = {
    plan: 'Fleet Pro',
    vehiclesUsed: 3,
    vehiclesLimit: 10,
    renewalDate: '2024-02-28',
    features: ['GPS tracking', 'Route optimization', 'Customer management', 'Earnings analytics', 'Insurance coverage']
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800';
      case 'on_trip': return 'bg-blue-100 text-blue-800';
      case 'maintenance': return 'bg-red-100 text-red-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'scheduled': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getVehicleIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'truck': return Truck;
      case 'van': return Package;
      default: return Truck;
    }
  };

  const handleScheduleService = (vehicleName: string, priority: string) => {
    setSelectedVehicle(vehicleName);
    setShowServiceModal(true);
  };

  const handleServiceSubmit = async () => {
    if (!serviceType || !serviceDate) {
      toast({
        title: 'Missing Information',
        description: 'Please select service type and date',
        variant: 'destructive'
      });
      return;
    }

    setIsScheduling(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsScheduling(false);
      setShowServiceModal(false);
      setServiceType('');
      setServiceDate('');
      setServiceNotes('');
      
      toast({
        title: 'Service Scheduled Successfully',
        description: `${serviceType} for ${selectedVehicle} has been scheduled for ${serviceDate}`,
      });
    }, 1500);
  };

  return (
    <div className="space-y-6 p-6">
      {/* Welcome Section */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Logistics Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {user?.name || 'Provider'}! Manage your fleet and track your moving services.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.change}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Subscription Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-yellow-500" />
            Subscription Status - {subscriptionStatus.plan} Plan
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <span>Vehicles Registered</span>
            <span className="font-medium">
              {subscriptionStatus.vehiclesUsed} / {subscriptionStatus.vehiclesLimit}
            </span>
          </div>
          <Progress 
            value={(subscriptionStatus.vehiclesUsed / subscriptionStatus.vehiclesLimit) * 100} 
            className="w-full"
          />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Renews on {subscriptionStatus.renewalDate}</span>
            <Button variant="outline" size="sm">
              Upgrade Plan
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2">
            {subscriptionStatus.features.map((feature, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <CheckCircle className="h-4 w-4 text-green-500" />
                {feature}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-4">
        <Button asChild className="h-16 flex-col">
          <Link to="/dashboard/logistics/vehicles/new">
            <Plus className="h-5 w-5 mb-1" />
            Add Vehicle
          </Link>
        </Button>
        <Button 
          variant={location.pathname === '/bookings' ? 'default' : 'outline'} 
          className="h-16 flex-col"
          onClick={() => setActiveTab('bookings')}
        >
          <Calendar className="h-5 w-5 mb-1" />
          View Bookings
        </Button>
        <Button variant="outline" asChild className="h-16 flex-col">
          <Link to="/dashboard/logistics/routes">
            <Route className="h-5 w-5 mb-1" />
            Plan Route
          </Link>
        </Button>
        <Button variant="outline" asChild className="h-16 flex-col">
          <Link to="/dashboard/logistics/earnings">
            <BarChart3 className="h-5 w-5 mb-1" />
            Earnings
          </Link>
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="fleet">My Fleet</TabsTrigger>
          <TabsTrigger value="bookings">Active Bookings</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
        </TabsList>

        <TabsContent value="fleet" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Vehicle Fleet</CardTitle>
              <CardDescription>
                Manage your registered vehicles and their status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {vehicles.map((vehicle) => {
                  const VehicleIcon = getVehicleIcon(vehicle.type);
                  return (
                    <Card key={vehicle.id}>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <VehicleIcon className="h-5 w-5 text-muted-foreground" />
                              <h3 className="font-medium">{vehicle.name}</h3>
                              <Badge className={getStatusColor(vehicle.status)}>
                                {vehicle.status.replace('_', ' ')}
                              </Badge>
                              <Badge variant="secondary">{vehicle.type}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Plate: {vehicle.plateNumber} • Capacity: {vehicle.capacity}
                            </p>
                            <div className="flex gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <MapPin className="h-4 w-4" />
                                {vehicle.location}
                              </span>
                              <span>Bookings: {vehicle.bookings}</span>
                              <span className="flex items-center gap-1">
                                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                {vehicle.rating}
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                              <Navigation className="h-4 w-4 mr-1" />
                              Track
                            </Button>
                            <Button variant="ghost" size="sm">Edit</Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bookings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Bookings</CardTitle>
              <CardDescription>
                Track ongoing and scheduled moving services
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activeBookings.map((booking) => (
                  <Card key={booking.id}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{booking.id}</h4>
                            <Badge className={getStatusColor(booking.status)}>
                              {booking.status.replace('_', ' ')}
                            </Badge>
                          </div>
                          <p className="text-sm font-medium">Customer: {booking.customerName}</p>
                          <div className="space-y-1 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              From: {booking.pickup}
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              To: {booking.dropoff}
                            </div>
                          </div>
                          <p className="text-sm">Items: {booking.items}</p>
                          <div className="flex gap-4 text-sm">
                            <span className="font-medium text-primary">
                              ₦{booking.amount.toLocaleString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              ETA: {booking.estimatedTime}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <Navigation className="h-4 w-4 mr-1" />
                            Navigate
                          </Button>
                          <Button variant="ghost" size="sm">Details</Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Total Trips</span>
                    <span className="font-medium">45</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Distance Covered</span>
                    <span className="font-medium">2,340 km</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Fuel Efficiency</span>
                    <span className="font-medium">12.5 km/L</span>
                  </div>
                  <div className="flex justify-between">
                    <span>On-time Delivery</span>
                    <span className="font-medium">96%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Business Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm">95% customer satisfaction rate</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm">1 vehicle due for maintenance</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Fuel className="h-4 w-4 text-blue-500" />
                    <span className="text-sm">Fuel costs decreased by 8%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="maintenance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Maintenance Schedule</CardTitle>
              <CardDescription>
                Track vehicle maintenance and servicing
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Card className="border-orange-200">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Mercedes Sprinter (Red)</h4>
                        <p className="text-sm text-muted-foreground">Due for service in 2 days</p>
                        <p className="text-sm text-muted-foreground">Last service: 45 days ago</p>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 border-blue-200 text-blue-700 hover:text-blue-800 transition-all duration-300 shadow-sm hover:shadow-md active:scale-95 font-medium"
                        onClick={() => handleScheduleService('Mercedes Sprinter (Red)', 'high')}
                      >
                        <Calendar className="h-4 w-4 mr-2" />
                        Schedule Service
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Toyota Hiace (White)</h4>
                        <p className="text-sm text-muted-foreground">Next service in 15 days</p>
                        <p className="text-sm text-muted-foreground">Last service: 15 days ago</p>
                      </div>
                      <Badge variant="secondary">Up to date</Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Service Scheduling Modal */}
      <Dialog open={showServiceModal} onOpenChange={setShowServiceModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wrench className="h-5 w-5 text-blue-600" />
              Schedule Service
            </DialogTitle>
            <DialogDescription>
              Schedule maintenance service for {selectedVehicle}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="serviceType">Service Type</Label>
              <Select value={serviceType} onValueChange={setServiceType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select service type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="oil-change">Oil Change</SelectItem>
                  <SelectItem value="tire-service">Tire Service</SelectItem>
                  <SelectItem value="brake-service">Brake Service</SelectItem>
                  <SelectItem value="engine-tune">Engine Tune-up</SelectItem>
                  <SelectItem value="general-maintenance">General Maintenance</SelectItem>
                  <SelectItem value="transmission">Transmission Service</SelectItem>
                  <SelectItem value="ac-service">AC Service</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="serviceDate">Preferred Date</Label>
              <Input
                id="serviceDate"
                type="date"
                value={serviceDate}
                onChange={(e) => setServiceDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="serviceNotes">Additional Notes (Optional)</Label>
              <Textarea
                id="serviceNotes"
                placeholder="Any specific requirements or issues to mention..."
                value={serviceNotes}
                onChange={(e) => setServiceNotes(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={() => setShowServiceModal(false)}
              className="flex-1"
              disabled={isScheduling}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleServiceSubmit}
              disabled={isScheduling}
              className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
            >
              {isScheduling ? (
                <>
                  <Settings className="h-4 w-4 mr-2 animate-spin" />
                  Scheduling...
                </>
              ) : (
                <>
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule Service
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LogisticsDashboard;