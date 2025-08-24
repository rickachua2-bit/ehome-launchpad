import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader } from '@googlemaps/js-api-loader';
import { 
  MapPin, 
  Calendar, 
  Clock, 
  Package, 
  Truck, 
  DollarSign,
  CheckCircle,
  ArrowRight,
  Navigation
} from 'lucide-react';

interface LogisticsProvider {
  id: string;
  company_name: string;
  vehicles: Vehicle[];
}

interface Vehicle {
  id: string;
  vehicle_type: string;
  capacity_weight_kg: number;
  base_price: number;
  price_per_km: number;
  fuel_surcharge: number;
}

interface BookingData {
  pickupAddress: string;
  deliveryAddress: string;
  pickupDate: string;
  pickupTime: string;
  vehicleType: string;
  loadDescription: string;
  estimatedWeight: string;
  pickupContactName: string;
  pickupContactPhone: string;
  deliveryContactName: string;
  deliveryContactPhone: string;
  specialInstructions: string;
}

interface LogisticsBookingFlowProps {
  selectedProvider?: LogisticsProvider | null;
  onClose: () => void;
}

export const LogisticsBookingFlow = ({ selectedProvider, onClose }: LogisticsBookingFlowProps) => {
  const [step, setStep] = useState(1);
  const [bookingData, setBookingData] = useState<BookingData>({
    pickupAddress: '',
    deliveryAddress: '',
    pickupDate: '',
    pickupTime: '',
    vehicleType: '',
    loadDescription: '',
    estimatedWeight: '',
    pickupContactName: '',
    pickupContactPhone: '',
    deliveryContactName: '',
    deliveryContactPhone: '',
    specialInstructions: ''
  });
  const [loading, setLoading] = useState(false);
  const [distance, setDistance] = useState<number | null>(null);
  const [duration, setDuration] = useState<string>('');
  const [priceEstimate, setPriceEstimate] = useState<number | null>(null);
  const [availableVehicles, setAvailableVehicles] = useState<Vehicle[]>([]);
  
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);
  const directionsService = useRef<google.maps.DirectionsService | null>(null);
  const directionsRenderer = useRef<google.maps.DirectionsRenderer | null>(null);
  
  const { toast } = useToast();

  const vehicleTypes = [
    { id: 'motorcycle', name: 'Motorcycle', icon: '🏍️', capacity: '50kg' },
    { id: 'small_van', name: 'Small Van', icon: '🚐', capacity: '500kg' },
    { id: 'medium_truck', name: 'Medium Truck', icon: '🚚', capacity: '2000kg' },
    { id: 'large_truck', name: 'Large Truck', icon: '🚛', capacity: '5000kg' },
    { id: 'container_truck', name: 'Container Truck', icon: '🚛', capacity: '10000kg+' }
  ];

  const fetchAvailableVehicles = async () => {
    // Placeholder for fetching available vehicles from the database
    // This will be connected to your Supabase tables when implemented
    setAvailableVehicles([
      { id: '1', vehicle_type: 'small_van', capacity_weight_kg: 500, base_price: 1000, price_per_km: 50, fuel_surcharge: 10 },
      { id: '2', vehicle_type: 'medium_truck', capacity_weight_kg: 1500, base_price: 1500, price_per_km: 80, fuel_surcharge: 15 },
      { id: '3', vehicle_type: 'large_truck', capacity_weight_kg: 3000, base_price: 2000, price_per_km: 120, fuel_surcharge: 20 }
    ]);
  };

  useEffect(() => {
    initializeMap();
    fetchAvailableVehicles();
  }, []);

  useEffect(() => {
    if (bookingData.pickupAddress && bookingData.deliveryAddress) {
      calculateRoute();
    }
  }, [bookingData.pickupAddress, bookingData.deliveryAddress]);

  useEffect(() => {
    if (distance && bookingData.vehicleType && availableVehicles.length > 0) {
      calculatePrice();
    }
  }, [distance, bookingData.vehicleType, availableVehicles]);

  // Remove Google Maps complex implementation for now - will be placeholder
  const initializeMap = async () => {
    // Placeholder for Google Maps integration
    // Users can add Google Maps API key later
    console.log('Map initialization placeholder');
  };

  const calculateRoute = async () => {
    // Simulate route calculation
    if (bookingData.pickupAddress && bookingData.deliveryAddress) {
      setDistance(15); // Mock 15km distance
      setDuration('25 mins');
    }
  };

  const calculatePrice = () => {
    if (!distance) return;
    
    const selectedVehicle = availableVehicles.find(v => v.vehicle_type === bookingData.vehicleType);
    if (!selectedVehicle) return;

    const basePrice = selectedVehicle.base_price;
    const distancePrice = distance * selectedVehicle.price_per_km;
    const fuelSurcharge = distance * selectedVehicle.fuel_surcharge;
    const total = basePrice + distancePrice + fuelSurcharge;
    
    setPriceEstimate(total);
  };

  const handleInputChange = (field: keyof BookingData, value: string) => {
    setBookingData(prev => ({ ...prev, [field]: value }));
  };

  const handleNextStep = () => {
    if (step < 4) {
      setStep(step + 1);
    }
  };

  const handlePreviousStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const submitBooking = async () => {
    try {
      setLoading(true);

      const mappedVehicleType = (() => {
        switch (bookingData.vehicleType) {
          case 'small_van':
            return 'van';
          case 'medium_truck':
          case 'large_truck':
          case 'container_truck':
            return 'truck';
          default:
            return 'pickup';
        }
      })();
      
      const { data, error } = await supabase.functions.invoke('logistics-booking', {
        body: {
          pickup_address: bookingData.pickupAddress,
          delivery_address: bookingData.deliveryAddress,
          pickup_date: bookingData.pickupDate,
          pickup_time: bookingData.pickupTime,
          service_type: 'delivery',
          vehicle_type: mappedVehicleType,
          items_description: bookingData.loadDescription,
          estimated_weight: parseInt(bookingData.estimatedWeight) || undefined,
          contact_name: bookingData.pickupContactName || 'Customer',
          contact_phone: bookingData.pickupContactPhone || '',
          special_instructions: bookingData.specialInstructions,
        }
      });

      if (error) throw error;

      toast({
        title: 'Booking Successful!',
        description: `Your booking reference is ${data.booking_reference}`
      });

      onClose();
    } catch (error) {
      console.error('Booking error:', error);
      toast({
        title: 'Booking Failed',
        description: 'Unable to process your booking. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Pickup & Delivery Details</h3>
            
            <div className="grid grid-cols-1 gap-4">
              <div>
                <Label htmlFor="pickup">Pickup Address *</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="pickup"
                    className="pl-9"
                    placeholder="Enter pickup location"
                    value={bookingData.pickupAddress}
                    onChange={(e) => handleInputChange('pickupAddress', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="delivery">Delivery Address *</Label>
                <div className="relative">
                  <Navigation className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="delivery"
                    className="pl-9"
                    placeholder="Enter delivery location"
                    value={bookingData.deliveryAddress}
                    onChange={(e) => handleInputChange('deliveryAddress', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Map */}
            <div className="h-64 rounded-lg border overflow-hidden">
              <div ref={mapRef} className="w-full h-full" />
            </div>

            {distance && (
              <div className="bg-muted p-4 rounded-lg">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Distance:</span>
                    <span className="font-medium ml-2">{distance.toFixed(1)} km</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Duration:</span>
                    <span className="font-medium ml-2">{duration}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Service Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date">Pickup Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={bookingData.pickupDate}
                  onChange={(e) => handleInputChange('pickupDate', e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div>
                <Label htmlFor="time">Pickup Time *</Label>
                <Input
                  id="time"
                  type="time"
                  value={bookingData.pickupTime}
                  onChange={(e) => handleInputChange('pickupTime', e.target.value)}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="vehicle">Vehicle Type *</Label>
              <Select value={bookingData.vehicleType} onValueChange={(value) => handleInputChange('vehicleType', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose vehicle type" />
                </SelectTrigger>
                <SelectContent>
                  {vehicleTypes.map(type => (
                    <SelectItem key={type.id} value={type.id}>
                      <div className="flex items-center gap-2">
                        <span>{type.icon}</span>
                        <div>
                          <p>{type.name}</p>
                          <p className="text-xs text-muted-foreground">Max: {type.capacity}</p>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="description">Load Description</Label>
                <Input
                  id="description"
                  placeholder="What are you moving?"
                  value={bookingData.loadDescription}
                  onChange={(e) => handleInputChange('loadDescription', e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="weight">Estimated Weight (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  placeholder="Weight in kg"
                  value={bookingData.estimatedWeight}
                  onChange={(e) => handleInputChange('estimatedWeight', e.target.value)}
                />
              </div>
            </div>

            {priceEstimate && (
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-primary" />
                      <span className="font-medium">Estimated Cost</span>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary">
                        {formatCurrency(priceEstimate)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Final cost may vary
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Contact Information</h3>
            
            <div className="space-y-4">
              <h4 className="font-medium text-primary">Pickup Contact</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="pickup-name">Contact Name</Label>
                  <Input
                    id="pickup-name"
                    placeholder="Name"
                    value={bookingData.pickupContactName}
                    onChange={(e) => handleInputChange('pickupContactName', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="pickup-phone">Phone Number</Label>
                  <Input
                    id="pickup-phone"
                    type="tel"
                    placeholder="08012345678"
                    value={bookingData.pickupContactPhone}
                    onChange={(e) => handleInputChange('pickupContactPhone', e.target.value)}
                  />
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h4 className="font-medium text-primary">Delivery Contact</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="delivery-name">Contact Name</Label>
                  <Input
                    id="delivery-name"
                    placeholder="Name"
                    value={bookingData.deliveryContactName}
                    onChange={(e) => handleInputChange('deliveryContactName', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="delivery-phone">Phone Number</Label>
                  <Input
                    id="delivery-phone"
                    type="tel"
                    placeholder="08012345678"
                    value={bookingData.deliveryContactPhone}
                    onChange={(e) => handleInputChange('deliveryContactPhone', e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="instructions">Special Instructions</Label>
              <Textarea
                id="instructions"
                placeholder="Any special handling requirements..."
                value={bookingData.specialInstructions}
                onChange={(e) => handleInputChange('specialInstructions', e.target.value)}
                rows={3}
              />
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Booking Summary</h3>
            
            <Card>
              <CardContent className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-3">Route Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">From:</span>
                        <span className="text-right">{bookingData.pickupAddress}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">To:</span>
                        <span className="text-right">{bookingData.deliveryAddress}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Distance:</span>
                        <span>{distance?.toFixed(1)} km</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Duration:</span>
                        <span>{duration}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-3">Service Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Date:</span>
                        <span>{new Date(bookingData.pickupDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Time:</span>
                        <span>{bookingData.pickupTime}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Vehicle:</span>
                        <span>{vehicleTypes.find(v => v.id === bookingData.vehicleType)?.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Load:</span>
                        <span>{bookingData.loadDescription || 'Not specified'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="flex items-center justify-between text-lg font-semibold">
                  <span>Total Estimated Cost:</span>
                  <span className="text-2xl text-primary">
                    {priceEstimate ? formatCurrency(priceEstimate) : 'Calculating...'}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-8">
        {[1, 2, 3, 4].map((stepNumber) => (
          <div key={stepNumber} className="flex items-center">
            <div className={`
              w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
              ${step >= stepNumber 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-muted text-muted-foreground'
              }
            `}>
              {step > stepNumber ? <CheckCircle className="w-4 h-4" /> : stepNumber}
            </div>
            {stepNumber < 4 && (
              <div className={`
                w-12 h-0.5 mx-2
                ${step > stepNumber ? 'bg-primary' : 'bg-muted'}
              `} />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      {renderStepContent()}

      {/* Navigation */}
      <div className="flex justify-between pt-6 border-t">
        <Button 
          variant="outline" 
          onClick={handlePreviousStep}
          disabled={step === 1}
        >
          Previous
        </Button>
        
        <div className="flex gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          
          {step < 4 ? (
            <Button onClick={handleNextStep}>
              Next
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={submitBooking} disabled={loading}>
              {loading ? 'Processing...' : 'Confirm Booking'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};