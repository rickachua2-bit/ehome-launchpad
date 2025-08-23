import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, MapPin, Navigation, Clock, Fuel, Truck, Route } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface RouteStop {
  id: string;
  address: string;
  latitude?: number;
  longitude?: number;
  estimatedTime?: string;
  type: 'pickup' | 'delivery' | 'waypoint';
}

const RouteManager = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [stops, setStops] = useState<RouteStop[]>([
    {
      id: '1',
      address: 'Victoria Island, Lagos',
      type: 'pickup',
      estimatedTime: '09:00 AM'
    },
    {
      id: '2', 
      address: 'Ikeja, Lagos',
      type: 'delivery',
      estimatedTime: '10:30 AM'
    }
  ]);
  const [newAddress, setNewAddress] = useState('');
  const [isOptimizing, setIsOptimizing] = useState(false);

  // Mock route data
  const routeStats = {
    totalDistance: '45.2 km',
    estimatedDuration: '2h 30m',
    fuelCost: '₦8,500',
    tollFees: '₦2,000'
  };

  const addStop = () => {
    if (!newAddress.trim()) {
      toast({
        title: 'Address Required',
        description: 'Please enter a valid address for the new stop',
        variant: 'destructive'
      });
      return;
    }

    const newStop: RouteStop = {
      id: Date.now().toString(),
      address: newAddress,
      type: 'waypoint'
    };

    setStops([...stops, newStop]);
    setNewAddress('');
    toast({
      title: 'Stop Added',
      description: 'New stop has been added to your route'
    });
  };

  const removeStop = (id: string) => {
    setStops(stops.filter(stop => stop.id !== id));
    toast({
      title: 'Stop Removed',
      description: 'Stop has been removed from your route'
    });
  };

  const optimizeRoute = async () => {
    setIsOptimizing(true);
    // Simulate API call
    setTimeout(() => {
      setIsOptimizing(false);
      toast({
        title: 'Route Optimized',
        description: 'Your route has been optimized for efficiency'
      });
    }, 2000);
  };

  const getStopIcon = (type: string) => {
    switch (type) {
      case 'pickup':
        return <MapPin className="h-4 w-4 text-green-600" />;
      case 'delivery':
        return <MapPin className="h-4 w-4 text-red-600" />;
      default:
        return <MapPin className="h-4 w-4 text-blue-600" />;
    }
  };

  const getStopColor = (type: string) => {
    switch (type) {
      case 'pickup':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'delivery':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-6 px-4 max-w-6xl">
        <div className="flex items-center gap-4 mb-6">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => navigate('/dashboard/logistics')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Route Planning */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Route className="h-5 w-5" />
                  Route Planning
                </CardTitle>
                <CardDescription>
                  Plan and optimize your delivery routes for maximum efficiency
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Add New Stop */}
                <div className="flex gap-3">
                  <div className="flex-1">
                    <Label htmlFor="address">Add Stop</Label>
                    <Input
                      id="address"
                      placeholder="Enter pickup or delivery address"
                      value={newAddress}
                      onChange={(e) => setNewAddress(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addStop()}
                    />
                  </div>
                  <div className="flex items-end">
                    <Button onClick={addStop} className="px-6">
                      Add Stop
                    </Button>
                  </div>
                </div>

                {/* Route Stops */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">Route Stops ({stops.length})</h3>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={optimizeRoute}
                      disabled={isOptimizing || stops.length < 2}
                      className="flex items-center gap-2"
                    >
                      <Navigation className="h-4 w-4" />
                      {isOptimizing ? 'Optimizing...' : 'Optimize Route'}
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {stops.map((stop, index) => (
                      <Card key={stop.id} className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <span className="bg-primary/10 text-primary rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium">
                                {index + 1}
                              </span>
                              {getStopIcon(stop.type)}
                            </div>
                            <div>
                              <p className="font-medium">{stop.address}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge 
                                  variant="outline" 
                                  className={getStopColor(stop.type)}
                                >
                                  {stop.type}
                                </Badge>
                                {stop.estimatedTime && (
                                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                    <Clock className="h-3 w-3" />
                                    {stop.estimatedTime}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeStop(stop.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            Remove
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <Button variant="outline" className="flex-1">
                    Save as Template
                  </Button>
                  <Button className="flex-1" disabled={stops.length < 2}>
                    Start Navigation
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Map Placeholder */}
            <Card>
              <CardHeader>
                <CardTitle>Route Map</CardTitle>
                <CardDescription>
                  Visual representation of your planned route
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-muted/30 rounded-lg h-64 flex items-center justify-center border-2 border-dashed border-muted-foreground/25">
                  <div className="text-center">
                    <Navigation className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-muted-foreground">Interactive route map</p>
                    <p className="text-sm text-muted-foreground/75">
                      Google Maps integration would display here
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Route Statistics */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Route Statistics</CardTitle>
                <CardDescription>
                  Overview of your planned route
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Navigation className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Total Distance</span>
                    </div>
                    <span className="font-medium">{routeStats.totalDistance}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Est. Duration</span>
                    </div>
                    <span className="font-medium">{routeStats.estimatedDuration}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Fuel className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Fuel Cost</span>
                    </div>
                    <span className="font-medium">{routeStats.fuelCost}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Truck className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Toll Fees</span>
                    </div>
                    <span className="font-medium">{routeStats.tollFees}</span>
                  </div>
                </div>

                <div className="border-t pt-3">
                  <div className="flex justify-between items-center font-semibold">
                    <span>Total Cost</span>
                    <span className="text-primary">₦10,500</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <Navigation className="h-4 w-4 mr-2" />
                  Load Template
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <MapPin className="h-4 w-4 mr-2" />
                  Recent Routes
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Clock className="h-4 w-4 mr-2" />
                  Schedule Route
                </Button>
              </CardContent>
            </Card>

            {/* Tips */}
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-3">Route Planning Tips</h3>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>• Group nearby stops together to save fuel</p>
                  <p>• Consider traffic patterns and peak hours</p>
                  <p>• Use route optimization for 3+ stops</p>
                  <p>• Save frequently used routes as templates</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RouteManager;